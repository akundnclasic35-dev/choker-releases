import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphor_icons/phosphor_icons.dart';

import '../../core/state/session_provider.dart';
import '../../core/state/wallet_provider.dart';
import '../../core/state/room_provider.dart';
import '../../core/state/seat_provider.dart';
import 'gift_animation.dart';

class GiftPanel {
  static void show(BuildContext context, {required String roomId}) {
    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF0A1628),
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      isScrollControlled: true,
      builder: (_) => _GiftPanelBody(roomId: roomId),
    );
  }
}

class _Gift {
  final String name;
  final int price;
  final IconData icon;
  final Color color;
  const _Gift(this.name, this.price, this.icon, this.color);
}

/// Mirrors Winker's shop rows: Paket / Hiasan / Spesial.
const _paket = <_Gift>[
  _Gift('Kelapa', 25, PhosphorIconsRegular.treePalm, Color(0xFF3DBE8B)),
  _Gift('Kacamata', 45, PhosphorIconsRegular.sunglasses, Color(0xFF4A8FC4)),
  _Gift('Nota musik', 55, PhosphorIconsRegular.musicNote, Color(0xFFB06FE0)),
  _Gift('Hati cinta', 60, PhosphorIconsRegular.heartStraight, Color(0xFFE05279)),
  _Gift('Macaron', 66, PhosphorIconsRegular.cookie, Color(0xFFE0A93B)),
  _Gift('Kotak musik', 166, PhosphorIconsRegular.musicNotes, Color(0xFF7BB3DD)),
  _Gift('Hujan Cinta', 299, PhosphorIconsRegular.umbrella, Color(0xFF4A8FC4)),
  _Gift('Pistol', 399, PhosphorIconsRegular.crosshair, Color(0xFFE05252)),
  _Gift('Membayar', 599, PhosphorIconsRegular.moneyWavy, Color(0xFF3DBE8B)),
  _Gift('Pistol Uang', 799, PhosphorIconsRegular.money, Color(0xFFE0A93B)),
  _Gift('Bedug', 999, PhosphorIconsRegular.bell, Color(0xFFC08552)),
  _Gift('Musik DJ', 1599, PhosphorIconsRegular.headphones, Color(0xFFB06FE0)),
  _Gift('Botol Lagu', 2999, PhosphorIconsRegular.wine, Color(0xFFE05279)),
  _Gift('Cybermania', 6999, PhosphorIconsRegular.robot, Color(0xFF7BB3DD)),
  _Gift('Taman Cinta', 12999, PhosphorIconsRegular.flowerTulip, Color(0xFFE05279)),
  _Gift('Bom Cinta', 16000, PhosphorIconsRegular.bomb, Color(0xFFE05252)),
];

const _hiasan = <_Gift>[
  _Gift('Mahkota', 88, PhosphorIconsRegular.crownSimple, Color(0xFFE0A93B)),
  _Gift('Bulan', 120, PhosphorIconsRegular.moonStars, Color(0xFF7BB3DD)),
  _Gift('Bintang', 150, PhosphorIconsRegular.starFour, Color(0xFFE0A93B)),
  _Gift('Kupu-kupu', 220, PhosphorIconsRegular.butterfly, Color(0xFFB06FE0)),
  _Gift('Ikan', 260, PhosphorIconsRegular.fish, Color(0xFF4A8FC4)),
  _Gift('Kucing', 300, PhosphorIconsRegular.cat, Color(0xFFC08552)),
  _Gift('Anjing', 320, PhosphorIconsRegular.dog, Color(0xFF3DBE8B)),
  _Gift('Merak', 520, PhosphorIconsRegular.bird, Color(0xFFB06FE0)),
];

const _spesial = <_Gift>[
  _Gift('Gagak', 10000, PhosphorIconsRegular.bird, Color(0xFFB06FE0)),
  _Gift('Roket', 12000, PhosphorIconsRegular.rocketLaunch, Color(0xFFE05252)),
  _Gift('Kereta', 6666, PhosphorIconsRegular.train, Color(0xFF4A8FC4)),
  _Gift('Popmie', 66, PhosphorIconsRegular.popcorn, Color(0xFFE0A93B)),
];

class _GiftPanelBody extends ConsumerStatefulWidget {
  const _GiftPanelBody({required this.roomId});

  final String roomId;

  @override
  ConsumerState<_GiftPanelBody> createState() => _GiftPanelBodyState();
}

class _GiftPanelBodyState extends ConsumerState<_GiftPanelBody> {
  int _tab = 0;
  int _selected = 0;
  int _count = 1;
  String _target = 'Semua';

  List<_Gift> get _gifts => [_paket, _hiasan, _spesial][_tab];

