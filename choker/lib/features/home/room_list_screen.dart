import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphor_icons/phosphor_icons.dart';

import '../../core/rooms/room.dart';
import '../../core/rooms/room_rules.dart';
import '../../core/state/room_provider.dart';
import '../../core/state/session_provider.dart';
import '../../core/widgets/preset_avatar.dart';
import 'create_room_sheet.dart';
import 'room_style.dart';

/// Rooms with at least this many people get the HOT tag.
const int _hotAt = 10;

/// Rooms with at least this many people show under "Populer".
const int _popularAt = 5;

/// Live voice room discovery (Home): real rooms from Firestore, animated
/// waveforms, category filters, and the create-room flow.
class RoomListScreen extends ConsumerStatefulWidget {
  const RoomListScreen({super.key});

  @override
  ConsumerState<RoomListScreen> createState() => _RoomListScreenState();
}

class _RoomListScreenState extends ConsumerState<RoomListScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _waveCtrl;
  final TextEditingController _searchCtrl = TextEditingController();

  /// Rebuilds now and then so rooms whose host went silent drop off the list
  /// even when Firestore has nothing new to send.
  Timer? _staleTick;

  String _selectedCategory = 'Semua';
  bool _isSearching = false;
  String _query = '';

  static final _categories = <String>[
    'Semua',
    'Populer',
    for (final c in kRoomCategories) c.label,
  ];

  @override
  void initState() {
    super.initState();
    // Single shared ticker drives all room waveforms smoothly at 60fps
    _waveCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    )..repeat();
    _staleTick = Timer.periodic(const Duration(seconds: 30), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _staleTick?.cancel();
    _waveCtrl.dispose();
    _searchCtrl.dispose();
    super.dispose();
  }

  /// Live + fresh rooms, busiest first.
  List<Room> _visibleRooms(List<Room> all) {
    final now = DateTime.now();
    final rooms = all.where((r) => r.isLive && r.isFresh(now)).toList()
      ..sort((a, b) {
        final byCount = b.listenerCount.compareTo(a.listenerCount);
        if (byCount != 0) return byCount;
        final da = a.createdAt ?? now; // pending timestamp = just created
        final db = b.createdAt ?? now;
        return db.compareTo(da);
      });
    return rooms;
  }

  List<Room> _filter(List<Room> rooms) {
    final q = _query.toLowerCase();
    return rooms.where((room) {
      final matchesCategory = switch (_selectedCategory) {
        'Semua' => true,
        'Populer' => room.listenerCount >= _popularAt,
        _ => room.categoryLabel == _selectedCategory,
      };
      if (!matchesCategory) return false;
      if (q.isEmpty) return true;
      return room.title.toLowerCase().contains(q) ||
          room.hostName.toLowerCase().contains(q) ||
          room.topic.toLowerCase().contains(q) ||
          room.id.contains(q);
    }).toList();
  }

  Future<void> _createRoom() async {
    HapticFeedback.mediumImpact();
    final roomId = await showCreateRoomSheet(context);
    if (roomId == null || !mounted) return;
    context.push('/voice-room/$roomId');
  }

  @override
  Widget build(BuildContext context) {
    final screenW = MediaQuery.sizeOf(context).width;
    final hPad = (screenW * 0.04).clamp(14.0, 22.0);

    final async = ref.watch(liveRoomsProvider);
    final visible = _visibleRooms(async.valueOrNull ?? const <Room>[]);
    final rooms = _filter(visible);
    final online = visible.fold<int>(0, (sum, r) => sum + r.listenerCount);
    final firstLoad = !async.hasValue && async.isLoading;
    final failed = !async.hasValue && async.hasError;

    return Scaffold(
      backgroundColor: const Color(0xFF081222),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Color(0xFF12284B),
              Color(0xFF0A172C),
              Color(0xFF07101F),
            ],
          ),
        ),
        child: SafeArea(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 520),
              child: CustomScrollView(
                physics: const BouncingScrollPhysics(),
                slivers: [
                  SliverToBoxAdapter(child: _topHeader(hPad, online)),
                  if (_isSearching)
                    SliverToBoxAdapter(child: _searchField(hPad)),
                  SliverToBoxAdapter(child: _createRoomBanner(hPad)),
                  SliverToBoxAdapter(child: _categoryTabs(hPad)),
                  SliverToBoxAdapter(
                    child: _sectionHeading(hPad, rooms.length),
                  ),
                  if (firstLoad)
                    const SliverToBoxAdapter(
                      child: Padding(
                        padding: EdgeInsets.symmetric(vertical: 48),
                        child: Center(
                          child: CircularProgressIndicator(
                            strokeWidth: 2.4,
                            color: Color(0xFF7BB3DD),
                          ),
                        ),
                      ),
                    )
                  else if (failed)
                    SliverToBoxAdapter(child: _errorState(hPad))
                  else if (rooms.isEmpty)
                    SliverToBoxAdapter(
                      child: _emptyState(hPad, noRoomsAtAll: visible.isEmpty),
                    )
                  else
                    SliverPadding(
                      padding: EdgeInsets.fromLTRB(hPad, 0, hPad, 96),
                      sliver: SliverList.separated(
                        itemCount: rooms.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 12),
                        itemBuilder: (context, index) =>
                            _liveRoomCard(context, rooms[index]),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Sleek top bar with live room counter and quick search toggle.
  Widget _topHeader(double hPad, int online) {
    return Padding(
      padding: EdgeInsets.fromLTRB(hPad, 10, hPad, 8),
      child: Row(
        children: [
          const Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Jelajah Live',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                    letterSpacing: -0.3,
                  ),
                ),
                SizedBox(height: 2),
                Text(
                  'Temukan ruang suara & musik aktif',
                  style: TextStyle(
                    color: Color(0xFF88A9C9),
                    fontSize: 11.5,
                  ),
                ),
              ],
            ),
          ),
          // Live online indicator pill
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: const Color(0x223DBE8B),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: const Color(0x553DBE8B)),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                _LiveWaveform(
                  animation: _waveCtrl,
                  color: const Color(0xFF34D399),
                  barCount: 3,
                  maxHeight: 11,
                  seed: 0.2,
                ),
                const SizedBox(width: 6),
                Text(
                  '$online Online',
                  style: TextStyle(
                    color: Color(0xFF6EE7B7),
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          // Search toggle button
          InkWell(
            onTap: () {
              HapticFeedback.selectionClick();
              setState(() {
                _isSearching = !_isSearching;
                if (!_isSearching) {
                  _searchCtrl.clear();
                  _query = '';
                }
              });
            },
            borderRadius: BorderRadius.circular(14),
            child: Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: _isSearching
                    ? const Color(0xFF2B6CA8)
                    : const Color(0xFF102240),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: _isSearching
                      ? const Color(0xFF7BB3DD)
                      : const Color(0xFF22406A),
                ),
              ),
              child: Icon(
                _isSearching
                    ? PhosphorIconsRegular.x
                    : PhosphorIconsRegular.magnifyingGlass,
                color: Colors.white,
                size: 17,
              ),
            ),
          ),
          const SizedBox(width: 8),
          // Notifications button
          InkWell(
            onTap: () => context.push('/notifications'),
            borderRadius: BorderRadius.circular(14),
            child: Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: const Color(0xFF102240),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFF22406A)),
              ),
              child: Stack(
                clipBehavior: Clip.none,
                children: [
                  const Center(
                    child: Icon(
                      PhosphorIconsRegular.bell,
                      color: Colors.white,
                      size: 17,
                    ),
                  ),
                  Positioned(
                    right: 4,
                    top: 4,
                    child: Container(
                      width: 8,
                      height: 8,
                      decoration: const BoxDecoration(
                        color: Color(0xFF3DBE8B),
                        shape: BoxShape.circle,
                      ),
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

  Widget _searchField(double hPad) {
    return Padding(
      padding: EdgeInsets.fromLTRB(hPad, 2, hPad, 10),
      child: SizedBox(
        height: 40,
        child: TextField(
          controller: _searchCtrl,
          autofocus: true,
          onChanged: (v) => setState(() => _query = v.trim()),
          style: const TextStyle(color: Colors.white, fontSize: 13),
          decoration: InputDecoration(
            filled: true,
            fillColor: const Color(0xFF0E1F3A),
            hintText: 'Cari nama room atau host...',
            hintStyle: const TextStyle(color: Color(0xFF5D7FA3), fontSize: 12.5),
            prefixIcon: const Icon(
              PhosphorIconsRegular.magnifyingGlass,
              color: Color(0xFF7BB3DD),
              size: 17,
            ),
            contentPadding: const EdgeInsets.symmetric(horizontal: 12),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFF22406A)),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFF22406A)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFF4A8FC4)),
            ),
          ),
        ),
      ),
    );
  }

  /// Studio-grade Create Room card with animated waveform badge.
  Widget _createRoomBanner(double hPad) {
    return Padding(
      padding: EdgeInsets.fromLTRB(hPad, 4, hPad, 14),
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: () {
          HapticFeedback.mediumImpact();
          _createRoom();
        },
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Color(0xFF255B96),
                Color(0xFF173863),
                Color(0xFF102544),
              ],
            ),
            border: Border.all(color: const Color(0x6660A5FA)),
            boxShadow: const [
              BoxShadow(
                color: Color(0x44071224),
                blurRadius: 16,
                offset: Offset(0, 6),
              ),
            ],
          ),
          child: Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(14),
                  gradient: const LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [Color(0xFF38BDF8), Color(0xFF2563EB)],
                  ),
                ),
                child: const Icon(
                  PhosphorIconsRegular.microphone,
                  color: Colors.white,
                  size: 22,
                ),
              ),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Buat Room Suara',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    SizedBox(height: 2),
                    Text(
                      'Mulai siaran & undang teman mengobrol',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        color: Color(0xFFB4D6EE),
                        fontSize: 11.5,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                decoration: BoxDecoration(
                  color: const Color(0xFFF3C65F),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      PhosphorIconsRegular.plus,
                      color: Color(0xFF1A1204),
                      size: 13,
                    ),
                    SizedBox(width: 3),
                    Text(
                      'Go Live',
                      style: TextStyle(
                        color: Color(0xFF1A1204),
                        fontSize: 11.5,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  /// Interactive horizontal category filter bar.
  Widget _categoryTabs(double hPad) {
    return SizedBox(
      height: 36,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: EdgeInsets.symmetric(horizontal: hPad),
        itemCount: _categories.length,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (_, index) {
          final cat = _categories[index];
          final active = _selectedCategory == cat;
          return InkWell(
            onTap: () {
              HapticFeedback.selectionClick();
              setState(() => _selectedCategory = cat);
            },
            borderRadius: BorderRadius.circular(18),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
              decoration: BoxDecoration(
                gradient: active
                    ? const LinearGradient(
                        colors: [Color(0xFF3A82CE), Color(0xFF225794)],
                      )
                    : null,
                color: active ? null : const Color(0xFF0E1F3A),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: active
                      ? const Color(0xFF7BB3DD)
                      : const Color(0xFF1E3963),
                ),
              ),
              child: Text(
                cat,
                style: TextStyle(
                  color: active ? Colors.white : const Color(0xFF88A9C9),
                  fontSize: 12,
                  fontWeight: active ? FontWeight.w700 : FontWeight.w600,
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _sectionHeading(double hPad, int count) {
    return Padding(
      padding: EdgeInsets.fromLTRB(hPad, 16, hPad, 10),
      child: Row(
        children: [
          const Icon(
            PhosphorIconsFill.fire,
            color: Color(0xFFF3C65F),
            size: 16,
          ),
          const SizedBox(width: 6),
          Text(
            _selectedCategory == 'Semua'
                ? 'Room Live Populer'
                : 'Kategori $_selectedCategory',
            style: const TextStyle(
              color: Colors.white,
              fontSize: 14.5,
              fontWeight: FontWeight.w800,
            ),
          ),
          const Spacer(),
          Text(
            '$count aktif',
            style: const TextStyle(
              color: Color(0xFF6B8FB3),
              fontSize: 11.5,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _stateCard(
    double hPad, {
    required IconData icon,
    required String title,
    required String body,
    Widget? action,
  }) {
    return Padding(
      padding: EdgeInsets.fromLTRB(hPad, 32, hPad, 32),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: const Color(0xFF0E1F3A),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: const Color(0xFF1E3963)),
        ),
        child: Column(
          children: [
            Icon(icon, color: const Color(0xFF5D7FA3), size: 34),
            const SizedBox(height: 10),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 14,
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              body,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Color(0xFF88A9C9), fontSize: 12),
            ),
            if (action != null) ...[const SizedBox(height: 12), action],
          ],
        ),
      ),
    );
  }

  Widget _emptyState(double hPad, {required bool noRoomsAtAll}) {
    return _stateCard(
      hPad,
      icon: PhosphorIconsRegular.headphones,
      title: noRoomsAtAll
          ? 'Belum ada room yang live'
          : 'Tidak ada room yang cocok',
      body: noRoomsAtAll
          ? 'Jadilah yang pertama! Tekan "Go Live" untuk membuka room.'
          : 'Coba pilih kategori lain atau buat room baru.',
    );
  }

  Widget _errorState(double hPad) {
    return _stateCard(
      hPad,
      icon: PhosphorIconsFill.warningCircle,
      title: 'Gagal memuat room',
      body: 'Periksa koneksi internetmu lalu coba lagi.',
      action: TextButton(
        onPressed: () => ref.invalidate(liveRoomsProvider),
        child: const Text(
          'Coba lagi',
          style: TextStyle(
            color: Color(0xFF7BB3DD),
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
    );
  }


  /// Live room card: host avatar cover + animated waveform + member count.
  Widget _liveRoomCard(BuildContext context, Room room) {
    final style = roomStyleFor(room.category);
    final isMine = room.hostId == ref.read(sessionProvider).uid;

    return InkWell(
      borderRadius: BorderRadius.circular(18),
      onTap: () {
        HapticFeedback.lightImpact();
        context.push('/voice-room/${room.id}');
      },
      child: Container(
        padding: const EdgeInsets.all(11),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(18),
          gradient: const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF132849), Color(0xFF0D1D36)],
          ),
          border: Border.all(
            color: room.listenerCount >= _hotAt
                ? const Color(0xFF2D558A)
                : const Color(0xFF1E3963),
          ),
          boxShadow: const [
            BoxShadow(
              color: Color(0x44040A14),
              blurRadius: 12,
              offset: Offset(0, 5),
            ),
          ],
        ),
        child: Row(
          children: [
            _RoomPhotoCover(
              room: room,
              style: style,
              isHot: room.listenerCount >= _hotAt,
              waveAnimation: _waveCtrl,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          room.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 15,
                            fontWeight: FontWeight.w800,
                            letterSpacing: -0.2,
                          ),
                        ),
                      ),
                      const SizedBox(width: 6),
                      _categoryPill(room, style),
                    ],
                  ),
                  const SizedBox(height: 3),
                  Text(
                    room.topic.isEmpty ? 'ID ${room.id}' : room.topic,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Color(0xFF9AC0E0),
                      fontSize: 11.5,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      PresetAvatar(avatarId: room.hostAvatarId, radius: 9),
                      const SizedBox(width: 5),
                      Flexible(
                        child: Text(
                          room.hostName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: Color(0xFFC8E0F4),
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Icon(
                        PhosphorIconsRegular.users,
                        color: style.accent,
                        size: 13,
                      ),
                      const SizedBox(width: 3),
                      Text(
                        '${room.listenerCount}',
                        style: TextStyle(
                          color: style.accent,
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Color(0xFF3A82CE), Color(0xFF225794)],
                ),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0x667BB3DD)),
              ),
              child: Text(
                isMine ? 'Masuk' : 'Join',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _categoryPill(Room room, RoomStyle style) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
      decoration: BoxDecoration(
        color: style.accent.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: style.accent.withValues(alpha: 0.42)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(style.icon, color: style.accent, size: 10),
          const SizedBox(width: 3),
          Text(
            room.categoryLabel,
            style: TextStyle(
              color: style.accent,
              fontSize: 9.5,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}

/// Square cover: the host's avatar on the category gradient, a HOT tag for
/// busy rooms, and an animated LIVE waveform at the bottom.
class _RoomPhotoCover extends StatelessWidget {
  final Room room;
  final RoomStyle style;
  final bool isHot;
  final Animation<double> waveAnimation;

  const _RoomPhotoCover({
    required this.room,
    required this.style,
    required this.isHot,
    required this.waveAnimation,
  });

  @override
  Widget build(BuildContext context) {
    final seed = room.id.codeUnits.fold<int>(0, (a, b) => a + b) % 60 / 10;
    return Container(
      width: 74,
      height: 74,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: style.gradient,
        ),
        border: Border.all(
          color: style.accent.withValues(alpha: 0.55),
          width: 1.4,
        ),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(14.5),
        child: Stack(
          fit: StackFit.expand,
          children: [
            Align(
              alignment: const Alignment(0, -0.28),
              child: PresetAvatar(avatarId: room.hostAvatarId, radius: 20),
            ),
            if (isHot)
              Positioned(
                top: 4,
                left: 4,
                child: Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 5, vertical: 1.5),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [Color(0xFFEF4444), Color(0xFFD97706)],
                    ),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(PhosphorIconsFill.fire, color: Colors.white, size: 8.5),
                      SizedBox(width: 2),
                      Text(
                        'HOT',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 7.5,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.3,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            Positioned(
              left: 5,
              right: 5,
              bottom: 4,
              child: Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 5, vertical: 2.5),
                decoration: BoxDecoration(
                  color: const Color(0xCC07101F),
                  borderRadius: BorderRadius.circular(7),
                  border: Border.all(
                    color: style.accent.withValues(alpha: 0.45),
                    width: 0.8,
                  ),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    _LiveWaveform(
                      animation: waveAnimation,
                      color: style.accent,
                      barCount: 4,
                      maxHeight: 10,
                      seed: seed,
                    ),
                    const SizedBox(width: 4),
                    const Text(
                      'LIVE',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 8,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}


/// Multi-bar animated audio waveform driven smoothly by a shared Animation<double>.
class _LiveWaveform extends StatelessWidget {
  final Animation<double> animation;
  final Color color;
  final int barCount;
  final double maxHeight;
  final double seed;

  const _LiveWaveform({
    required this.animation,
    required this.color,
    this.barCount = 4,
    this.maxHeight = 12,
    this.seed = 0.0,
  });

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: animation,
      builder: (_, __) {
        final t = animation.value * 2 * math.pi;
        return SizedBox(
          height: maxHeight,
          child: Row(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: List.generate(barCount, (i) {
              final phase = seed + (i * 1.15);
              final wave = 0.5 + 0.5 * math.sin(t + phase);
              final h = (maxHeight * 0.28) + (maxHeight * 0.72 * wave);
              return Container(
                width: 2.2,
                height: h,
                margin: EdgeInsets.only(right: i == barCount - 1 ? 0 : 1.6),
                decoration: BoxDecoration(
                  color: color,
                  borderRadius: BorderRadius.circular(2),
                ),
              );
            }),
          ),
        );
      },
    );
  }
}
