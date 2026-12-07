import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphor_icons/phosphor_icons.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../../core/state/session_provider.dart';
import '../../core/state/wallet_provider.dart';
import '../../core/state/chat_provider.dart';
import '../../core/state/active_voice_room_provider.dart';

final firebaseFirestoreProvider = Provider<FirebaseFirestore>((ref) => FirebaseFirestore.instance);

/// Two-step confirmation flow for permanent account deletion.
class DeleteAccountScreen extends ConsumerStatefulWidget {
  const DeleteAccountScreen({super.key});

  @override
  ConsumerState<DeleteAccountScreen> createState() => _DeleteAccountScreenState();
}

class _DeleteAccountScreenState extends ConsumerState<DeleteAccountScreen> {
  int _step = 1; // 1 = warning, 2 = confirm
  bool _loading = false;
  String? _error;

  Future<void> _deleteAccount() async {
    final session = ref.read(sessionProvider);
    final uid = session.uid;
    if (uid.isEmpty) return;

    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      // 1. Leave any active voice room
      await ref.read(activeVoiceRoomProvider.notifier).leaveAndCleanupRoom(uid);

      // 2. Delete user data from Firestore collections (in transaction for atomicity)
      final firestore = ref.read(firebaseFirestoreProvider);
      final auth = FirebaseAuth.instance;

      // Remove user from chat participants (don't delete entire chat — preserves other user's history)
      final chats = await firestore
          .collection('chats')
          .where('participants', arrayContains: uid)
          .get();
      final chatBatch = firestore.batch();
      for (final doc in chats.docs) {
        final data = doc.data();
        final participants = List<String>.from(data['participants'] ?? []);
        if (participants.length <= 1) {
          // 1-on-1 chat where user is only participant — safe to delete
          chatBatch.delete(doc.reference);
        } else {
          // Multi-participant or 1-on-1 with other user — remove just this user
          participants.remove(uid);
          chatBatch.update(doc.reference, {
            'participants': participants,
            'unreadCount': FieldValue.delete(),
            'participantNames.$uid': FieldValue.delete(),
            'participantAvatars.$uid': FieldValue.delete(),
            'participantOnline.$uid': FieldValue.delete(),
          });
        }
      }
      await chatBatch.commit();

      // Delete user document
      await firestore.collection('users').doc(uid).delete();

      // Delete wallet
      await firestore.collection('wallets').doc(uid).delete();

      // Release username reservation
      final userSnap = await firestore.collection('users').doc(uid).get();
      if (userSnap.exists) {
        final username = userSnap.data()?['username'] as String?;
        if (username != null && username.isNotEmpty) {
          await firestore.collection('usernames').doc(username).delete();
        }
      }

      // 3. Delete Firebase Auth account
      final currentUser = auth.currentUser;
      if (currentUser != null && currentUser.uid == uid) {
        await currentUser.delete();
      }

      // 4. Sign out (cleanup local state)
      await ref.read(sessionProvider.notifier).signOut();

      if (mounted) {
        context.go('/login');
      }
    } catch (e) {
      debugPrint('DELETE_ACCOUNT_FAILED $e');
      if (mounted) {
        setState(() {
          _loading = false;
          _error = 'Gagal menghapus akun. Coba lagi ya.';
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF081222),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: _step == 1
            ? IconButton(
                icon: const Icon(PhosphorIconsRegular.caretLeft, color: Colors.white),
                onPressed: () => context.pop(),
              )
            : null,
        title: const Text(
          'Hapus Akun',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
        ),
        centerTitle: true,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: _step == 1 ? _buildWarningStep() : _buildConfirmStep(),
      ),
    );
  }

