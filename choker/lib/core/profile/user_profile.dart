import 'package:cloud_firestore/cloud_firestore.dart';
/// Public profile, stored at `users/{uid}`. Other users can read it.
/// Private data (birth date) lives elsewhere, see `profile_repository.dart`.
class UserProfile {
  const UserProfile({
    required this.uid,
    required this.username,
    required this.nickname,
    required this.avatarId,
    this.bio,
    this.gender,
    this.isPrivate = false,
  });

  final String uid;
  final String username;
  final String nickname;
  final String avatarId;
  final String? bio;
  final String? gender;
  final bool isPrivate;

  factory UserProfile.fromMap(String uid, Map<String, dynamic> map) {
    return UserProfile(
      uid: uid,
      username: (map['username'] as String?) ?? '',
      nickname: (map['nickname'] as String?) ?? '',
      avatarId: (map['avatarId'] as String?) ?? '',
      bio: (map['bio'] as String?) ?? '',
      gender: map['gender'] as String?,
      isPrivate: (map['isPrivate'] as bool?) ?? false,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'uid': uid,
      'username': username,
      'nickname': nickname,
      'avatarId': avatarId,
      'bio': bio,
      'gender': gender,
      'isPrivate': isPrivate,
      'updatedAt': FieldValue.serverTimestamp(),
    };
  }
}
