import 'package:cloud_firestore/cloud_firestore.dart';

import 'avatar_catalog.dart';
import 'user_profile.dart';

/// Thrown when the username was taken by someone else in the meantime.
class UsernameTakenException implements Exception {
  const UsernameTakenException();
}

/// A save/load problem with a message that is safe to show to the user.
class ProfileException implements Exception {
  const ProfileException(this.message);
  final String message;
  @override
  String toString() => 'ProfileException($message)';
}

abstract class ProfileRepository {
  /// Emits `null` when the user has no finished profile yet.
  Stream<UserProfile?> watchProfile(String uid);

  Future<bool> isUsernameAvailable(String username);

  /// Creates the profile atomically: reserves the username, writes the public
  /// profile and the private data together, or writes nothing at all.
  Future<void> createProfile({
    required String uid,
    required String username,
    required String nickname,
    required DateTime birthDate,
    required String avatarId,
    String? gender,
  });

  /// Updates user profile fields with validation.
  /// Validates immutable fields and username uniqueness.
  Future<void> updateProfileWithValidation(String uid, Map<String, dynamic> updates);

  /// Updates user profile fields (legacy method without validation).
  @Deprecated('Use updateProfileWithValidation instead')
  Future<void> updateProfile(String uid, Map<String, dynamic> updates);

  /// Reserves a username for a user (transactional).
  Future<void> reserveUsername(String uid, String newUsername);

  /// Releases a username (cleanup).
  Future<void> releaseUsername(String oldUsername);
}

class FirestoreProfileRepository implements ProfileRepository {
  FirestoreProfileRepository({FirebaseFirestore? db})
      : _db = db ?? FirebaseFirestore.instance;

  final FirebaseFirestore _db;

  @override
  Stream<UserProfile?> watchProfile(String uid) {
    return _db
        .collection('users')
        .doc(uid)
        .snapshots()
        // A "does not exist" answer from the local cache is not trustworthy:
        // wait for the server so returning users never see onboarding again.
        .where((s) => s.exists || !s.metadata.isFromCache)
        .map((s) {
      final data = s.data();
      final username = data?['username'];
      if (data == null || username is! String || username.isEmpty) return null;
      return UserProfile.fromMap(uid, data);
    });
  }

  @override
  Future<bool> isUsernameAvailable(String username) async {
    try {
      final doc = await _db.collection('usernames').doc(username).get();
      return !doc.exists;
    } on FirebaseException catch (e) {
      throw _map(e);
    }
  }

  @override
  Future<void> createProfile({
    required String uid,
    required String username,
    required String nickname,
    required DateTime birthDate,
    required String avatarId,
    String? gender,
  }) async {
    if (!isValidAvatarId(avatarId)) {
      throw const ProfileException('Avatar tidak valid. Pilih ulang avatarmu.');
    }
    try {
      final userRef = _db.collection('users').doc(uid);
      final privateRef = userRef.collection('private').doc('info');
      final nameRef = _db.collection('usernames').doc(username);

      await _db.runTransaction((tx) async {
        final taken = await tx.get(nameRef);
        if (taken.exists) throw const UsernameTakenException();

        tx.set(nameRef, {
          'uid': uid,
          'createdAt': FieldValue.serverTimestamp(),
        });
        tx.set(userRef, {
          'username': username,
          'nickname': nickname,
          'avatarId': avatarId,
          'gender': gender,
          'createdAt': FieldValue.serverTimestamp(),
        });
        tx.set(privateRef, {'birthDate': Timestamp.fromDate(birthDate)});
      });
    } on FirebaseException catch (e) {
      throw _map(e);
    }
  }

  @override
  Future<void> updateProfileWithValidation(String uid, Map<String, dynamic> updates) async {
    // Field immutable: username (butuh reserve/release), createdAt, uid
    // Field mutable: nickname, bio, gender, avatarId, isPrivate, birthDate
    const immutableFields = {'username', 'createdAt', 'uid'};

    // 1. Reject immutable fields (except username which has special handling)
    for (final k in updates.keys) {
      if (immutableFields.contains(k) && k != 'username') {
        throw ProfileException('Field $k tidak bisa diubah');
      }
    }

    // 2. Username special handling
    if (updates.containsKey('username')) {
      final newUsername = updates['username'] as String;
      if (newUsername.isEmpty || newUsername.length < 3) {
        throw ProfileException('Username minimal 3 karakter');
      }
      // Validate username format (alphanumeric + underscore)
      if (!RegExp(r'^[a-zA-Z0-9_]+$').hasMatch(newUsername)) {
        throw ProfileException('Username hanya boleh huruf, angka, dan underscore');
      }

      await _db.runTransaction((tx) async {
        final nameRef = _db.collection('usernames').doc(newUsername);
        final taken = await tx.get(nameRef);
        if (taken.exists && taken.data()?['uid'] != uid) {
          throw UsernameTakenException();
        }

        // Release old username
        final oldDoc = await tx.get(_db.collection('users').doc(uid));
        final oldUsername = oldDoc.data()?['username'] as String?;
        if (oldUsername != null && oldUsername != newUsername) {
          tx.delete(_db.collection('usernames').doc(oldUsername));
        }

        // Reserve new username
        tx.set(nameRef, {'uid': uid, 'createdAt': FieldValue.serverTimestamp()});

        // Update user profile
        tx.update(_db.collection('users').doc(uid), {
          ...updates,
          'updatedAt': FieldValue.serverTimestamp(),
        });
      });
    } else {
      await _db.collection('users').doc(uid).update({
        ...updates,
        'updatedAt': FieldValue.serverTimestamp(),
      });
    }
  }

  @override
  Future<void> reserveUsername(String uid, String newUsername) async {
    if (newUsername.isEmpty || newUsername.length < 3) {
      throw ProfileException('Username minimal 3 karakter');
    }
    await _db.runTransaction((tx) async {
      final nameRef = _db.collection('usernames').doc(newUsername);
      final taken = await tx.get(nameRef);
      if (taken.exists && taken.data()?['uid'] != uid) {
        throw UsernameTakenException();
      }
      tx.set(nameRef, {'uid': uid, 'createdAt': FieldValue.serverTimestamp()});
    });
  }

  @override
  Future<void> releaseUsername(String oldUsername) async {
    await _db.collection('usernames').doc(oldUsername).delete();
  }

  @override
  Future<void> updateProfile(String uid, Map<String, dynamic> updates) async {
    // Legacy method - use updateProfileWithValidation instead
    return updateProfileWithValidation(uid, updates);
  }

  ProfileException _map(FirebaseException e) {
    switch (e.code) {
      case 'unavailable':
      case 'network-request-failed':
      case 'retry-limit-exceeded':
        return const ProfileException('Tidak ada koneksi internet. Coba lagi ya.');
      case 'permission-denied':
        return const ProfileException('Akses ditolak. Coba keluar lalu masuk lagi.');
      case 'quota-exceeded':
        return const ProfileException('Server sedang penuh. Coba lagi nanti.');
      default:
        return const ProfileException('Gagal menyimpan profil. Coba lagi ya.');
    }
  }
}
