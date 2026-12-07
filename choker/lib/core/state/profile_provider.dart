import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../profile/profile_repository.dart';
import '../profile/user_profile.dart';
import 'session_provider.dart';

enum ProfileStatus {
  /// Signed out, nothing to load.
  idle,
  loading,

  /// Signed in but no finished profile yet -> onboarding.
  missing,
  ready,
  error,
}

class ProfileState {
  const ProfileState({this.status = ProfileStatus.idle, this.profile});
  final ProfileStatus status;
  final UserProfile? profile;
}

class ProfileNotifier extends StateNotifier<ProfileState> {
  ProfileNotifier(
    this._repo,
    this._uid, {
    this.onProfile,
  }) : super(const ProfileState()) {
    if (_uid.isNotEmpty) _subscribe();
  }

  final ProfileRepository _repo;
  final String _uid;
  final void Function(UserProfile? profile)? onProfile;

  StreamSubscription<UserProfile?>? _sub;
  Timer? _timer;

  void _subscribe() {
    _sub?.cancel();
    state = const ProfileState(status: ProfileStatus.loading);

    _sub = _repo.watchProfile(_uid).listen(
      (profile) {
        state = profile == null
            ? const ProfileState(status: ProfileStatus.missing)
            : ProfileState(status: ProfileStatus.ready, profile: profile);
        onProfile?.call(profile);
      },
      onError: (Object _) {
        state = const ProfileState(status: ProfileStatus.error);
      },
    );
  }

  void retry() {
    if (_uid.isNotEmpty) _subscribe();
  }

  Future<void> updateProfile(Map<String, dynamic> updates) async {
    try {
      await _repo.updateProfile(_uid, updates);
    } catch (e) {
      debugPrint('UPDATE_PROFILE_FAILED $e');
    }
  }

  /// Updates profile optimistically: applies changes locally first, then syncs to server.
  /// If server sync fails, rolls back to the previous state and rethrows the error.
  Future<void> updateProfileOptimistic(Map<String, dynamic> updates) async {
    final currentProfile = state.profile;
    if (currentProfile == null) return;

    // Optimistic local update
    final optimistic = currentProfile.copyWithUpdates(updates);
    state = ProfileState(status: ProfileStatus.ready, profile: optimistic);

    try {
      await _repo.updateProfileWithValidation(_uid, updates);
    } catch (e) {
      // Rollback to previous state
      state = ProfileState(status: ProfileStatus.ready, profile: currentProfile);
      rethrow; // Let UI handle the error
    }
  }

  @override
  void dispose() {
    _sub?.cancel();
    _timer?.cancel();
    super.dispose();
  }
}

final profileRepositoryProvider = Provider<ProfileRepository>((ref) {
  return FirestoreProfileRepository();
});

/// Rebuilt automatically whenever the signed-in user changes.
final profileProvider =
    StateNotifierProvider<ProfileNotifier, ProfileState>((ref) {
  final uid = ref.watch(sessionProvider.select((s) => s.loggedIn ? s.uid : ''));
  return ProfileNotifier(
    ref.watch(profileRepositoryProvider),
    uid,
    onProfile: (p) => ref.read(sessionProvider.notifier).applyProfile(p),
  );
});
