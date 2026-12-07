import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphor_icons/phosphor_icons.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

import '../../core/state/session_provider.dart';
import '../../core/state/profile_provider.dart';

/// Notifications screen showing follow, gift, mention, and system alerts.
class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final session = ref.watch(sessionProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF081222),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(PhosphorIconsRegular.caretLeft, color: Colors.white),
          onPressed: () => context.pop(),
        ),
        title: const Text(
          'Notifikasi',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
        ),
        centerTitle: true,
      ),
      body: _buildNotificationsList(session.uid),
    );
  }

  Widget _buildNotificationsList(String? uid) {
    if (uid == null || uid.isEmpty) {
      return _emptyState('Silakan login untuk melihat notifikasi');
    }

    final notificationsAsync = ref.watch(userNotificationsProvider(uid));
    return notificationsAsync.when(
      loading: () => const Center(
        child: CircularProgressIndicator(color: Color(0xFF7BB3DD)),
      ),
      error: (e, _) => _emptyState('Gagal memuat notifikasi: $e'),
      data: (notifications) {
        if (notifications.isEmpty) {
          return _emptyState('Belum ada notifikasi');
        }
        return ListView.separated(
          padding: const EdgeInsets.all(16),
          itemCount: notifications.length,
          separatorBuilder: (_, __) => const Divider(height: 1, color: Color(0xFF1E3A5C)),
          itemBuilder: (context, index) {
            final n = notifications[index];
            return _NotificationTile(notification: n);
          },
        );
      },
    );
  }

  Widget _emptyState(String message) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(PhosphorIconsRegular.bell, color: Color(0xFF4A6B8A), size: 48),
          const SizedBox(height: 16),
          Text(
            message,
            style: const TextStyle(color: Color(0xFF6B8FB3), fontSize: 14),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}

class _NotificationTile extends StatelessWidget {
  final NotificationData notification;

  const _NotificationTile({required this.notification});

  @override
  Widget build(BuildContext context) {
    final iconData = _iconForType(notification.type);
    final iconColor = _colorForType(notification.type);

    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: iconColor.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(iconData, color: iconColor, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        notification.title,
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 14,
                          fontWeight: notification.isRead ? FontWeight.w500 : FontWeight.w700,
                        ),
                      ),
                    ),
                    if (!notification.isRead)
                      Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          color: Color(0xFF3DBE8B),
                          shape: BoxShape.circle,
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 2),
                Text(
                  notification.body,
                  style: const TextStyle(color: Color(0xFF88A9C9), fontSize: 12.5),
                ),
                const SizedBox(height: 4),
                Text(
                  _formatTime(notification.createdAt),
                  style: const TextStyle(color: Color(0xFF5D7FA3), fontSize: 10.5),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  IconData _iconForType(String type) {
    switch (type) {
      case 'follow':
        return PhosphorIconsRegular.userPlus;
      case 'gift':
        return PhosphorIconsRegular.gift;
      case 'mention':
        return PhosphorIconsRegular.at;
      case 'invite':
        return PhosphorIconsRegular.chatCircle;
      case 'system':
      default:
        return PhosphorIconsRegular.bell;
    }
  }

  Color _colorForType(String type) {
    switch (type) {
      case 'follow':
        return const Color(0xFF3DBE8B);
      case 'gift':
        return const Color(0xFFE0A93B);
      case 'mention':
        return const Color(0xFF7BB3DD);
      case 'invite':
        return const Color(0xFFB06FE0);
      case 'system':
      default:
        return const Color(0xFF4A8FC4);
    }
  }

  String _formatTime(Timestamp? ts) {
    if (ts == null) return '';
    final diff = DateTime.now().difference(ts.toDate());
    if (diff.inMinutes < 1) return 'Baru saja';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m lalu';
    if (diff.inHours < 24) return '${diff.inHours}j lalu';
    return '${diff.inDays}h lalu';
  }
}

class NotificationData {
  final String id;
  final String type;
  final String title;
  final String body;
  final Timestamp? createdAt;
  final bool isRead;
  final Map<String, dynamic>? data;

  const NotificationData({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    this.createdAt,
    required this.isRead,
    this.data,
  });

  factory NotificationData.fromDoc(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>?;
    return NotificationData(
      id: doc.id,
      type: data?['type'] as String? ?? 'system',
      title: data?['title'] as String? ?? '',
      body: data?['body'] as String? ?? '',
      createdAt: data?['createdAt'] as Timestamp?,
      isRead: data?['isRead'] as bool? ?? false,
      data: data?['data'] as Map<String, dynamic>?,
    );
  }
}

/// Provider for user notifications stream
final userNotificationsProvider = StreamProvider.family<List<NotificationData>, String>((ref, uid) {
  if (uid.isEmpty) return const Stream.empty();
  final db = FirebaseFirestore.instance;
  return db
      .collection('notifications')
      .where('userId', isEqualTo: uid)
      .orderBy('createdAt', descending: true)
      .limit(50)
      .snapshots()
      .map((snap) => snap.docs.map(NotificationData.fromDoc).toList());
});

class _NotificationTile extends StatelessWidget {
  final _MockNotification notification;

  const _NotificationTile({required this.notification});

  @override
  Widget build(BuildContext context) {
    final iconData = _iconForType(notification.type);
    final iconColor = _colorForType(notification.type);

    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: iconColor.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(iconData, color: iconColor, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        notification.title,
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 14,
                          fontWeight: notification.isRead ? FontWeight.w500 : FontWeight.w700,
                        ),
                      ),
                    ),
                    if (!notification.isRead)
                      Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          color: Color(0xFF3DBE8B),
                          shape: BoxShape.circle,
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 2),
                Text(
                  notification.body,
                  style: const TextStyle(color: Color(0xFF88A9C9), fontSize: 12.5),
                ),
                const SizedBox(height: 4),
                Text(
                  _formatTime(notification.time),
                  style: const TextStyle(color: Color(0xFF5D7FA3), fontSize: 10.5),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  IconData _iconForType(String type) {
    switch (type) {
      case 'follow':
        return PhosphorIconsRegular.userPlus;
      case 'gift':
        return PhosphorIconsRegular.gift;
      case 'mention':
        return PhosphorIconsRegular.at;
      case 'invite':
        return PhosphorIconsRegular.chatCircle;
      case 'system':
      default:
        return PhosphorIconsRegular.bell;
    }
  }

  Color _colorForType(String type) {
    switch (type) {
      case 'follow':
        return const Color(0xFF3DBE8B);
      case 'gift':
        return const Color(0xFFE0A93B);
      case 'mention':
        return const Color(0xFF7BB3DD);
      case 'invite':
        return const Color(0xFFB06FE0);
      case 'system':
      default:
        return const Color(0xFF4A8FC4);
    }
  }

  String _formatTime(DateTime time) {
    final diff = DateTime.now().difference(time);
    if (diff.inMinutes < 1) return 'Baru saja';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m lalu';
    if (diff.inHours < 24) return '${diff.inHours}j lalu';
    return '${diff.inDays}h lalu';
  }
}