import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/widgets/smart_user_avatar.dart';
import '../profile/user_profile_sheet.dart';
import '../../core/state/session_provider.dart';
import '../../core/state/chat_provider.dart';

/// Winker-style chat list: daftar percakapan DM dari Firestore.
class ChatListScreen extends ConsumerWidget {
  const ChatListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final uid = ref.watch(sessionProvider).uid;
    final chatsAsync = ref.watch(userChatsProvider(uid));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Chat'),
        actions: [
          IconButton(
            icon: const Icon(PhosphorIconsRegular.bell, color: Color(0xFF7BB3DD)),
            onPressed: () => context.push('/notifications'),
          ),
          const SizedBox(width: 8),
          IconButton(
            icon: const Icon(Icons.person_add, color: Color(0xFF7BB3DD)),
            onPressed: () {},
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: chatsAsync.when(
        loading: () => const Center(
          child: CircularProgressIndicator(strokeWidth: 2.4, color: Color(0xFF7BB3DD)),
        ),
        error: (e, _) {
          debugPrint('CHAT_LIST_FAILED $e');
          return Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.cloud_off_outlined, size: 56, color: Color(0xFF4A6B8A)),
                const SizedBox(height: 12),
                const Text(
                  'Chat belum bisa dimuat.',
                  style: TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Periksa koneksi lalu coba lagi.',
                  style: TextStyle(color: Color(0xFF88A9C9), fontSize: 13),
                ),
                const SizedBox(height: 12),
                OutlinedButton(
                  onPressed: () => ref.invalidate(userChatsProvider(uid)),
                  child: const Text('Muat Ulang'),
                ),
              ],
            ),
          );
        },
        data: (chats) {
          if (chats.isEmpty) {
            return Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.chat_bubble_outline, size: 64, color: Color(0xFF4A6B8A)),
                  const SizedBox(height: 12),
                  const Text(
                    'Belum ada percakapan',
                    style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Mulai obrol dengan teman baru!',
                    style: TextStyle(color: Color(0xFF88A9C9), fontSize: 13),
                  ),
                ],
              ),
            );
          }
          return ListView.builder(
            padding: const EdgeInsets.all(12),
            itemCount: chats.length,
            itemBuilder: (_, i) => _convoTile(context, chats[i]),
          );
        },
      ),
    );
  }

  Widget _convoTile(BuildContext context, ChatPreview chat) {
    return InkWell(
      onTap: () => context.push('/chat-room/${chat.chatId}'),
      child: Container(
        margin: const EdgeInsets.only(bottom: 8),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: const Color(0xFF102240),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Row(
          children: [
            GestureDetector(
              onTap: () => showUserProfileSheet(
                context,
                uid: chat.otherUid,
                fallbackName: chat.otherName,
              ),
              child: SmartSeatAvatar(
                name: chat.otherName,
                uid: chat.otherUid,
                radius: 26,
                online: chat.otherOnline,
              ),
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
                          chat.otherName,
                          style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.w600),
                        ),
                      ),
                      Text(chat.lastMessageTime, style: const TextStyle(color: Color(0xFF4A6B8A), fontSize: 11)),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          chat.lastMessage,
                          style: TextStyle(
                            color: chat.unreadCount > 0 ? Colors.white : const Color(0xFFA8C4DE),
                            fontSize: 13,
                            fontWeight: chat.unreadCount > 0 ? FontWeight.w500 : FontWeight.normal,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      if (chat.unreadCount > 0)
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: const Color(0xFF2B6CA8),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            '${chat.unreadCount}',
                            style: const TextStyle(color: Colors.white, fontSize: 10),
                          ),
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