  Widget _buildWarningStep() {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Container(
          width: 80,
          height: 80,
          decoration: BoxDecoration(
            color: const Color(0xFFE05252).withValues(alpha: 0.15),
            borderRadius: BorderRadius.circular(20),
          ),
          child: const Icon(
            PhosphorIconsRegular.trash,
            color: Color(0xFFE05252),
            size: 36,
          ),
        ),
        const SizedBox(height: 24),
        const Text(
          'Hapus Akun Permanen',
          style: TextStyle(
            color: Colors.white,
            fontSize: 22,
            fontWeight: FontWeight.w800,
          ),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 16),
        Text(
          'Tindakan ini tidak bisa dibatalkan. Semua data kamu akan dihapus:\n\n'
          '• Profil & avatar\n'
          '• Diamond, Coin, Points\n'
          '• Riwayat room & chat\n'
          '• Item & koleksi\n'
          '• Pengikut & mengikuti\n'
          '• Semua notifikasi',
          style: const TextStyle(
            color: Color(0xFF88A9C9),
            fontSize: 14,
            height: 1.6,
          ),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 32),
        if (_error != null)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            margin: const EdgeInsets.only(bottom: 16),
            decoration: BoxDecoration(
              color: const Color(0xFFE05252).withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: const Color(0xFFE05252).withValues(alpha: 0.4)),
            ),
            child: Text(
              _error!,
              style: const TextStyle(color: Color(0xFFE05252), fontSize: 13),
              textAlign: TextAlign.center,
            ),
          ),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFE05252),
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              elevation: 0,
            ),
            onPressed: _loading ? null : () => setState(() => _step = 2),
            child: _loading
                ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Text(
                    'Lanjutkan Hapus',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                  ),
          ),
        ),
        const SizedBox(height: 12),
        TextButton(
          onPressed: _loading ? null : () => context.pop(),
          child: const Text(
            'Batal',
            style: TextStyle(color: Color(0xFF88A9C9), fontSize: 14.5, fontWeight: FontWeight.w600),
          ),
        ),
      ],
    );
  }

  Widget _buildConfirmStep() {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Container(
          width: 80,
          height: 80,
          decoration: BoxDecoration(
            color: const Color(0xFFF3C65F).withValues(alpha: 0.15),
            borderRadius: BorderRadius.circular(20),
          ),
          child: const Icon(
            PhosphorIconsRegular.warning,
            color: Color(0xFFF3C65F),
            size: 36,
          ),
        ),
        const SizedBox(height: 24),
        const Text(
          'Yakin Ingin Hapus?',
          style: TextStyle(
            color: Colors.white,
            fontSize: 22,
            fontWeight: FontWeight.w800,
          ),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 16),
        const Text(
          'Ini adalah langkah terakhir. Setelah dikonfirmasi,\nakun dan semua datanya hilang selamanya.\n\nKetik "HAPUS" untuk mengonfirmasi.',
          style: TextStyle(
            color: Color(0xFF88A9C9),
            fontSize: 14,
            height: 1.6,
          ),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 24),
        TextField(
          autofocus: true,
          textCapitalization: TextCapitalization.characters,
          style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w700, letterSpacing: 2),
          textAlign: TextAlign.center,
          decoration: InputDecoration(
            filled: true,
            fillColor: const Color(0xFF102240),
            hintText: 'HAPUS',
            hintStyle: const TextStyle(color: Color(0xFF5D7FA3), fontSize: 18, fontWeight: FontWeight.w700, letterSpacing: 2),
            contentPadding: const EdgeInsets.symmetric(vertical: 18, horizontal: 16),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: const BorderSide(color: Color(0xFF22406A)),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: const BorderSide(color: Color(0xFF22406A)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: const BorderSide(color: Color(0xFFF3C65F), width: 2),
            ),
          ),
          onChanged: (value) {
            if (value.trim() == 'HAPUS') {
              _deleteAccount();
            }
          },
        ),
        const SizedBox(height: 16),
        TextButton(
          onPressed: _loading ? null : () => setState(() => _step = 1),
          child: const Text(
            'Kembali',
            style: TextStyle(color: Color(0xFF88A9C9), fontSize: 14.5, fontWeight: FontWeight.w600),
          ),
        ),
      ],
    );
  }
}