import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/state/session_provider.dart';
import '../../core/state/wallet_provider.dart';
import '../../core/state/profile_provider.dart';
import '../../core/widgets/profile_avatar_badges.dart';
import '../../core/profile/avatar_upload_service.dart';
import '../../core/state/active_voice_room_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wallet = ref.watch(currentWalletProvider);
    final session = ref.watch(sessionProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile'),
        actions: [
          IconButton(
            tooltip: 'Keluar',
            icon: const Icon(Icons.logout, color: Color(0xFF7BB3DD)),
            onPressed: () => _signOut(context, ref),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: wallet == null
          ? const Center(child: Text('Belum login'))
          : wallet.isLoading
              ? const Center(child: CircularProgressIndicator())
              : wallet.error != null
                  ? const Center(child: Text('Profil belum bisa dimuat. Coba lagi ya.'))
                  : ListView(
                      padding: const EdgeInsets.all(16),
                      children: [
                        _header(context, wallet, session, ref),
                        const SizedBox(height: 16),
                        _stats(wallet),
                        const SizedBox(height: 16),
                        _settingsSection(context, ref),
                      ],
                    ),
    );
  }

  Future<void> _signOut(BuildContext context, WidgetRef ref) async {
    final uid = ref.read(sessionProvider).uid;
    if (uid.isNotEmpty) {
      await ref.read(activeVoiceRoomProvider.notifier).leaveAndCleanupRoom(uid);
    }
    await ref.read(sessionProvider.notifier).signOut();
    if (context.mounted) context.go('/login');
  }

  Widget _header(BuildContext context, WalletState w, SessionState session, WidgetRef ref) {
    final name = session.name;
    // Live bio from the user's profile document (updates right after saving).
    final bio = (ref.watch(profileProvider.select((p) => p.profile?.bio)) ?? '').trim();

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF16345C), Color(0xFF2B6CA8)],
        ),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              ProfileAvatarWithBadges(
                uid: session.uid,
                name: name,
                radius: 40,
                level: w.level,
                onCameraTap: () => _pickAndUploadAvatar(context, ref, session.uid),
              ),
              const SizedBox(width: 22),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    if (session.username.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        '@${session.username}',
                        style: const TextStyle(color: Color(0xFFB4D6EE), fontSize: 13),
                      ),
                    ],
                    if (session.isGuest) ...[
                      const SizedBox(height: 4),
                      const Text(
                        'Akun tamu',
                        style: TextStyle(color: Color(0xFF7BB3DD), fontSize: 12),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          InkWell(
            onTap: bio.isEmpty ? () => context.push('/edit-profile') : null,
            borderRadius: BorderRadius.circular(8),
            child: SizedBox(
              width: double.infinity,
              child: Text(
                bio.isEmpty ? 'Belum ada bio. Ketuk untuk menambahkan.' : bio,
                style: TextStyle(
                  color: bio.isEmpty ? const Color(0xFF9AC0E0) : Colors.white,
                  fontSize: 13.5,
                  height: 1.4,
                  fontStyle: bio.isEmpty ? FontStyle.italic : FontStyle.normal,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _pickAndUploadAvatar(BuildContext context, WidgetRef ref, String uid) async {
    final service = ref.read(avatarUploadServiceProvider);
    final messenger = ScaffoldMessenger.of(context);
    
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => const Center(child: CircularProgressIndicator()),
    );

    try {
      await service.pickAndUploadAvatar(uid);
      if (context.mounted) Navigator.pop(context);
      messenger.showSnackBar(const SnackBar(
        content: Text('Foto profil berhasil diupdate!'),
        backgroundColor: Color(0xFF3DBE8B),
      ));
      // Refresh wallet to get new avatarThumb/photoUrl
      ref.invalidate(currentWalletProvider);
    } catch (e) {
      if (context.mounted) Navigator.pop(context);
      debugPrint('AVATAR_UPLOAD_FAILED $e');
      messenger.showSnackBar(SnackBar(
        content: Text(avatarUploadMessage(e)),
        backgroundColor: const Color(0xFFE05252),
      ));
    }
  }

  Widget _stats(WalletState w) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 14),
      decoration: BoxDecoration(color: const Color(0xFF102240), borderRadius: BorderRadius.circular(16)),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          _stat('${w.diamond}', 'Diamond'),
          _stat('${w.coin}', 'Coin'),
          _stat('${w.points}', 'Points'),
          _stat('${w.owned.length}', 'Item'),
        ],
      ),
    );
  }

  Widget _stat(String value, String label) {
    return Column(
      children: [
        Text(value, style: const TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w700)),
        const SizedBox(height: 2),
        Text(label, style: const TextStyle(color: Color(0xFF4A6B8A), fontSize: 11)),
      ],
    );
  }

  Widget _settingsSection(BuildContext context, WidgetRef ref) {
    return Container(
      decoration: BoxDecoration(color: const Color(0xFF102240), borderRadius: BorderRadius.circular(16)),
      child: Column(
        children: [
          ListTile(
            leading: const Icon(Icons.edit, color: Color(0xFF7BB3DD)),
            title: const Text('Edit Profil', style: TextStyle(color: Colors.white)),
            trailing: const Icon(Icons.chevron_right, color: Color(0xFF8A9BB8)),
            onTap: () {
              context.push('/edit-profile');
            },
          ),
          const Divider(height: 1, color: Color(0xFF1E3A5C)),
          ListTile(
            leading: const Icon(Icons.settings, color: Color(0xFF7BB3DD)),
            title: const Text('Pengaturan', style: TextStyle(color: Colors.white)),
            trailing: const Icon(Icons.chevron_right, color: Color(0xFF8A9BB8)),
            onTap: () {
              context.push('/settings');
            },
          ),
          const Divider(height: 1, color: Color(0xFF1E3A5C)),
          ListTile(
            leading: const Icon(Icons.help_outline, color: Color(0xFF7BB3DD)),
            title: const Text('Bantuan & Dukungan', style: TextStyle(color: Colors.white)),
            trailing: const Icon(Icons.chevron_right, color: Color(0xFF8A9BB8)),
            onTap: () {
              // TODO: Navigate to help
            },
          ),
          const Divider(height: 1, color: Color(0xFF1E3A5C)),
          ListTile(
            leading: const Icon(Icons.logout, color: Color(0xFFE05252)),
            title: const Text('Keluar', style: TextStyle(color: Colors.white)),
            onTap: () => _signOut(context, ref),
          ),
        ],
      ),
    );
  }
}
