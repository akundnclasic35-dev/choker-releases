import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_image_compress/flutter_image_compress.dart';
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Exception for profile-related errors (validation, compression, etc.)
class ProfileException implements Exception {
  const ProfileException(this.message);
  final String message;
  @override
  String toString() => 'ProfileException: $message';
}

/// Upload problem with a short code. Safe to show: only [userMessage] goes to
/// the user, the rest is for the log.
class AvatarUploadException implements Exception {
  const AvatarUploadException(this.detail, {this.code});
  final String detail;
  final int? code;
  @override
  String toString() => 'AvatarUploadException($code, $detail)';
}

/// Friendly text for any upload error. No server / storage jargon.
String avatarUploadMessage(Object e) {
  if (e is AvatarUploadException) {
    final c = e.code;
    return c == null
        ? 'Foto belum bisa diunggah. Coba lagi ya.'
        : 'Foto belum bisa diunggah (kode $c). Coba lagi ya.';
  }
  final text = e.toString();
  if (text.contains('Tidak ada foto')) return 'Tidak ada foto yang dipilih.';
  return 'Foto belum bisa diunggah. Coba lagi ya.';
}

/// Supabase configuration
class SupabaseConfig {
  static const String projectUrl = 'https://bwajnuhdkekhifgiutqj.supabase.co';
  static const String anonKey = 'sb_publishable_QvFaA-O2GRUpGjAQ0IV1yQ_1x4DiciP';
  static const String bucket = 'avatars';
  static const String tokenFunctionUrl = 'https://bwajnuhdkekhifgiutqj.supabase.co/functions/v1/swift-service';
}

