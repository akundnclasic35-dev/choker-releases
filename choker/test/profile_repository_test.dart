import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:choker/core/profile/profile_repository.dart';

class MockFirebaseFirestore extends Mock implements FirebaseFirestore {}
class MockCollectionReference extends Mock implements CollectionReference<Map<String, dynamic>> {}
class MockDocumentReference extends Mock implements DocumentReference<Map<String, dynamic>> {}
class MockDocumentSnapshot extends Mock implements DocumentSnapshot<Map<String, dynamic>> {}
class MockTransaction extends Mock implements Transaction {}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('FirestoreProfileRepository - Validation Logic', () {
    late MockFirebaseFirestore mockDb;
    late MockCollectionReference mockUsersCollection;
    late MockDocumentReference mockUserDoc;
    late FirestoreProfileRepository repo;

    setUp(() {
      mockDb = MockFirebaseFirestore();
      mockUsersCollection = MockCollectionReference();
      mockUserDoc = MockDocumentReference();
      repo = FirestoreProfileRepository(db: mockDb);

      // Setup default mocks
      when(() => mockDb.collection('users')).thenReturn(mockUsersCollection);
      when(() => mockUsersCollection.doc(any())).thenReturn(mockUserDoc);
      when(() => mockUserDoc.update(any())).thenAnswer((_) async => null);
      when(() => mockDb.runTransaction(any())).thenAnswer((_) async => null);
    });

    test('updateProfileWithValidation throws ProfileException for immutable field createdAt', () async {
      expect(
        () => repo.updateProfileWithValidation('u1', {'createdAt': DateTime.now()}),
        throwsA(isA<ProfileException>()),
      );
    });

    test('updateProfileWithValidation throws ProfileException for immutable field uid', () async {
      expect(
        () => repo.updateProfileWithValidation('u1', {'uid': 'new-uid'}),
        throwsA(isA<ProfileException>()),
      );
    });

    test('updateProfileWithValidation throws ProfileException if username too short', () async {
      expect(
        () => repo.updateProfileWithValidation('u1', {'username': 'ab'}),
        throwsA(isA<ProfileException>()),
      );
    });

    test('updateProfileWithValidation throws ProfileException if username empty', () async {
      expect(
        () => repo.updateProfileWithValidation('u1', {'username': ''}),
        throwsA(isA<ProfileException>()),
      );
    });

    test('updateProfileWithValidation throws ProfileException if username invalid format', () async {
      expect(
        () => repo.updateProfileWithValidation('u1', {'username': 'user@name'}),
        throwsA(isA<ProfileException>()),
      );
    });

    test('updateProfileWithValidation allows mutable fields', () async {
      // Should not throw for valid mutable fields
      await repo.updateProfileWithValidation('u1', {
        'nickname': 'New Nick',
        'bio': 'New bio',
        'gender': 'female',
        'isPrivate': true,
      });
      
      // Verify the update was called
      verify(() => mockUserDoc.update(any())).called(1);
    });
  });
}
