import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphor_icons/phosphor_icons.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../core/state/session_provider.dart';
import '../../core/state/profile_provider.dart';
import 'delete_account_flow.dart';

/// Settings screen with notification toggles, privacy, about, and delete account.
class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  bool _pushNotifications = true;
  bool _roomInvites = true;
  bool _giftAlerts = true;
  bool _mentionAlerts = true;
  bool _isPrivate = false;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadPrefs();
  }

  Future<void> _loadPrefs() async {
    final prefs = await SharedPreferences.getInstance();
    final profile = ref.read(profileProvider.select((p) => p.profile));
    setState(() {
      _pushNotifications = prefs.getBool('push_notifications') ?? true;
      _roomInvites = prefs.getBool('room_invites') ?? true;
      _giftAlerts = prefs.getBool('gift_alerts') ?? true;
      _mentionAlerts = prefs.getBool('mention_alerts') ?? true;
      _isPrivate = profile?.isPrivate ?? false;
      _loading = false;
    });
  }

  Future<void> _saveBool(String key, bool value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(key, value);
  }

  @override
  Widget build(BuildContext context) {
    final session = ref.watch(sessionProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF081222),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(PhosphorIconsRegular.caretLeft, color: Colors.white),
          onPressed: () => context.pop(),
        ),
        title: const Text(
          'Pengaturan',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
        ),
        centerTitle: true,
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: Color(0xFF7BB3DD)))
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                _buildSectionHeader('Notifikasi'),
                const SizedBox(height: 8),
                _buildSwitchTile(
                  icon: PhosphorIconsRegular.bell,
                  title: 'Notifikasi Push',
                  subtitle: 'Terima notifikasi saat aplikasi ditutup',
                  value: _pushNotifications,
                  onChanged: (v) {
                    setState(() => _pushNotifications = v);
                    _saveBool('push_notifications', v);
                  },
                ),
                _buildSwitchTile(
                  icon: PhosphorIconsRegular.chatCircle,
                  title: 'Undangan Room',
                  subtitle: 'Notifikasi saat diundang ke room',
                  value: _roomInvites,
                  onChanged: (v) {
                    setState(() => _roomInvites = v);
                    _saveBool('room_invites', v);
                  },
                ),
                _buildSwitchTile(
                  icon: PhosphorIconsRegular.gift,
                  title: 'Notifikasi Hadiah',
                  subtitle: 'Saat menerima hadiah',
                  value: _giftAlerts,
                  onChanged: (v) {
                    setState(() => _giftAlerts = v);
                    _saveBool('gift_alerts', v);
                  },
                ),
                _buildSwitchTile(
                  icon: PhosphorIconsRegular.at,
                  title: 'Notifikasi Sebutan',
                  subtitle: 'Saat kamu disebut di room atau chat',
                  value: _mentionAlerts,
                  onChanged: (v) {
                    setState(() => _mentionAlerts = v);
                    _saveBool('mention_alerts', v);
                  },
                ),
                const SizedBox(height: 24),
                _buildSectionHeader('Privasi & Keamanan'),
                const SizedBox(height: 8),
                _buildSwitchTile(
                  icon: PhosphorIconsRegular.lock,
                  title: 'Profil Pribadi',
                  subtitle: 'Hanya pengikut yang bisa melihat profil & room',
                  value: _isPrivate,
                  onChanged: (v) async {
                    setState(() => _isPrivate = v);
                    // Update Firestore only (synced across devices)
                    if (session.uid.isNotEmpty) {
                      await ref.read(profileProvider.notifier).updateProfile({'isPrivate': v});
                    }
                  },
                ),
                _buildActionTile(
                  icon: PhosphorIconsRegular.shieldCheck,
                  title: 'Laporkan Masalah',
                  subtitle: 'Kirim laporan bug atau masukan',
                  onTap: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Fitur laporan akan segera hadir'),
                        backgroundColor: Color(0xFF7BB3DD),
                      ),
                    );
                  },
                ),
                const SizedBox(height: 24),
                _buildSectionHeader('Akun'),
                const SizedBox(height: 8),
                _buildActionTile(
                  icon: PhosphorIconsRegular.trash,
                  title: 'Hapus Akun',
                  subtitle: 'Hapus data dan akun secara permanen',
                  isDestructive: true,
                  onTap: () => context.push('/delete-account'),
                ),
                const SizedBox(height: 24),
                _buildSectionHeader('Tentang'),
                const SizedBox(height: 8),
                _buildActionTile(
                  icon: PhosphorIconsRegular.info,
                  title: 'Versi Aplikasi',
                  subtitle: 'v1.0.0 (Build 1)',
                  onTap: () {},
                ),
                _buildActionTile(
                  icon: PhosphorIconsRegular.fileText,
                  title: 'Syarat & Ketentuan',
                  subtitle: 'Kebijakan privasi & ketentuan layanan',
                  onTap: () {},
                ),
              ],
            ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Text(
      title,
      style: const TextStyle(
        color: Color(0xFF88A9C9),
        fontSize: 11.5,
        fontWeight: FontWeight.w700,
        letterSpacing: 0.5,
      ),
    );
  }

  Widget _buildSwitchTile({
    required IconData icon,
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: const Color(0xFF102240),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFF1E3A5C)),
      ),
      child: SwitchListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
        secondary: Icon(icon, color: const Color(0xFF7BB3DD), size: 22),
        title: Text(title, style: const TextStyle(color: Colors.white, fontSize: 14.5, fontWeight: FontWeight.w600)),
        subtitle: Text(subtitle, style: const TextStyle(color: Color(0xFF88A9C9), fontSize: 11.5)),
        value: value,
        onChanged: onChanged,
        activeColor: const Color(0xFF3DBE8B),
        activeTrackColor: const Color(0x443DBE8B),
        inactiveThumbColor: const Color(0xFF88A9C9),
        inactiveTrackColor: const Color(0xFF1E3A5C),
      ),
    );
  }

  Widget _buildActionTile({
    required IconData icon,
    required String title,
    required String subtitle,
    bool isDestructive = false,
    required VoidCallback onTap,
  }) {
    final color = isDestructive ? const Color(0xFFE05252) : const Color(0xFF7BB3DD);
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: const Color(0xFF102240),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFF1E3A5C)),
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
        leading: Icon(icon, color: color, size: 22),
        title: Text(title, style: TextStyle(color: color, fontSize: 14.5, fontWeight: FontWeight.w600)),
        subtitle: Text(subtitle, style: const TextStyle(color: Color(0xFF88A9C9), fontSize: 11.5)),
        trailing: isDestructive ? null : const Icon(PhosphorIconsRegular.caretRight, color: Color(0xFF8A9BB8)),
        onTap: onTap,
      ),
    );
  }
}