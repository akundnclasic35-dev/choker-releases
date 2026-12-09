import '../../core/widgets/global_win_banner.dart';
import 'dart:async';
import 'dart:math' as math;
import 'dart:ui';

import 'package:audioplayers/audioplayers.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:phosphor_icons/phosphor_icons.dart';

import '../../core/game/game_api.dart';
import '../../core/rooms/room.dart';
import '../../core/state/session_provider.dart';
import '../../core/state/wallet_provider.dart';
import '../../core/widgets/smart_user_avatar.dart';

const _roundMs = 30000;
const _betMs = 20000;
const _spinMs = 6000;

const _assetBase = 'assets/fruit_machine';

// 0: Buah Naga (x3), 1: Pir (x5), 2: Cherry (x5), 3: Pisang (x6),
// 4: Kesemek (x8), 5: Jeruk (x16), 6: Anggur (x25), 7: Apel (x50)
const _mults = [3, 5, 5, 6, 8, 16, 25, 50];

const _fruitAssets = [
  '$_assetBase/buah_naga.png',
  '$_assetBase/pir.png',
  '$_assetBase/cherry.png',
  '$_assetBase/pisang.png',
  '$_assetBase/kesemek.png',
  '$_assetBase/jeruk.png',
  '$_assetBase/anggur.png',
  '$_assetBase/apel.png',
];

const _fruitNames = [
  'Buah Naga',
  'Pir',
  'Cherry',
  'Pisang',
  'Kesemek',
  'Jeruk',
  'Anggur',
  'Apel',
];

const _chips = [1, 5, 10, 100, 1000];

const _chipAssets = <int, String>{
  1: '$_assetBase/chip_1.png',
  5: '$_assetBase/chip_5.png',
  10: '$_assetBase/chip_10.png',
  100: '$_assetBase/chip_100.png',
  1000: '$_assetBase/chip_1000.png',
};

const _layout = <List<int?>>[
  [0, 1, 2],
  [7, null, 3],
  [6, 5, 4],
];

class _DailyGamblerEntry {
  const _DailyGamblerEntry({
    required this.uid,
    required this.userName,
    required this.username,
    required this.totalWin,
    required this.roundsWon,
  });

  final String uid;
  final String userName;
  final String username;
  final int totalWin;
  final int roundsWon;

  factory _DailyGamblerEntry.fromDoc(DocumentSnapshot<Map<String, dynamic>> d) {
    final m = d.data() ?? const <String, dynamic>{};
    return _DailyGamblerEntry(
      uid: (m['uid'] as String?) ?? d.id,
      userName: (m['userName'] as String?) ?? 'Pemain',
      username: (m['username'] as String?) ?? '',
      totalWin: (m['totalWin'] as num?)?.toInt() ?? 0,
      roundsWon: (m['roundsWon'] as num?)?.toInt() ?? 0,
    );
  }
}

class FruitMachineSheet extends ConsumerStatefulWidget {
  const FruitMachineSheet({super.key});

  static Future<void> show(BuildContext context) => showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true,
        backgroundColor: Colors.transparent,
        builder: (_) => const FruitMachineSheet(),
      );

  @override
  ConsumerState<FruitMachineSheet> createState() => _FruitMachineSheetState();
}

