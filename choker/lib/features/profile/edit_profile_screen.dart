import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/profile/avatar_upload_service.dart' show avatarUploadMessage, ProfileException, avatarUploadServiceProvider;
import '../../core/state/chat_provider.dart';
import '../../core/state/profile_provider.dart';
import '../../core/state/session_provider.dart';
import '../../core/widgets/smart_user_avatar.dart';

class EditProfileScreen extends ConsumerStatefulWidget {
  const EditProfileScreen({super.key});

  @override
  ConsumerState<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends ConsumerState<EditProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _bioCtrl = TextEditingController();
  String? _gender;
  bool _loading = false;
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    final uid = ref.read(sessionProvider).uid;
    if (uid.isEmpty) return;
    try {
      final doc = await FirebaseFirestore.instance.collection('users').doc(uid).get();
      final data = doc.data();
      if (data != null && mounted && !_initialized) {
        _initialized = true;
        setState(() {
          _nameCtrl.text = (data['nickname'] as String?) ?? ref.read(sessionProvider).name;
          _bioCtrl.text = (data['bio'] as String?) ?? '';
          final g = data['gender'] as String?;
          _gender = (g == 'male' || g == 'female' || g == 'other') ? g : null;
        });
      }
    } catch (_) {}
  }

  Future<void> _saveProfile() async {
    if (!_formKey.currentState!.validate()) return;

    final session = ref.read(sessionProvider);
    final uid = session.uid;
    if (uid.isEmpty) return;

    // Disable save for guest users
    if (session.isGuest) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Akun tamu tidak bisa mengedit profil. Silakan daftar.'),
            backgroundColor: Color(0xFFE05252),
          ),
        );
      }
      return;
    }

    setState(() => _loading = true);
    try {
      await ref.read(profileProvider.notifier).updateProfileOptimistic({
        'nickname': _nameCtrl.text.trim(),
        'bio': _bioCtrl.text.trim(),
        'gender': _gender,
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Profil berhasil disimpan'),
            backgroundColor: Color(0xFF3DBE8B),
          ),
        );
        context.go('/profile');
      }
    } on ProfileException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.message),
            backgroundColor: const Color(0xFFE05252),
          ),
        );
      }
    } catch (e) {
      debugPrint('PROFILE_SAVE_FAILED $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Profil belum bisa disimpan. Coba lagi ya.'),
            backgroundColor: Color(0xFFE05252),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _pickAndUploadAvatar() async {
    final uid = ref.read(sessionProvider).uid;
    if (uid.isEmpty) return;
    final service = ref.read(avatarUploadServiceProvider);

    try {
      await service.pickAndUploadAvatar(uid);
      if (mounted) {
        ref.invalidate(userProfileStreamProvider(uid));
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Foto profil diperbarui!'),
            backgroundColor: Color(0xFF3DBE8B),
          ),
        );
        setState(() {});
      }
    } catch (e) {
      debugPrint('AVATAR_UPLOAD_FAILED $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(avatarUploadMessage(e)),
            backgroundColor: const Color(0xFFE05252),
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _bioCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final session = ref.watch(sessionProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF0A1628),
      appBar: AppBar(
        title: const Text('Edit Profil'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.pop(),
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : Form(
              key: _formKey,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  Center(
                    child: Stack(
                      children: [
                        SmartProfileAvatar(
                          uid: session.uid,
                          name: _nameCtrl.text.isNotEmpty ? _nameCtrl.text : session.name,
                          radius: 56,
                          showBadge: false,
                        ),
                        Positioned(
                          bottom: 0,
                          right: 0,
                          child: GestureDetector(
                            onTap: _pickAndUploadAvatar,
                            child: Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: const Color(0xFF3A82CE),
                                shape: BoxShape.circle,
                                border: Border.all(color: Colors.white, width: 2),
                              ),
                              child: const Icon(Icons.camera_alt, color: Colors.white, size: 20),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  // Username (read-only display)
                  if (session.username.isNotEmpty) ...[
                    TextFormField(
                      initialValue: '@${session.username}',
                      enabled: false,
                      decoration: InputDecoration(
                        labelText: 'Username',
                        prefixIcon: const Icon(Icons.alternate_email, color: Color(0xFF8A9BB8)),
                        border: const OutlineInputBorder(),
                        filled: true,
                        fillColor: const Color(0xFF102240),
                      ),
                      style: const TextStyle(color: Color(0xFFB4D6EE)),
                    ),
                    const SizedBox(height: 16),
                  ],
                  TextFormField(
                    controller: _nameCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Nama',
                      prefixIcon: Icon(Icons.person_outline),
                      border: OutlineInputBorder(),
                    ),
                    validator: (v) {
                      final val = v?.trim() ?? '';
                      if (val.isEmpty) return 'Nama wajib diisi';
                      if (val.length < 2) return 'Nama minimal 2 karakter';
                      return null;
                    },
                  ),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _bioCtrl,
                    maxLines: 3,
                    maxLength: 160,
                    decoration: const InputDecoration(
                      labelText: 'Bio',
                      hintText: 'Ceritakan tentang dirimu...',
                      border: OutlineInputBorder(),
                    ),
                    validator: (v) {
                      final val = v?.trim() ?? '';
                      if (val.length > 160) return 'Bio maksimal 160 karakter';
                      return null;
                    },
                  ),
                  const SizedBox(height: 16),
                  DropdownButtonFormField<String>(
                    initialValue: _gender,
                    decoration: const InputDecoration(
                      labelText: 'Gender',
                      border: OutlineInputBorder(),
                      prefixIcon: Icon(Icons.wc_outlined),
                    ),
                    items: const [
                      DropdownMenuItem(value: 'male', child: Text('Laki-laki')),
                      DropdownMenuItem(value: 'female', child: Text('Perempuan')),
                      DropdownMenuItem(value: 'other', child: Text('Lainnya')),
                    ],
                    onChanged: (v) => setState(() => _gender = v),
                    validator: (v) {
                      if (v != null && !['male', 'female', 'other'].contains(v)) {
                        return 'Gender tidak valid';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 24),
                  SizedBox(
                    width: double.infinity,
                    height: 52,
                    child: ElevatedButton.icon(
                      onPressed: _loading ? null : _saveProfile,
                      icon: const Icon(Icons.save),
                      label: const Text('Simpan Perubahan'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF3A82CE),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                    ),
                  ),
                ],
              ),
            ),
    );
  }
}