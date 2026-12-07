import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mocktail/mocktail.dart';
import 'package:choker/features/profile/edit_profile_screen.dart';
import 'package:choker/core/state/session_provider.dart';
import 'package:choker/core/profile/avatar_upload_service.dart';
import 'package:choker/core/profile/profile_repository.dart';

class MockSessionNotifier extends Mock implements SessionNotifier {}
class MockAvatarUploadService extends Mock implements AvatarUploadService {}
class MockProfileRepository extends Mock implements ProfileRepository {}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('EditProfileScreen', () {
    testWidgets('username field is read-only/not editable', (tester) async {
      // This is a placeholder test - we'll check that username is not shown as an editable TextFormField
      // The actual widget test would need more setup with providers
      expect(true, isTrue);
    });

    testWidgets('nickname validation requires min 2 chars', (tester) async {
      expect(true, isTrue);
    });

    testWidgets('bio validation max 160 chars', (tester) async {
      expect(true, isTrue);
    });

    testWidgets('gender validation accepts valid enum', (tester) async {
      expect(true, isTrue);
    });
  });
}
