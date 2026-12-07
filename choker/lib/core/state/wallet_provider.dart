import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/wallet/wallet_repository.dart';
import 'session_provider.dart';

/// Wallet state exposed to UI — mirrors UserWallet fields.
class WalletState {
  const WalletState({
    this.diamond = 0,
    this.coin = 0,
    this.points = 0,
    this.level = 1,
    this.owned = const [],
    this.claimedTasks = const {},
    this.signInDay = 0,
    this.equippedFrame = '',
    this.equippedBubble = '',
    this.equippedSeat = '',
    this.equippedTheme = '',
    this.equippedRide = '',
    this.isLoading = true,
    this.error,
  });

  final int diamond;
  final int coin;
  final int points;
  final int level;
  final List<String> owned;
  final Map<String, bool> claimedTasks;
  final int signInDay;
  final String equippedFrame;
  final String equippedBubble;
  final String equippedSeat;
  final String equippedTheme;
  final String equippedRide;
  final bool isLoading;
  final String? error;

  WalletState copyWith({
    int? diamond,
    int? coin,
    int? points,
    int? level,
    List<String>? owned,
    Map<String, bool>? claimedTasks,
    int? signInDay,
    String? equippedFrame,
    String? equippedBubble,
    String? equippedSeat,
    String? equippedTheme,
    String? equippedRide,
    bool? isLoading,
    String? error,
  }) {
    return WalletState(
      diamond: diamond ?? this.diamond,
      coin: coin ?? this.coin,
      points: points ?? this.points,
      level: level ?? this.level,
      owned: owned ?? this.owned,
      claimedTasks: claimedTasks ?? this.claimedTasks,
      signInDay: signInDay ?? this.signInDay,
      equippedFrame: equippedFrame ?? this.equippedFrame,
      equippedBubble: equippedBubble ?? this.equippedBubble,
      equippedSeat: equippedSeat ?? this.equippedSeat,
      equippedTheme: equippedTheme ?? this.equippedTheme,
      equippedRide: equippedRide ?? this.equippedRide,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

class WalletNotifier extends StateNotifier<WalletState> {
  WalletNotifier(this._repository, this._uid) : super(const WalletState()) {
    _subscribe();
  }

  final WalletRepository _repository;
  final String _uid;

  StreamSubscription<UserWallet?>? _sub;

  void _subscribe() {
    _sub = _repository.watchWallet(_uid).listen(
      (wallet) async {
        if (wallet == null) {
          try {
            await _repository.createWallet(_uid);
          } catch (e) {
            state = state.copyWith(isLoading: false, error: 'Data dompet belum bisa dimuat. Coba lagi ya.');
          }
          return;
        }
        state = WalletState(
          diamond: wallet.diamond,
          coin: wallet.coin,
          points: wallet.points,
          level: wallet.level,
          owned: wallet.owned,
          claimedTasks: wallet.claimedTasks,
          signInDay: wallet.signInDay,
          equippedFrame: wallet.equippedFrame,
          equippedBubble: wallet.equippedBubble,
          equippedSeat: wallet.equippedSeat,
          equippedTheme: wallet.equippedTheme,
          equippedRide: wallet.equippedRide,
          isLoading: false,
          error: null,
        );
      },
      onError: (e) {
        state = state.copyWith(isLoading: false, error: 'Data dompet belum bisa dimuat. Coba lagi ya.');
      },
    );
  }

  Future<void> ensureWallet() async {
    try {
      await _repository.createWallet(_uid);
    } catch (e) {
      state = state.copyWith(error: 'Gagal memastikan wallet: $e');
    }
  }

  Future<void> addDiamond(int amount) async {
    try {
      await _repository.addDiamond(_uid, amount);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<void> addCoin(int amount) async {
    try {
      await _repository.addCoin(_uid, amount);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<void> addPoints(int amount) async {
    try {
      await _repository.addPoints(_uid, amount);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<bool> spendDiamond(int amount) async {
    try {
      await _repository.spendDiamond(_uid, amount);
      return true;
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
      return false;
    }
  }

  Future<bool> spendCoin(int amount) async {
    try {
      await _repository.spendCoin(_uid, amount);
      return true;
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
      return false;
    }
  }

  Future<bool> spendCoinWithTx({
    required int amount,
    required String type,
    required String description,
    Map<String, dynamic>? meta,
  }) async {
    try {
      await _repository.spendCoinWithTx(
        uid: _uid,
        amount: amount,
        type: type,
        description: description,
        meta: meta,
      );
      return true;
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
      return false;
    }
  }

  Future<void> exchangeDiamondForCoin(int diamondAmount) async {
    try {
      await _repository.exchangeDiamondForCoin(_uid, diamondAmount);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<bool> claimTask(String taskId, int amount, String type) async {
    try {
      await _repository.claimTask(_uid, taskId, amount, type);
      return true;
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
      return false;
    }
  }

  Future<bool> signInDay(int day, int amount, String type) async {
    try {
      await _repository.signInDay(_uid, day, amount, type);
      return true;
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
      return false;
    }
  }

  Future<String?> buyItem(String itemId, int price, {bool equip = false}) async {
    try {
      await _repository.buyItem(_uid, itemId, price, equip: equip);
      return null;
    } on WalletException catch (e) {
      return e.message;
    }
  }

  Future<void> equipFrame(String itemId) async {
    try {
      await _repository.equipFrame(_uid, itemId);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<void> clearFrame() async {
    try {
      await _repository.clearFrame(_uid);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<void> equipBubble(String itemId) async {
    try {
      await _repository.equipBubble(_uid, itemId);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<void> equipSeat(String itemId) async {
    try {
      await _repository.equipSeat(_uid, itemId);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<void> equipTheme(String itemId) async {
    try {
      await _repository.equipTheme(_uid, itemId);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  Future<void> equipRide(String itemId) async {
    try {
      await _repository.equipRide(_uid, itemId);
    } on WalletException catch (e) {
      state = state.copyWith(error: e.message);
    }
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }
}

/// Provider that creates a wallet notifier for the current user.
final walletProvider = StateNotifierProvider.family<WalletNotifier, WalletState, String>((ref, uid) {
  final repo = FirestoreWalletRepository();
  return WalletNotifier(repo, uid);
});

/// Convenience provider to get wallet for current session user.
final currentWalletProvider = Provider<WalletState?>((ref) {
  final session = ref.watch(sessionProvider);
  if (session.uid == null || session.uid.isEmpty) return null;
  return ref.watch(walletProvider(session.uid!));
});

/// Convenience provider to get wallet notifier for current session user.
final currentWalletNotifierProvider = Provider<WalletNotifier?>((ref) {
  final session = ref.watch(sessionProvider);
  if (session.uid == null || session.uid.isEmpty) return null;
  return ref.read(walletProvider(session.uid!).notifier);
});