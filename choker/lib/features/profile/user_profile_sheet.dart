import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphor_icons/phosphor_icons.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../../core/state/chat_provider.dart';
import '../../core/widgets/profile_avatar_badges.dart';
import '../../core/state/session_provider.dart';

/// Opens another user's profile (avatar, name, @username, bio) as a bottom
/// sheet. The data is a live read of `users/{uid}`, so a bio that was just
/// changed shows up for everyone without restarting. No edit button here.
Future<void> showUserProfileSheet(
  BuildContext context, {
  required String uid,
  String? fallbackName,
}) {
  if (uid.isEmpty) return Future<void>.value();
  return showModalBottomSheet<void>(
    context: context,
    backgroundColor: const Color(0xFF0D1E38),
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(22)),
    ),
    builder: (_) => _UserProfileSheet(uid: uid, fallbackName: fallbackName),
  );
}

class _UserProfileSheet extends ConsumerWidget {
  const _UserProfileSheet({required this.uid, this.fallbackName});

  final String uid;
  final String? fallbackName;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(userProfileStreamProvider(uid));
    final data = async.valueOrNull?.data();

    final nick = (data?['nickname'] as String?)?.trim() ?? '';
    final name = nick.isNotEmpty
        ? nick
        : ((fallbackName ?? '').isNotEmpty ? fallbackName! : 'Pengguna');
    final username = (data?['username'] as String?) ?? '';
    final bio = ((data?['bio'] as String?) ?? '').trim();
    final level = (data?['level'] as num?)?.toInt();
    final loading = async.isLoading && data == null;
    final failed = async.hasError && data == null;
    final currentUid = ref.watch(sessionProvider).uid;
    final isSelf = currentUid == uid;

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(24, 12, 24, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: const Color(0xFF2D558A),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(height: 20),
            ProfileAvatarWithBadges(
              uid: uid,
              name: name,
              radius: 44,
              level: level,
            ),
            const SizedBox(height: 14),
            Text(
              name,
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 20,
                fontWeight: FontWeight.w700,
              ),
            ),
            if (username.isNotEmpty) ...[
              const SizedBox(height: 4),
              Text(
                '@$username',
                style: const TextStyle(color: Color(0xFFB4D6EE), fontSize: 13),
              ),
            ],
            const SizedBox(height: 16),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF102240),
                borderRadius: BorderRadius.circular(14),
              ),
              child: loading
                  ? const Center(
                      child: SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      ),
                    )
                  : Text(
                      failed
                          ? 'Profil belum bisa dimuat. Coba lagi ya.'
                          : (bio.isEmpty ? 'Belum ada bio' : bio),
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: (bio.isEmpty || failed)
                            ? const Color(0xFF6B8FB3)
                            : const Color(0xFFE2EEF8),
                        fontSize: 14,
                        height: 1.4,
                        fontStyle: (bio.isEmpty || failed)
                            ? FontStyle.italic
                            : FontStyle.normal,
                      ),
                    ),
            ),
            if (!isSelf) ...[
              const SizedBox(height: 16),
              _buildActionButtons(context, ref, uid),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildActionButtons(BuildContext context, WidgetRef ref, String targetUid) {
    return Column(
      children: [
        _ActionButton(
          icon: PhosphorIconsRegular.flag,
          label: 'Laporkan',
          color: const Color(0xFFF3C65F),
          onTap: () {
            Navigator.pop(context);
            _showReportDialog(context, ref, targetUid);
          },
        ),
        const SizedBox(height: 8),
        _ActionButton(
          icon: PhosphorIconsRegular.userSlash,
          label: 'Blokir',
          color: const Color(0xFFE05252),
          onTap: () {
            Navigator.pop(context);
            _showBlockDialog(context, ref, targetUid);
          },
        ),
      ],
    );
  }

  void _showReportDialog(BuildContext context, WidgetRef ref, String targetUid) {
    String selectedReason = 'spam';
    final reasons = [
      ('spam', 'Spam'),
      ('harassment', 'Pelecehan'),
      ('inappropriate', 'Tidak Pantas'),
      ('other', 'Lainnya'),
    ];

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setState) => AlertDialog(
          backgroundColor: const Color(0xFF0D1E38),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          title: const Text('Laporkan Pengguna', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: reasons
                .map((r) => RadioListTile<String>(
                      title: Text(r.$2, style: const TextStyle(color: Colors.white)),
                      value: r.$1,
                      groupValue: selectedReason,
                      onChanged: (v) => setState(() => selectedReason = v!),
                      activeColor: const Color(0xFF3DBE8B),
                      contentPadding: EdgeInsets.zero,
                    ))
                .toList(),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Batal', style: TextStyle(color: Color(0xFF88A9C9))),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFF3C65F),
                foregroundColor: Colors.black87,
              ),
              onPressed: () async {
                final currentUid = ref.read(sessionProvider).uid;
                if (currentUid.isEmpty) return;
                await FirebaseFirestore.instance.collection('reports').add({
                  'reporterId': currentUid,
                  'reportedId': targetUid,
                  'reason': selectedReason,
                  'createdAt': FieldValue.serverTimestamp(),
                  'status': 'pending',
                });
                if (ctx.mounted) Navigator.pop(ctx);
                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Laporan terkirim. Terima kasih!'),
                      backgroundColor: Color(0xFF3DBE8B),
                    ),
                  );
                }
              },
              child: const Text('Kirim', style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ],
        ),
      ),
    );
  }

  void _showBlockDialog(BuildContext context, WidgetRef ref, String targetUid) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0D1E38),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text('Blokir Pengguna', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
        content: const Text(
          'Pengguna ini tidak akan bisa mengirim pesan, mengundang ke room, atau melihat profilmu. Tetap lanjutkan?',
          style: TextStyle(color: Color(0xFFB4D6EE)),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal', style: TextStyle(color: Color(0xFF88A9C9))),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFE05252),
              foregroundColor: Colors.white,
            ),
            onPressed: () async {
              final currentUid = ref.read(sessionProvider).uid;
              if (currentUid.isEmpty) return;
              await FirebaseFirestore.instance.collection('blocks').add({
                'blockerId': currentUid,
                'blockedId': targetUid,
                'createdAt': FieldValue.serverTimestamp(),
              });
              if (ctx.mounted) Navigator.pop(ctx);
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Pengguna diblokir'),
                    backgroundColor: Color(0xFF3DBE8B),
                  ),
                );
              }
            },
            child: const Text('Blokir', style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }
}

class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _ActionButton({
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(vertical: 14),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: color.withValues(alpha: 0.4)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, color: color, size: 20),
            const SizedBox(width: 8),
            Text(
              label,
              style: TextStyle(color: color, fontSize: 14.5, fontWeight: FontWeight.w700),
            ),
          ],
        ),
      ),
    );
  }
}