class _FruitMachineSheetState extends ConsumerState<FruitMachineSheet>
    with SingleTickerProviderStateMixin {
  late final Ticker _ticker;
  Duration _lastElapsed = Duration.zero;

  final AudioPlayer _tickPlayer = AudioPlayer();
  final AudioPlayer _fxPlayer = AudioPlayer();
  bool _muted = false;
  int _tabIndex = 0; // 0 = Mesin Buah, 1 = Rank Harian

  bool _ready = false;
  String? _error;

  int _offsetMs = 0;
  int _roundId = -1;

  Map<int, int> _confirmedBets = {};
  Map<int, int> _pendingBets = {};

  List<int> _history = [];
  int _chip = 10;

  int _startBox = 0;
  int _restBox = 0;
  FruitResult? _result;
  bool _fetching = false;
  bool _resultRecorded = false;
  String? _notice;

  double _spinPos = 0.0;
  double? _decelStartPos;
  double? _decelTargetPos;
  int _decelStartEl = 0;
  int _decelDurationMs = _spinMs;
  int _lastHighlightedBox = 0;
  int _lastUiSecond = -1;
  late final AnimationController _resultFxCtrl;

  @override
  void initState() {
    super.initState();
    _tickPlayer.setPlayerMode(PlayerMode.lowLatency);
    _fxPlayer.setPlayerMode(PlayerMode.lowLatency);
        _resultFxCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2400),
    )..repeat();
    _ticker = createTicker(_onFrame);
    _sync();
  }

  @override
  void dispose() {
    GlobalWinBannerOverlay.holdForSpin.value = false;
        _resultFxCtrl.dispose();
    _ticker.dispose();
    _tickPlayer.dispose();
    _fxPlayer.dispose();
    super.dispose();
  }

  int _betForBox(int box) =>
      (_confirmedBets[box] ?? 0) + (_pendingBets[box] ?? 0);

  int get _totalPendingBet =>
      _pendingBets.values.fold<int>(0, (a, b) => a + b);

  int get _totalRoundBet {
    var sum = 0;
    for (var i = 0; i < 8; i++) {
      sum += _betForBox(i);
    }
    return sum;
  }

  Future<void> _playTap() async {
    if (_muted) return;
    try {
      await _fxPlayer.stop();
      await _fxPlayer.play(AssetSource('sfx/tap.wav'), volume: 0.7);
    } catch (_) {}
  }

  Future<void> _playTick() async {
    if (_muted) return;
    try {
      await _tickPlayer.stop();
      await _tickPlayer.play(AssetSource('sfx/tick.wav'), volume: 0.55);
    } catch (_) {}
  }

  Future<void> _playOutcome(int multiplier, int payout) async {
    if (_muted || payout <= 0) return;
    try {
      await _fxPlayer.stop();
      final file = multiplier >= 25 ? 'sfx/jackpot.wav' : 'sfx/win.wav';
      await _fxPlayer.play(AssetSource(file), volume: 0.9);
    } catch (_) {}
  }

  Future<void> _sync() async {
    setState(() => _error = null);
    try {
      final before = DateTime.now().millisecondsSinceEpoch;
      final s = await GameApi.fruitState();
      final after = DateTime.now().millisecondsSinceEpoch;
      _offsetMs = s.serverNow - ((before + after) ~/ 2);
      _roundId = s.roundId;
      _confirmedBets = Map<int, int>.from(s.boxes);
      _pendingBets = {};
      _history = List<int>.from(s.history);
      if (s.paidEarlier > 0) {
        _notice = 'Hadiah ronde sebelumnya +${s.paidEarlier}';
      }
      if (!mounted) return;
      _resetSpinState(_startBox);
      setState(() => _ready = true);
      if (!_ticker.isActive) {
        _lastElapsed = Duration.zero;
        _ticker.start();
      }
    } on GameApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    }
  }

  void _resetSpinState(int baseBox) {
    _spinPos = baseBox.toDouble();
    _decelStartPos = null;
    _decelTargetPos = null;
    _decelStartEl = 0;
    _decelDurationMs = _spinMs;
    _lastHighlightedBox = baseBox;
    _resultRecorded = false;
  }

  int get _now => DateTime.now().millisecondsSinceEpoch + _offsetMs;

  void _onFrame(Duration elapsed) {
    if (!mounted || !_ready) return;
    final dt = _lastElapsed == Duration.zero
        ? 0.016
        : ((elapsed - _lastElapsed).inMicroseconds / 1000000.0)
            .clamp(0.001, 0.05);
    _lastElapsed = elapsed;

    final now = _now;
    final rid = now ~/ _roundMs;
    final el = now % _roundMs;
    bool needsRebuild = false;

    if (rid != _roundId) {
      _roundId = rid;
      _confirmedBets = {};
      _pendingBets = {};
      _result = null;
      _startBox = _restBox;
      _notice = null;
      _resetSpinState(_startBox);
      needsRebuild = true;
    }

    if (el >= _betMs && _result == null && !_fetching) {
      _fetchResult(rid);
    }

    if (el < _betMs) {
      if (_decelStartPos != null || _spinPos != _startBox.toDouble()) {
        _resetSpinState(_startBox);
        needsRebuild = true;
      }
    } else if (_result == null) {
      _spinPos += 14.0 * dt;
    } else {
      final targetBox = _result!.box;
      if (_decelStartPos == null) {
        _decelStartPos = _spinPos;
        _decelStartEl = el;
        final remaining = (_betMs + _spinMs) - el;
        _decelDurationMs = math.max(1800, remaining);

        final currMod = _decelStartPos! % 8.0;
        final forwardDelta = ((targetBox - currMod) % 8.0 + 8.0) % 8.0;
        final extraLaps = _decelDurationMs >= 2600 ? 16.0 : 8.0;
        _decelTargetPos = _decelStartPos! + extraLaps + forwardDelta;
      }

      final t = ((el - _decelStartEl) / _decelDurationMs).clamp(0.0, 1.0);
      final eased = 1.0 - math.pow(1.0 - t, 3);
      _spinPos =
          _decelStartPos! + (_decelTargetPos! - _decelStartPos!) * eased;
    }

    final spinDone = _isSpinFinished(el);
    final isSpinningNow = el >= _betMs && !spinDone;
    if (GlobalWinBannerOverlay.holdForSpin.value != isSpinningNow) {
      GlobalWinBannerOverlay.holdForSpin.value = isSpinningNow;
    }
    if (spinDone && _result != null && !_resultRecorded) {
      _resultRecorded = true;
      _history = [_result!.box, ..._history].take(12).toList();
      unawaited(_playOutcome(_result!.multiplier, _result!.payout));
      needsRebuild = true;
    }

    final currentBox = _currentArrowBox(el);
    if (currentBox != _lastHighlightedBox) {
      _lastHighlightedBox = currentBox;
      if (el >= _betMs && !spinDone) {
        HapticFeedback.selectionClick();
        unawaited(_playTick());
      }
      needsRebuild = true;
    }

    final currentSec = el ~/ 1000;
    if (currentSec != _lastUiSecond) {
      _lastUiSecond = currentSec;
      needsRebuild = true;
    }

    if (needsRebuild) {
      setState(() {});
    }
  }

  bool _isSpinFinished(int el) {
    if (_result == null) return false;
    if (_decelStartPos != null) {
      return el >= _decelStartEl + _decelDurationMs;
    }
    return el >= _betMs + _spinMs;
  }

  int _currentArrowBox(int el) {
    if (el < _betMs) return _startBox;
    if (_isSpinFinished(el)) return _result?.box ?? _restBox;
    return (_spinPos.round() % 8 + 8) % 8;
  }

  Future<void> _fetchResult(int rid) async {
    _fetching = true;
    try {
      final r = await GameApi.fruitResult(rid);
      if (!mounted) return;
      if (rid == _roundId) {
        _result = r;
        _restBox = r.box;
      }
    } on GameApiException catch (e) {
      print('FRUIT_RESULT_FAIL rid=$rid ${e.message}'); // ignore: avoid_print
    } finally {
      if (_result == null) await Future.delayed(const Duration(milliseconds: 700));
      _fetching = false;
    }
  }

  Future<void> _place(int box) async {
    final el = _now % _roundMs;
    if (el >= _betMs) return;

    final amount = _chip;
    final walletDiamond =
        ref.read(walletProvider(ref.read(sessionProvider).uid)).diamond;
    final availableDiamond = walletDiamond - _totalPendingBet;
    if (availableDiamond < amount) {
      _toast('Diamond tidak cukup');
      return;
    }

    HapticFeedback.selectionClick();
    unawaited(_playTap());

    final rid = _roundId;
    setState(() {
      _pendingBets = {
        ..._pendingBets,
        box: (_pendingBets[box] ?? 0) + amount,
      };
    });

    try {
      final server =
          await GameApi.fruitBet(roundId: rid, box: box, amount: amount);
      if (!mounted || rid != _roundId) return;
      setState(() {
        final nextPending = (_pendingBets[box] ?? 0) - amount;
        if (nextPending <= 0) {
          _pendingBets = Map<int, int>.from(_pendingBets)..remove(box);
        } else {
          _pendingBets = {..._pendingBets, box: nextPending};
        }
        final merged = Map<int, int>.from(_confirmedBets);
        server.forEach((k, v) {
          merged[k] = math.max(merged[k] ?? 0, v);
        });
        _confirmedBets = merged;
      });
    } on GameApiException catch (e) {
      if (!mounted || rid != _roundId) return;
      setState(() {
        final nextPending = (_pendingBets[box] ?? 0) - amount;
        if (nextPending <= 0) {
          _pendingBets = Map<int, int>.from(_pendingBets)..remove(box);
        } else {
          _pendingBets = {..._pendingBets, box: nextPending};
        }
      });
      _toast(e.message);
    }
  }

  void _toast(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
          SnackBar(content: Text(msg), duration: const Duration(seconds: 2)));
  }

  Stream<List<_DailyGamblerEntry>> _watchDailyRank() {
    final today = Room.todayWibKey();
    return FirebaseFirestore.instance
        .collection('fruit_daily_ranks')
        .doc(today)
        .collection('players')
        .orderBy('totalWin', descending: true)
        .limit(20)
        .snapshots()
        .map((snap) => snap.docs
            .map(_DailyGamblerEntry.fromDoc)
            .where((e) => e.totalWin > 0)
            .toList());
  }

  @override
  Widget build(BuildContext context) {
    final uid = ref.watch(sessionProvider).uid;
    final walletDiamond = ref.watch(walletProvider(uid)).diamond;
    final shownDiamond = math.max(0, walletDiamond - _totalPendingBet);

    return ClipRRect(
      borderRadius: const BorderRadius.vertical(top: Radius.circular(26)),
      child: BackdropFilter(
        enabled: false, filter: ImageFilter.blur(sigmaX: 22, sigmaY: 22),
        child: Container(
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                Color(0xEE0D1F3D),
                Color(0xF7071122),
              ],
            ),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(26)),
            border: Border(
              top: BorderSide(
                color: Colors.white.withValues(alpha: 0.16),
                width: 0.8,
              ),
            ),
          ),
          child: SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 10, 14, 14),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Handle bar
                  Container(
                    width: 38,
                    height: 4,
                    margin: const EdgeInsets.only(bottom: 10),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.22),
                      borderRadius: BorderRadius.circular(999),
                    ),
                  ),

                  // Header + Tab Switcher (Mesin / Rank Harian) + Saldo
                  Row(
                    children: [
                      Expanded(child: Align(alignment: Alignment.centerLeft, child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: _segmentedTab()))), const SizedBox(width: 6),
                      GestureDetector(
                        onTap: () => setState(() => _muted = !_muted),
                        child: Container(
                          padding: const EdgeInsets.all(7),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.07),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.10),
                              width: 0.8,
                            ),
                          ),
                          child: Icon(
                            _muted
                                ? Icons.volume_off_rounded
                                : Icons.volume_up_rounded,
                            size: 16,
                            color: _muted
                                ? const Color(0xFF64748B)
                                : const Color(0xFF38BDF8),
                          ),
                        ),
                      ),
                      const SizedBox(width: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.07),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: Colors.white.withValues(alpha: 0.10),
                            width: 0.8,
                          ),
                        ),
                        child: Row(
                          children: [
                            Image.asset('$_assetBase/diamond.png',
                                width: 15, height: 15),
                            const SizedBox(width: 5),
                            Text(
                              '$shownDiamond',
                              style: const TextStyle(
                                color: Color(0xFF38BDF8),
                                fontWeight: FontWeight.w800,
                                fontSize: 13,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),

                  if (_tabIndex == 1)
                    _dailyRankView(uid)
                  else if (_error != null)
                    _errorView()
                  else if (!_ready)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 90),
                      child:
                          CircularProgressIndicator(color: Color(0xFF38BDF8)),
                    )
                  else
                    ..._body(),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _segmentedTab() {
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.06),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: Colors.white.withValues(alpha: 0.10),
          width: 0.8,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          _tabPill(
            label: 'Fruit Machine',
            active: _tabIndex == 0,
            onTap: () => setState(() => _tabIndex = 0),
          ),
          _tabPill(
            label: 'Rank Harian',
            assetPath: 'assets/ui_pack/icons/sheet/ic_crown.png',
            active: _tabIndex == 1,
            onTap: () => setState(() => _tabIndex = 1),
          ),
        ],
      ),
    );
  }

  Widget _tabPill({
    required String label,
    IconData? icon,
    String? assetPath,
    required bool active,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: () {
        HapticFeedback.selectionClick();
        onTap();
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 6),
        decoration: BoxDecoration(
          color: active ? const Color(0xFF1E3A66) : Colors.transparent,
          borderRadius: BorderRadius.circular(9),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (assetPath != null) ...[
              Image.asset(assetPath, width: 15, height: 15, fit: BoxFit.contain),
              const SizedBox(width: 4),
            ] else if (icon != null) ...[
              Icon(
                icon,
                size: 13,
                color: active
                    ? const Color(0xFFFBBF24)
                    : const Color(0xFF7FA3C7),
              ),
              const SizedBox(width: 4),
            ],
            Text(
              label,
              style: TextStyle(
                color: active ? Colors.white : const Color(0xFF8AA8C7),
                fontSize: 12,
                fontWeight: active ? FontWeight.w800 : FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _dailyRankView(String myUid) {
    return SizedBox(
      height: 410,
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  const Color(0xFFFBBF24).withValues(alpha: 0.16),
                  const Color(0xFF1E3A66).withValues(alpha: 0.28),
                ],
              ),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color: const Color(0xFFFBBF24).withValues(alpha: 0.26),
                width: 0.8,
              ),
            ),
            child: Row(
              children: [
                Image.asset('assets/ui_pack/icons/sheet/ic_trophy.png', width: 20, height: 20, fit: BoxFit.contain),
                const SizedBox(width: 6),
                const Expanded(
                  child: Text(
                    'Juara #1 tampil di banner Home "The Best Gambler"',
                    style: TextStyle(
                      color: Color(0xFFFDE68A),
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                const Text(
                  'Reset 00:00 WIB',
                  style: TextStyle(
                    color: Color(0xFF93C5FD),
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          Expanded(
            child: StreamBuilder<List<_DailyGamblerEntry>>(
              stream: _watchDailyRank(),
              builder: (context, snap) {
                if (snap.connectionState == ConnectionState.waiting &&
                    !snap.hasData) {
                  return const Center(
                    child: CircularProgressIndicator(color: Color(0xFF38BDF8)),
                  );
                }
                final list = snap.data ?? const <_DailyGamblerEntry>[];
                if (list.isEmpty) {
                  return Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Opacity(
                          opacity: 0.45,
                          child: Image.asset('assets/ui_pack/icons/sheet/ic_crown.png', width: 38, height: 38, fit: BoxFit.contain),
                        ),
                        const SizedBox(height: 6),
                        const Text(
                          'Belum ada pemenang hari ini',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 3),
                        const Text(
                          'Menangkan ronde sekarang untuk merebut posisi #1!',
                          style: TextStyle(
                            color: Color(0xFF7FA3C7),
                            fontSize: 11.5,
                          ),
                        ),
                      ],
                    ),
                  );
                }

                return ListView.separated(
                  physics: const BouncingScrollPhysics(),
                  itemCount: list.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 7),
                  itemBuilder: (_, idx) {
                    final item = list[idx];
                    final isFirst = idx == 0;
                    final isMe = item.uid == myUid;
                    final badgeColor = switch (idx) {
                      0 => const Color(0xFFFBBF24),
                      1 => const Color(0xFF93C5FD),
                      2 => const Color(0xFFF59E0B),
                      _ => const Color(0xFF64748B),
                    };

                    return Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 12, vertical: 9),
                      decoration: BoxDecoration(
                        color: isFirst
                            ? const Color(0xFFFBBF24).withValues(alpha: 0.12)
                            : Colors.white.withValues(alpha: 0.05),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: isFirst
                              ? const Color(0xFFFBBF24).withValues(alpha: 0.35)
                              : (isMe
                                  ? const Color(0xFF38BDF8)
                                      .withValues(alpha: 0.35)
                                  : Colors.white.withValues(alpha: 0.08)),
                          width: 0.8,
                        ),
                      ),
                      child: Row(
                        children: [
                          SizedBox(
                            width: 24,
                            child: Text(
                              '#${idx + 1}',
                              style: TextStyle(
                                color: badgeColor,
                                fontSize: 13,
                                fontWeight: FontWeight.w900,
                              ),
                            ),
                          ),
                          SmartUserAvatar(
                            uid: item.uid,
                            name: item.userName,
                            radius: 19,
                            showBadge: false,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Flexible(
                                      child: Text(
                                        item.userName,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 13,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                    ),
                                    if (isFirst) ...[
                                      const SizedBox(width: 6),
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                            horizontal: 6, vertical: 1.5),
                                        decoration: BoxDecoration(
                                          color: const Color(0xFFFBBF24)
                                              .withValues(alpha: 0.22),
                                          borderRadius:
                                              BorderRadius.circular(6),
                                        ),
                                        child: const Text(
                                          'BEST GAMBLER',
                                          style: TextStyle(
                                            color: Color(0xFFFDE68A),
                                            fontSize: 8.5,
                                            fontWeight: FontWeight.w900,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                                Text(
                                  item.username.isNotEmpty
                                      ? '@${item.username} \u00B7 ${item.roundsWon}x menang'
                                      : '${item.roundsWon}x menang hari ini',
                                  style: const TextStyle(
                                    color: Color(0xFF7FA3C7),
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Image.asset('$_assetBase/diamond.png',
                                  width: 14, height: 14),
                              const SizedBox(width: 4),
                              Text(
                                '${item.totalWin}',
                                style: TextStyle(
                                  color: isFirst
                                      ? const Color(0xFFFBBF24)
                                      : const Color(0xFF38BDF8),
                                  fontSize: 13,
                                  fontWeight: FontWeight.w900,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _historyStrip() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.05),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: Colors.white.withValues(alpha: 0.10),
          width: 0.8,
        ),
      ),
      child: Row(
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: const [
              Text(
                'RIWAYAT',
                style: TextStyle(
                  color: Color(0xFF93C5FD),
                  fontSize: 9.5,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 0.8,
                ),
              ),
              Text(
                'Terbaru',
                style: TextStyle(
                  color: Color(0xFF64748B),
                  fontSize: 8.5,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          const SizedBox(width: 6),
          Expanded(
            child: _history.isEmpty
                ? const Text(
                    'Menunggu hasil ronde pertama...',
                    style: TextStyle(color: Color(0xFF64748B), fontSize: 11),
                  )
                : SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    physics: const BouncingScrollPhysics(),
                    child: Row(
                      children: [
                        for (int idx = 0; idx < _history.length; idx++)
                          _historyChip(_history[idx].clamp(0, 7), isLatest: idx == 0),
                      ],
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _historyChip(int fruitIdx, {required bool isLatest}) {
    return Container(
      margin: const EdgeInsets.only(right: 6),
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
      decoration: BoxDecoration(
        color: isLatest
            ? const Color(0xFFFBBF24).withValues(alpha: 0.18)
            : const Color(0xFF0A172D),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: isLatest
              ? const Color(0xFFFBBF24)
              : Colors.white.withValues(alpha: 0.10),
          width: isLatest ? 1.4 : 0.8,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Image.asset(
            _fruitAssets[fruitIdx],
            width: 22,
            height: 22,
            fit: BoxFit.contain,
          ),
          const SizedBox(width: 4),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                'x${_mults[fruitIdx]}',
                style: TextStyle(
                  color: isLatest ? const Color(0xFFFDE68A) : Colors.white,
                  fontSize: 10,
                  fontWeight: FontWeight.w900,
                ),
              ),
              if (isLatest)
                const Text(
                  'BARU',
                  style: TextStyle(
                    color: Color(0xFFFBBF24),
                    fontSize: 7.5,
                    fontWeight: FontWeight.w900,
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _errorView() => Padding(
        padding: const EdgeInsets.symmetric(vertical: 40),
        child: Column(children: [
          Text(_error!, style: const TextStyle(color: Color(0xFFFFB4B4))),
          const SizedBox(height: 12),
          OutlinedButton(onPressed: _sync, child: const Text('Coba lagi')),
        ]),
      );

  List<Widget> _body() {
    final el = _now % _roundMs;
    final betting = el < _betMs;
    final arrow = _currentArrowBox(el);
    final spinDone = _isSpinFinished(el);
    final isSpinningNow = el >= _betMs && !spinDone;
    if (GlobalWinBannerOverlay.holdForSpin.value != isSpinningNow) {
      GlobalWinBannerOverlay.holdForSpin.value = isSpinningNow;
    }
    final totalBet = _totalRoundBet;
    final showResult = spinDone && _result != null;
    final r = _result;

    String status;
    if (betting) {
      status = _notice ?? 'Pilih chip lalu tap kotak buah untuk bertaruh';
    } else if (showResult && r != null) {
      final wonFruit = _fruitNames[r.box];
      status = r.payout > 0
          ? 'Menang $wonFruit +${r.payout} (x${r.multiplier})'
          : (totalBet > 0
              ? 'Keluar $wonFruit (x${r.multiplier}) \u2014 Belum beruntung'
              : 'Hasil: $wonFruit (x${r.multiplier})');
    } else {
      status = 'Lampu sorot berputar...';
    }

    return [
      // Strip riwayat buah yang menonjol di atas papan
      _historyStrip(),
      const SizedBox(height: 10),

      // Papan 3x3 Lebar Penuh (kotak buah 2.5x lebih besar + frame putar tebal)
      LayoutBuilder(
        builder: (context, constraints) {
          final boardSize = math.min(constraints.maxWidth, 372.0);
          if (showResult && r != null) {
            return Center(
              child: _roundResultStage(
                boardSize: boardSize,
                el: el,
                result: r,
                totalBet: totalBet,
              ),
            );
          }
          return Center(
            child: Container(
              width: boardSize,
              height: boardSize,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                gradient: const RadialGradient(
                  center: Alignment.center,
                  radius: 0.92,
                  colors: [
                    Color(0xFFD6DCE5),
                    Color(0xFF9AA3B2),
                    Color(0xFF4B5262),
                    Color(0xFF232733),
                  ],
                  stops: [0.0, 0.48, 0.80, 1.0],
                ),
                borderRadius: BorderRadius.circular(24),
                border: Border.all(
                  color: Colors.white.withValues(alpha: 0.38),
                  width: 1.5,
                ),
                boxShadow: const [
                  BoxShadow(
                    color: Color(0x88030812),
                    blurRadius: 22,
                    offset: Offset(0, 10),
                  ),
                ],
              ),
              child: Column(
                children: [
                  for (int rowIdx = 0; rowIdx < _layout.length; rowIdx++) ...[
                    if (rowIdx > 0) const SizedBox(height: 6),
                    Expanded(
                      child: Row(
                        children: [
                          for (int colIdx = 0;
                              colIdx < _layout[rowIdx].length;
                              colIdx++) ...[
                            if (colIdx > 0) const SizedBox(width: 6),
                            Expanded(
                              child: _layout[rowIdx][colIdx] == null
                                  ? _center(el, betting, spinDone)
                                  : _box(
                                      _layout[rowIdx][colIdx]!,
                                      active: arrow == _layout[rowIdx][colIdx] &&
                                          !betting,
                                      resting:
                                          arrow == _layout[rowIdx][colIdx] &&
                                              betting,
                                      betting: betting,
                                      won: showResult &&
                                          r?.box == _layout[rowIdx][colIdx],
                                    ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          );
        },
      ),
      const SizedBox(height: 10),

      // Baris pilihan chip besar
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.05),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: Colors.white.withValues(alpha: 0.09),
            width: 0.8,
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            for (final c in _chips) Expanded(child: _chipButton(c)),
          ],
        ),
      ),
      const SizedBox(height: 6),

      // Status & Total taruhan ronde ini
      SizedBox(
        height: 22,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Flexible(
              child: Text(
                status,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: showResult && (r?.payout ?? 0) > 0
                      ? const Color(0xFFFBBF24)
                      : const Color(0xFF93C5FD),
                  fontWeight: showResult && (r?.payout ?? 0) > 0
                      ? FontWeight.w800
                      : FontWeight.w600,
                  fontSize: 12.5,
                ),
              ),
            ),
            if (showResult && (r?.payout ?? 0) > 0) ...[
              const SizedBox(width: 4),
              Image.asset('$_assetBase/diamond.png', width: 14, height: 14),
            ],
          ],
        ),
      ),
      const SizedBox(height: 2),
      Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Text('Taruhanmu ronde ini: ',
              style: TextStyle(color: Color(0xFF7FA3C7), fontSize: 12)),
          Image.asset('$_assetBase/diamond.png', width: 13, height: 13),
          const SizedBox(width: 3),
          Text('$totalBet',
              style: const TextStyle(
                  color: Color(0xFF38BDF8),
                  fontWeight: FontWeight.w800,
                  fontSize: 12)),
        ],
      ),
    ];
  }


  Widget _roundResultStage({
    required double boardSize,
    required int el,
    required FruitResult result,
    required int totalBet,
  }) {
    
    final won = result.payout > 0;

    return Container(
      width: boardSize,
      height: boardSize,
      padding: EdgeInsets.all(14),
      decoration: BoxDecoration(
        gradient: RadialGradient(
          center: const Alignment(0, -0.25),
          radius: 0.95,
          colors: won
              ? const [
                  Color(0xFF78350F),
                  Color(0xFF291D18),
                  Color(0xFF0B1324),
                ]
              : const [
                  Color(0xFF1E3A66),
                  Color(0xFF10203B),
                  Color(0xFF080F1E),
                ],
        ),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: won
              ? Color(0xFFFBBF24).withValues(alpha: 0.65)
              : Color(0xFF38BDF8).withValues(alpha: 0.35),
          width: 1.6,
        ),
        boxShadow: [
          BoxShadow(
            color: (won ? Color(0xFFF59E0B) : Color(0xFF020617))
                .withValues(alpha: 0.45),
            blurRadius: 24,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                padding:
                    EdgeInsets.symmetric(horizontal: 9, vertical: 3.5),
                decoration: BoxDecoration(
                  color: Color(0xFFFBBF24).withValues(alpha: 0.18),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(
                    color: Color(0xFFFBBF24).withValues(alpha: 0.45),
                  ),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(PhosphorIconsFill.sparkle,
                        color: Color(0xFFFBBF24), size: 12),
                    SizedBox(width: 4),
                    Text(
                      'MENANG BESAR',
                      style: TextStyle(
                        color: Color(0xFFFDE68A),
                        fontSize: 10,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          SizedBox(
            height: 92,
            width: 112,
            child: AnimatedBuilder(
              animation: _resultFxCtrl,
              builder: (context, child) {
                final v = _resultFxCtrl.value;
                final rayColor = won
                    ? Color(0xFFFBBF24)
                    : Color(0xFF38BDF8);
                final glintX = (v * 2.4) - 1.2;
                final wobbleAngle = math.sin(v * math.pi * 4) * 0.07;
                final liftY = math.sin(v * math.pi * 2) * 3.0;
                final scalePulse = 1.0 + (math.sin(v * math.pi * 2).abs() * 0.06);

                return Stack(
                  alignment: Alignment.center,
                  children: [
                    Transform.rotate(
                      angle: v * math.pi * 2,
                      child: Container(
                        width: 92,
                        height: 92,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          gradient: SweepGradient(
                            colors: [
                              rayColor.withValues(alpha: 0.0),
                              rayColor.withValues(alpha: 0.48),
                              rayColor.withValues(alpha: 0.05),
                              rayColor.withValues(alpha: 0.52),
                              rayColor.withValues(alpha: 0.0),
                              rayColor.withValues(alpha: 0.44),
                              rayColor.withValues(alpha: 0.0),
                            ],
                            stops: const [0.0, 0.14, 0.28, 0.45, 0.62, 0.80, 1.0],
                          ),
                        ),
                      ),
                    ),
                    Container(
                      width: 72,
                      height: 72,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        gradient: RadialGradient(
                          colors: [
                            rayColor.withValues(alpha: 0.42),
                            rayColor.withValues(alpha: 0.0),
                          ],
                        ),
                      ),
                    ),
                    Transform.translate(
                      offset: Offset(0, liftY),
                      child: Transform.rotate(
                        angle: wobbleAngle,
                        child: Transform.scale(
                          scale: scalePulse,
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(20),
                            child: Stack(
                              alignment: Alignment.center,
                              children: [
                                SizedBox(
                                  width: 68,
                                  height: 68,
                                  child: _WinningFruitIcon(
                                    assetPath: _fruitAssets[result.box.clamp(0, 7)],
                                    animate: true,
                                  ),
                                ),
                                IgnorePointer(
                                  child: Transform.translate(
                                    offset: Offset(glintX * 42, 0),
                                    child: Transform.rotate(
                                      angle: -0.45,
                                      child: Container(
                                        width: 18,
                                        height: 92,
                                        decoration: BoxDecoration(
                                          gradient: LinearGradient(
                                            colors: [
                                              Colors.white.withValues(alpha: 0.0),
                                              Colors.white.withValues(alpha: 0.55),
                                              Colors.white.withValues(alpha: 0.0),
                                            ],
                                          ),
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                );
              },
            ),
          ),
          Text(
            '${_fruitNames[result.box.clamp(0, 7)]}  x${result.multiplier}',
            style: TextStyle(
              color: Colors.white,
              fontSize: 16,
              fontWeight: FontWeight.w900,
            ),
          ),
          SizedBox(height: 4),
          Container(
            padding: EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: won
                  ? Color(0xFFFBBF24).withValues(alpha: 0.22)
                  : Colors.white.withValues(alpha: 0.07),
              borderRadius: BorderRadius.circular(999),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (won) ...[
                  Image.asset('$_assetBase/diamond.png', width: 14, height: 14),
                  SizedBox(width: 5),
                  Text(
                    'Kamu Menang +${result.payout}',
                    style: TextStyle(
                      color: Color(0xFFFDE68A),
                      fontSize: 12,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ] else
                  Text(
                    totalBet > 0
                        ? 'Belum kena ronde ini, coba lagi!'
                        : 'Pasang chip di ronde berikutnya',
                    style: TextStyle(
                      color: Color(0xFF93C5FD),
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
              ],
            ),
          ),
          SizedBox(height: 10),
          Expanded(
            child: Container(
              width: double.infinity,
              padding: EdgeInsets.fromLTRB(10, 8, 10, 8),
              decoration: BoxDecoration(
                color: Colors.black.withValues(alpha: 0.28),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(
                  color: Colors.white.withValues(alpha: 0.09),
                  width: 0.8,
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(PhosphorIconsFill.crown,
                          color: Color(0xFFFBBF24), size: 13),
                      SizedBox(width: 5),
                      Text(
                        'TOP 3 GAMBLER HARI INI',
                        style: TextStyle(
                          color: Color(0xFFFDE68A),
                          fontSize: 10,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.5,
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: 6),
                  Expanded(
                    child: StreamBuilder<List<_DailyGamblerEntry>>(
                      stream: _watchDailyRank(),
                      builder: (context, snap) {
                        final top3 =
                            (snap.data ?? const <_DailyGamblerEntry>[])
                                .take(3)
                                .toList();
                        if (top3.isEmpty) {
                          return Center(
                            child: Text(
                              'Belum ada peringkat hari ini',
                              style: TextStyle(
                                color: Color(0xFF64748B),
                                fontSize: 11,
                              ),
                            ),
                          );
                        }
                        return Column(
                          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                          children: [
                            for (int idx = 0; idx < top3.length; idx++)
                              Row(
                                children: [
                                  SizedBox(
                                    width: 22,
                                    child: Text(
                                      '#${idx + 1}',
                                      style: TextStyle(
                                        color: idx == 0
                                            ? Color(0xFFFBBF24)
                                            : Color(0xFF93C5FD),
                                        fontSize: 11.5,
                                        fontWeight: FontWeight.w900,
                                      ),
                                    ),
                                  ),
                                  SmartUserAvatar(
                                    uid: top3[idx].uid,
                                    name: top3[idx].userName,
                                    radius: 12,
                                    showBadge: false,
                                  ),
                                  SizedBox(width: 7),
                                  Expanded(
                                    child: Text(
                                      top3[idx].userName,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontSize: 11.5,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ),
                                  Image.asset('$_assetBase/diamond.png',
                                      width: 12, height: 12),
                                  SizedBox(width: 3),
                                  Text(
                                    '${top3[idx].totalWin}',
                                    style: TextStyle(
                                      color: Color(0xFFFBBF24),
                                      fontSize: 11.5,
                                      fontWeight: FontWeight.w900,
                                    ),
                                  ),
                                ],
                              ),
                          ],
                        );
                      },
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
  Widget _chipButton(int value) {
    final selected = _chip == value;
    return GestureDetector(
      onTap: () {
        HapticFeedback.selectionClick();
        unawaited(_playTap());
        setState(() => _chip = value);
      },
      child: AnimatedScale(
        scale: selected ? 1.14 : 0.94,
        duration: const Duration(milliseconds: 140),
        curve: Curves.easeOutCubic,
        child: Container(
          padding: const EdgeInsets.all(2),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: selected
                ? Border.all(color: const Color(0xFFFBBF24), width: 1.8)
                : null,
            boxShadow: selected
                ? [
                    BoxShadow(
                      color: const Color(0xFFFBBF24).withValues(alpha: 0.45),
                      blurRadius: 10,
                    )
                  ]
                : null,
          ),
          child: Image.asset(
            _chipAssets[value]!,
            height: 36,
            fit: BoxFit.contain,
          ),
        ),
      ),
    );
  }

  Widget _center(int el, bool betting, bool spinDone) {
    final String top;
    final String bottom;
    if (betting) {
      top = '${((_betMs - el) / 1000).ceil()}';
      bottom = 'pasang taruhan';
    } else if (!spinDone) {
      top = 'SPIN';
      bottom = 'memutar';
    } else {
      top = 'HASIL';
      bottom = 'lanjut ${((_roundMs - el) / 1000).ceil().clamp(0, 30)}d';
    }

    return Container(
      decoration: BoxDecoration(
        gradient: const RadialGradient(
          colors: [
            Color(0xFF1E3F73),
            Color(0xFF0C1B36),
          ],
        ),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: const Color(0xFF38BDF8).withValues(alpha: 0.35),
          width: 1.4,
        ),
      ),
      child: Stack(
        alignment: Alignment.center,
        children: [
          Positioned.fill(
            child: Opacity(
              opacity: 0.35,
              child: Image.asset(
                '$_assetBase/box_center.png',
                fit: BoxFit.fill,
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(6),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (!betting)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 2),
                    child: Image.asset(
                      '$_assetBase/crown_center.png',
                      width: 24,
                      height: 24,
                      fit: BoxFit.contain,
                    ),
                  ),
                Text(
                  top,
                  style: TextStyle(
                    color: betting && el > _betMs - 5000
                        ? const Color(0xFFF87171)
                        : Colors.white,
                    fontSize: betting ? 28 : 16,
                    fontWeight: FontWeight.w900,
                    height: 1.05,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  bottom,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: Color(0xFF93C5FD),
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _box(
    int i, {
    required bool active,
    required bool resting,
    required bool betting,
    required bool won,
  }) {
    final mine = _betForBox(i);
    final highlighted = active || resting;

    final Color frameColor;
    if (won) {
      frameColor = const Color(0xFFFBBF24);
    } else if (active) {
      frameColor = const Color(0xFFFDE047);
    } else if (resting) {
      frameColor = const Color(0xFF38BDF8);
    } else {
      frameColor = Colors.white.withValues(alpha: 0.12);
    }

    return GestureDetector(
      onTap: betting ? () => _place(i) : null,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 90),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: won
                ? const [Color(0xFF78350F), Color(0xFF451A03)]
                : (active
                    ? const [Color(0xFF423315), Color(0xFF1F2B47)]
                    : const [Color(0xFF162C52), Color(0xFF0C1A33)]),
          ),
          borderRadius: BorderRadius.circular(18),
          // Frame muter yang tebal & jelas saat lampu sorot singgah
          border: Border.all(
            color: frameColor,
            width: (won || highlighted) ? 3.6 : 1.0,
          ),
          boxShadow: (won || active)
              ? [
                  BoxShadow(
                    color: frameColor.withValues(alpha: 0.65),
                    blurRadius: 14,
                    spreadRadius: 1,
                  ),
                ]
              : null,
        ),
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            // Inner bezel tipis agar efek frame tebal makin terasa
            if (won || highlighted)
              Positioned.fill(
                child: Container(
                  margin: const EdgeInsets.all(2),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(13),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.45),
                      width: 1.0,
                    ),
                  ),
                ),
              ),

            // Gambar buah besar + multiplier
            Positioned.fill(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(7, 7, 7, 5),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.all(2),
                        child: _WinningFruitIcon(
                          assetPath: _fruitAssets[i],
                          animate: won,
                        ),
                      ),
                    ),
                    const SizedBox(height: 2),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 7, vertical: 1.5),
                      decoration: BoxDecoration(
                        color: (won || highlighted)
                            ? const Color(0xFFFBBF24).withValues(alpha: 0.24)
                            : Colors.black.withValues(alpha: 0.32),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        'x${_mults[i]}',
                        style: TextStyle(
                          color: (won || highlighted)
                              ? const Color(0xFFFDE68A)
                              : Colors.white,
                          fontWeight: FontWeight.w900,
                          fontSize: 11.5,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // Pointer penunjuk lampu sorot di atas kotak aktif
            if (highlighted)
              Positioned(
                top: -6,
                left: 0,
                right: 0,
                child: Center(
                  child: Image.asset(
                    '$_assetBase/pointer.png',
                    width: 24,
                    height: 21,
                    fit: BoxFit.contain,
                  ),
                ),
              ),

            // Nominal taruhan pemain pada kotak ini
            if (mine > 0)
              Positioned(
                right: 4,
                top: 4,
                child: Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 5, vertical: 1.5),
                  decoration: BoxDecoration(
                    color: const Color(0xFF38BDF8),
                    borderRadius: BorderRadius.circular(7),
                    boxShadow: const [
                      BoxShadow(color: Colors.black54, blurRadius: 3),
                    ],
                  ),
                  child: Text(
                    '$mine',
                    style: const TextStyle(
                      color: Color(0xFF070E1A),
                      fontSize: 9.5,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _WinningFruitIcon extends StatefulWidget {
  const _WinningFruitIcon({
    required this.assetPath,
    required this.animate,
  });

  final String assetPath;
  final bool animate;

  @override
  State<_WinningFruitIcon> createState() => _WinningFruitIconState();
}

class _WinningFruitIconState extends State<_WinningFruitIcon>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    );
    if (widget.animate) _ctrl.repeat();
  }

  @override
  void didUpdateWidget(covariant _WinningFruitIcon oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.animate && !_ctrl.isAnimating) {
      _ctrl.forward(from: 0);
      _ctrl.repeat();
    } else if (!widget.animate && _ctrl.isAnimating) {
      _ctrl.stop();
      _ctrl.value = 0;
    }
  }

  @override
  void dispose() {
    GlobalWinBannerOverlay.holdForSpin.value = false;
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final img = Image.asset(
      widget.assetPath,
      fit: BoxFit.contain,
    );

    if (!widget.animate) return img;

    return AnimatedBuilder(
      animation: _ctrl,
      builder: (context, child) {
        final t = _ctrl.value;
        // Pantulan vertikal + pembesaran ritmis + goyang kiri-kanan
        final bounce = -math.sin(t * math.pi * 2).abs() * 5.0;
        final scale = 1.08 + math.sin(t * math.pi * 2).abs() * 0.14;
        final tilt = math.sin(t * math.pi * 4) * 0.12;

        return Transform.translate(
          offset: Offset(0, bounce),
          child: Transform.rotate(
            angle: tilt,
            child: Transform.scale(
              scale: scale,
              child: child,
            ),
          ),
        );
      },
      child: img,
    );
  }
}