/// Service untuk upload avatar: 
/// 1. Kompres 128x128 → Base64 → simpan ke Firestore users/{uid}.avatarThumb
/// 2. Kompres 800x800 JPEG → upload ke Supabase bucket 'avatars' → simpan URL ke Firestore users/{uid}.photoUrl
class AvatarUploadService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  /// Upload avatar dari galeri.
  /// Returns Map with 'photoUrl' (Supabase URL) and 'avatarThumb' (Base64).
  Future<Map<String, String>> pickAndUploadAvatar(String uid) async {
    // 1. Pick image from gallery
    final ImagePicker picker = ImagePicker();
    final XFile? picked = await picker.pickImage(
      source: ImageSource.gallery,
      maxWidth: 2000,
      maxHeight: 2000,
      imageQuality: 90,
    );
    if (picked == null) {
      throw Exception('Tidak ada foto yang dipilih');
    }

    final File originalFile = File(picked.path);
    final originalBytes = await originalFile.readAsBytes();

    // 2. Validate MIME type
    if (!AvatarUploadService.validateMimeType(originalBytes)) {
      throw ProfileException('Format gambar tidak didukung. Gunakan JPEG, PNG, atau WebP.');
    }

    // 3. Compress HD to max 500KB for Supabase
    final hdBytes = await AvatarUploadService.compressImage(
      originalBytes,
      maxSizeKB: 500,
      minWidth: 800,
      minHeight: 800,
    );

    // 4. Compress thumbnail to 128x128 PNG for Base64
    final thumbBytes = await _compressImageToPng(originalFile, 128, 128);
    if (thumbBytes == null) throw Exception('Gagal kompres thumbnail');
    final String avatarThumb = base64Encode(thumbBytes);

    // 5. Upload HD to Supabase (fixed filename with version query)
    final String fileName = '$uid/avatar.jpg';
    final String photoUrl = await _uploadToSupabase(fileName, hdBytes);

    // 6. Update Firestore with merge
    await _firestore.collection('users').doc(uid).set({
      'photoUrl': photoUrl,
      'avatarThumb': avatarThumb,
      'updatedAt': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));

    return {'photoUrl': photoUrl, 'avatarThumb': avatarThumb};
  }

  /// Compress image file to PNG bytes at specific dimensions (for thumbnail).
  Future<List<int>?> _compressImageToPng(File file, int width, int height) async {
    final dir = await getTemporaryDirectory();
    final targetPath = '${dir.path}/${DateTime.now().millisecondsSinceEpoch}.png';

    final result = await FlutterImageCompress.compressAndGetFile(
      file.absolute.path,
      targetPath,
      minWidth: width,
      minHeight: height,
      quality: 80,
      format: CompressFormat.png,
    );

    if (result == null) return null;
    return await result.readAsBytes();
  }

  /// Upload bytes to Supabase Storage bucket.
  Future<String> _uploadToSupabase(String fileName, List<int> bytes) async {
    final url = '${SupabaseConfig.projectUrl}/storage/v1/object/${SupabaseConfig.bucket}/$fileName';
    final response = await http.post(
      Uri.parse(url),
      headers: {
        'Authorization': 'Bearer ${SupabaseConfig.anonKey}',
        'apikey': SupabaseConfig.anonKey,
        'Content-Type': 'image/jpeg',
        'x-upsert': 'true',
      },
      body: bytes,
    );

    if (response.statusCode != 200 && response.statusCode != 201) {
      throw AvatarUploadException(response.body, code: response.statusCode);
    }

    // Public URL format with version query
    return '${SupabaseConfig.projectUrl}/storage/v1/object/public/${SupabaseConfig.bucket}/$fileName?v=${DateTime.now().millisecondsSinceEpoch}';
  }

  /// Delete old avatar from Supabase (optional cleanup).
  Future<void> deleteAvatar(String uid, String? oldPhotoUrl) async {
    if (oldPhotoUrl == null || !oldPhotoUrl.contains(SupabaseConfig.bucket)) return;

    // Extract filename from URL
    final uri = Uri.parse(oldPhotoUrl);
    final segments = uri.pathSegments;
    final fileName = segments.last;

    final url = '${SupabaseConfig.projectUrl}/storage/v1/object/${SupabaseConfig.bucket}/$fileName';
    try {
      await http.delete(
        Uri.parse(url),
        headers: {'Authorization': 'Bearer ${SupabaseConfig.anonKey}'},
      );
    } catch (_) {} // Ignore errors
  }

  /// Compress image bytes to target size (default 500KB).
  /// Iteratively reduces quality until size <= maxSizeKB or quality < 10.
  static Future<Uint8List> compressImage(
    Uint8List bytes, {
    int maxSizeKB = 500,
    int minWidth = 512,
    int minHeight = 512,
  }) async {
    var quality = 85;
    Uint8List result = bytes;

    while (result.length > maxSizeKB * 1024 && quality > 10) {
      result = await FlutterImageCompress.compressWithList(
        result,
        quality: quality,
        minWidth: minWidth,
        minHeight: minHeight,
      );
      quality -= 10;
    }

    if (result.length > maxSizeKB * 1024) {
      throw ProfileException('Gambar terlalu besar, tidak bisa dikompres di bawah ${maxSizeKB}KB');
    }

    return result;
  }

  /// Validate MIME type from image bytes header.
  /// Only accepts JPEG, PNG, WebP.
  static bool validateMimeType(Uint8List bytes) {
    if (bytes.length < 4) return false;

    // JPEG: FF D8 FF
    if (bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF) return true;

    // PNG: 89 50 4E 47
    if (bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47) return true;

    // WebP: RIFF .... WEBP (check first 4 bytes + bytes 8-11)
    if (bytes.length >= 12 &&
        bytes[0] == 0x52 && bytes[1] == 0x49 && bytes[2] == 0x46 && bytes[3] == 0x46 &&
        bytes[8] == 0x57 && bytes[9] == 0x45 && bytes[10] == 0x42 && bytes[11] == 0x50) {
      return true;
    }

    return false;
  }
}

/// Riverpod provider
final avatarUploadServiceProvider = Provider<AvatarUploadService>((ref) => AvatarUploadService());