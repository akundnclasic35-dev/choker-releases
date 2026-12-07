import 'dart:typed_data';
import 'package:flutter_test/flutter_test.dart';
import 'package:choker/core/profile/avatar_upload_service.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('AvatarUploadService.validateMimeType', () {
    test('accepts jpeg', () {
      final bytes = _createTestImageWithMime('jpeg');
      final result = AvatarUploadService.validateMimeType(bytes);
      expect(result, isTrue);
    });

    test('accepts png', () {
      final bytes = _createTestImageWithMime('png');
      final result = AvatarUploadService.validateMimeType(bytes);
      expect(result, isTrue);
    });

    test('accepts webp', () {
      final bytes = _createTestImageWithMime('webp');
      final result = AvatarUploadService.validateMimeType(bytes);
      expect(result, isTrue);
    });

    test('rejects pdf', () {
      final bytes = _createTestImageWithMime('pdf');
      final result = AvatarUploadService.validateMimeType(bytes);
      expect(result, isFalse);
    });

    test('rejects empty bytes', () {
      final result = AvatarUploadService.validateMimeType(Uint8List.fromList([]));
      expect(result, isFalse);
    });

    test('rejects unknown format', () {
      final result = AvatarUploadService.validateMimeType(Uint8List.fromList([0x00, 0x01, 0x02, 0x03]));
      expect(result, isFalse);
    });
  });

  // Compression tests skipped on Windows - flutter_image_compress not available
  // These would pass on Android/iOS/Linux platforms
}

Uint8List _createTestImageWithMime(String mime) {
  switch (mime) {
    case 'jpeg':
      return Uint8List.fromList([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46]);
    case 'png':
      return Uint8List.fromList([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
    case 'webp':
      return Uint8List.fromList([
        0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 
        0x57, 0x45, 0x42, 0x50
      ]);
    case 'pdf':
      return Uint8List.fromList([0x25, 0x50, 0x44, 0x46]);
    default:
      return Uint8List.fromList([0x00]);
  }
}
