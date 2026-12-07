import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/login_screen.dart';
import '../../features/auth/splash_screen.dart';
import '../../features/onboarding/onboarding_screen.dart';
import '../state/app_gate_provider.dart';
import '../../features/home/room_list_screen.dart';
import '../../features/chat/chat_list_screen.dart';
import '../../features/chat/chat_room_screen.dart';
import '../../features/profile/profile_screen.dart';
import '../../features/profile/edit_profile_screen.dart';
import '../../features/voice_room/voice_room_screen.dart';
import '../../features/moment/moment_screen.dart';
import '../../features/notifications/notifications_screen.dart';
import '../../features/settings/settings_screen.dart';
import '../../features/settings/delete_account_flow.dart';
import '../../core/widgets/app_shell.dart';

/// GoRouter provider for Riverpod
final routerProvider = Provider<GoRouter>((ref) {
  // Re-runs `redirect` whenever the gate changes: session restored, signed
  // in/out, profile loaded or created.
  final gate = ValueNotifier<AppGate>(ref.read(appGateProvider));
  ref.listen<AppGate>(appGateProvider, (_, next) => gate.value = next);
  ref.onDispose(gate.dispose);

  return GoRouter(
    initialLocation: '/splash',
    refreshListenable: gate,
    redirect: (context, state) {
      final loc = state.matchedLocation;
      switch (ref.read(appGateProvider)) {
        case AppGate.loading:
        case AppGate.profileError:
          return loc == '/splash' ? null : '/splash';
        case AppGate.signedOut:
          return loc == '/login' ? null : '/login';
        case AppGate.needsProfile:
          return loc == '/onboarding' ? null : '/onboarding';
        case AppGate.ready:
          const entry = {'/login', '/splash', '/onboarding'};
          return entry.contains(loc) ? '/' : null;
      }
    },
    routes: [
      GoRoute(
        path: '/splash',
        name: 'splash',
        builder: (context, state) => const SplashScreen(),
      ),
      GoRoute(
        path: '/onboarding',
        name: 'onboarding',
        builder: (context, state) => const OnboardingScreen(),
      ),
      GoRoute(
        path: '/login',
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      // Shell route untuk 5 tab utama dengan AppShell
      ShellRoute(
        builder: (context, state, child) => AppShell(child: child),
        routes: [
          GoRoute(
            path: '/',
            name: 'home',
            builder: (context, state) => const RoomListScreen(),
          ),
          GoRoute(
            path: '/moment',
            name: 'moment',
            builder: (context, state) => const MomentScreen(),
          ),
          GoRoute(
            path: '/chat',
            name: 'chat',
            builder: (context, state) => const ChatListScreen(),
          ),
          GoRoute(
            path: '/profile',
            name: 'profile',
            builder: (context, state) => const ProfileScreen(),
          ),
        ],
      ),
      // Tambahan: route untuk edit profile
      GoRoute(
        path: '/edit-profile',
        name: 'edit-profile',
        builder: (context, state) => const EditProfileScreen(),
      ),
      // Notifications
      GoRoute(
        path: '/notifications',
        name: 'notifications',
        builder: (context, state) => const NotificationsScreen(),
      ),
      // Settings & Delete Account
      GoRoute(
        path: '/settings',
        name: 'settings',
        builder: (context, state) => const SettingsScreen(),
      ),
      GoRoute(
        path: '/delete-account',
        name: 'delete-account',
        builder: (context, state) => const DeleteAccountScreen(),
      ),
      // Voice room di luar shell (fullscreen). Selalu butuh id room; link lama
      // '/voice-room' (tanpa id) dialihkan ke Home tempat room dipilih/dibuat.
      GoRoute(
        path: '/voice-room',
        redirect: (context, state) => '/',
      ),
      GoRoute(
        path: '/voice-room/:id',
        name: 'voice-room',
        builder: (context, state) =>
            VoiceRoomScreen(roomId: state.pathParameters['id']!),
      ),
      GoRoute(
        path: '/chat-room/:chatId',
        name: 'chat-room',
        builder: (context, state) => ChatRoomScreen(chatId: state.pathParameters['chatId']!),
      ),
    ],
  );
});