  List<Widget> _targetChips() {
    final room = ref.watch(roomProvider(widget.roomId)).valueOrNull;
    final seatMap = ref.watch(seatsProvider(widget.roomId)).valueOrNull ?? const {};
    final now = DateTime.now();

    final targets = <String>['Semua'];
    final hostName = room?.hostName ?? '';
    if (hostName.isNotEmpty) targets.add(hostName);

    for (var i = 1; i <= 8; i++) {
      final seat = seatMap[i];
      if (seat != null && !seat.isStale(now) && seat.name.isNotEmpty) {
        if (!targets.contains(seat.name)) targets.add(seat.name);
      }
    }

    if (!targets.contains(_target)) {
      _target = 'Semua';
    }

    return targets
        .map((n) => Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                label: Text(n),
                selected: _target == n,
                onSelected: (_) => setState(() => _target = n),
                selectedColor: const Color(0xFF2B6CA8),
                backgroundColor: const Color(0xFF102240),
                labelStyle: const TextStyle(color: Colors.white, fontSize: 11),
                visualDensity: VisualDensity.compact,
              ),
            ))
        .toList();
  }


  @override
  Widget build(BuildContext context) {
    final wallet = ref.watch(currentWalletProvider);
    final gift = _gifts[_selected.clamp(0, _gifts.length - 1)];

    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: SizedBox(
        height: MediaQuery.of(context).size.height * 0.62,
        child: Column(
          children: [
            const SizedBox(height: 12),
            const Text('Hadiah',
                style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            // tabs: Paket / Hiasan / Spesial
            Row(
              children: ['Paket', 'Hiasan', 'Spesial']
                  .asMap()
                  .entries
                  .map((e) => Expanded(
                        child: InkWell(
                          onTap: () => setState(() {
                            _tab = e.key;
                            _selected = 0;
                          }),
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 10),
                            decoration: BoxDecoration(
                              border: Border(
                                bottom: BorderSide(
                                  color: _tab == e.key ? const Color(0xFF7BB3DD) : Colors.transparent,
                                  width: 2,
                                ),
                              ),
                            ),
                            child: Text(
                              e.value,
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: _tab == e.key ? Colors.white : const Color(0xFF6C88A3),
                                fontSize: 13,
                                fontWeight: _tab == e.key ? FontWeight.w700 : FontWeight.w500,
                              ),
                            ),
                          ),
                        ),
                      ))
                  .toList(),
            ),
            // target chips
            SizedBox(
              height: 38,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                children: _targetChips(),
              ),
            ),
            // gift grid
            Expanded(
              child: GridView.builder(
                padding: const EdgeInsets.symmetric(horizontal: 12),
                itemCount: _gifts.length,
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 4,
                  mainAxisSpacing: 8,
                  crossAxisSpacing: 8,
                  childAspectRatio: 0.78,
                ),
                itemBuilder: (_, i) {
                  final g = _gifts[i];
                  final active = _selected == i;
                  return InkWell(
                    onTap: () => setState(() => _selected = i),
                    borderRadius: BorderRadius.circular(12),
                    child: Container(
                      decoration: BoxDecoration(
                        color: active ? const Color(0xFF1E4B7A) : const Color(0xFF102240),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: active ? const Color(0xFF4A8FC4) : const Color(0xFF1B2C46),
                          width: active ? 1.6 : 1,
                        ),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(g.icon, color: g.color, size: 28),
                          const SizedBox(height: 4),
                          Text(g.name,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(color: Colors.white, fontSize: 10)),
                          const SizedBox(height: 2),
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(PhosphorIconsRegular.diamond,
                                  color: Color(0xFF7BB3DD), size: 9),
                              const SizedBox(width: 2),
                              Text('${g.price}',
                                  style: const TextStyle(color: Color(0xFF7BB3DD), fontSize: 10)),
                            ],
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
            // balances + combo + send
            Container(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
              child: Column(
                children: [
                  Row(
                    children: [
                      const Text('Jumlah:', style: TextStyle(color: Color(0xFFA8C4DE), fontSize: 11)),
                      const SizedBox(width: 8),
                      ...([1, 10, 99, 520].map((n) => Padding(
                            padding: const EdgeInsets.only(right: 6),
                            child: ChoiceChip(
                              label: Text('x$n'),
                              selected: _count == n,
                              onSelected: (_) => setState(() => _count = n),
                              selectedColor: const Color(0xFFE0A93B),
                              backgroundColor: const Color(0xFF102240),
                              labelStyle: TextStyle(
                                  color: _count == n ? Colors.black87 : const Color(0xFFA8C4DE),
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700),
                              visualDensity: VisualDensity.compact,
                            ),
                          ))),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      const Icon(PhosphorIconsRegular.coins, color: Color(0xFFE0A93B), size: 15),
                      const SizedBox(width: 3),
                      Text('${wallet?.coin ?? 0}',
                          style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
                      const SizedBox(width: 12),
                      const Icon(PhosphorIconsRegular.diamond, color: Color(0xFF7BB3DD), size: 15),
                      const SizedBox(width: 3),
                      Text('${wallet?.diamond ?? 0}',
                          style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
                      const Spacer(),
                      Text('${gift.price * _count}',
                          style: const TextStyle(
                              color: Color(0xFFE0A93B), fontSize: 14, fontWeight: FontWeight.w800)),
                      const SizedBox(width: 10),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFFE0A93B),
                          foregroundColor: Colors.black87,
                          padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 10),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
                        ),
                        onPressed: _send,
                        child: const Text('Kirim', style: TextStyle(fontWeight: FontWeight.w800)),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _send() async {
    final gift = _gifts[_selected.clamp(0, _gifts.length - 1)];
    final cost = gift.price * _count;
    final messenger = ScaffoldMessenger.of(context);
    final rootContext = Navigator.of(context).context;
    final sender = ref.read(sessionProvider).name;
    final notifier = ref.read(currentWalletNotifierProvider);
    if (notifier == null) return;
    final ok = await notifier.spendCoinWithTx(
      amount: cost,
      type: 'gift',
      description: '${gift.name} x$_count ke $_target',
      meta: {
        'giftName': gift.name,
        'giftPrice': gift.price,
        'count': _count,
        'target': _target,
        'targetIsAll': _target == 'Semua',
      },
    );
    Navigator.pop(context);
    if (!ok) {
      messenger.showSnackBar(SnackBar(
        content: Text('Coin kurang (butuh $cost)'),
        backgroundColor: const Color(0xFFE05252),
      ));
      return;
    }
    GiftAnimator.play(
      rootContext,
      icon: gift.icon,
      iconColor: gift.color,
      giftName: gift.name,
      sender: sender.isEmpty ? 'Kamu' : sender,
      target: _target,
      price: gift.price,
      count: _count,
    );
  }
}
