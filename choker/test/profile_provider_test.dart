import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:choker/core/profile/profile_repository.dart';
import 'package:choker/core/profile/user_profile.dart';
import 'package:choker/core/state/profile_provider.dart';
import 'package:choker/core/state/session_provider.dart';

class MockProfileRepository extends Mock implements ProfileRepository {}
class MockUserProfile extends Mock implements UserProfile {}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('ProfileNotifier.updateProfileOptimistic', () {
    late MockProfileRepository mockRepo;
    late ProfileNotifier notifier;
    late UserProfile testProfile;

    setUp(() {
      mockRepo = MockProfileRepository();
      testProfile = UserProfile(
        uid: 'test-uid',
        username: 'testuser',
        nickname: 'Test User',
        avatarId: 'avatar1',
        bio: 'old bio',
        gender: 'male',
        isPrivate: false,
      );
      
      // Mock watchProfile to return a stream with the test profile
      when(() => mockRepo.watchProfile(any())).thenAnswer((_) => Stream.value(testProfile));
      
      notifier = ProfileNotifier(mockRepo, 'test-uid');
      // Wait for initial subscription to complete
      notifier.state = ProfileState(status: ProfileStatus.ready, profile: testProfile);
    });

    test('rolls back on network error and rethrows', () async {
      // Mock repo to throw on update
      when(() => mockRepo.updateProfileWithValidation(any(), any()))
          .thenThrow(const ProfileException('network'));

      // Should throw the exception
      await expectLater(
        () => notifier.updateProfileOptimistic({'bio': 'new bio'}),
        throwsA(isA<ProfileException>()),
      );

      // Should have rolled back to old bio
      expect(notifier.state.profile?.bio, equals('old bio'));
    });

    test('updates local state optimistically then syncs', () async {
      when(() => mockRepo.updateProfileWithValidation(any(), any()))
          .thenAnswer((_) async => null);

      await notifier.updateProfileOptimistic({'bio': 'new bio'});

      // Local state should be updated
      expect(notifier.state.profile?.bio, equals('new bio'));
      
      // Repo should have been called
      verify(() => mockRepo.updateProfileWithValidation('test-uid', {'bio': 'new bio'}))
          .called(1);
    });

    test('does nothing if profile is null', () async {
      notifier.state = const ProfileState(status: ProfileStatus.ready);
      
      await notifier.updateProfileOptimistic({'bio': 'new bio'});
      
      // Should not throw and not call repo
      verifyNever(() => mockRepo.updateProfileWithValidation(any(), any()));
    });
  });
}
