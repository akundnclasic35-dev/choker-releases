import 'package:cloud_firestore/cloud_firestore.dart';

/// Thrown when wallet operation fails with a user-safe message.
class WalletException implements Exception {
  const WalletException(this.message);
  final String message;
  @override
  String toString() => 'WalletException($message)';
}

/// Real user wallet stored in Firestore at `wallets/{uid}`.
class UserWallet {
  const UserWallet({
    required this.uid,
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
    this.nickname = '',
    this.avatarId = '',
  });

  final String uid;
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
  final String nickname;
  final String avatarId;

  factory UserWallet.fromMap(String uid, Map<String, dynamic> map) {
    return UserWallet(
      uid: uid,
      diamond: (map['diamond'] as int?) ?? 0,
      coin: (map['coin'] as int?) ?? 0,
      points: (map['points'] as int?) ?? 0,
      level: (map['level'] as int?) ?? 1,
      owned: List<String>.from(map['owned'] ?? []),
      claimedTasks: Map<String, bool>.from(map['claimedTasks'] ?? {}),
      signInDay: (map['signInDay'] as int?) ?? 0,
      equippedFrame: (map['equippedFrame'] as String?) ?? '',
      equippedBubble: (map['equippedBubble'] as String?) ?? '',
      equippedSeat: (map['equippedSeat'] as String?) ?? '',
      equippedTheme: (map['equippedTheme'] as String?) ?? '',
      equippedRide: (map['equippedRide'] as String?) ?? '',
      nickname: (map['nickname'] as String?) ?? '',
      avatarId: (map['avatarId'] as String?) ?? '',
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'diamond': diamond,
      'coin': coin,
      'points': points,
      'level': level,
      'owned': owned,
      'claimedTasks': claimedTasks,
      'signInDay': signInDay,
      'equippedFrame': equippedFrame,
      'equippedBubble': equippedBubble,
      'equippedSeat': equippedSeat,
      'equippedTheme': equippedTheme,
      'equippedRide': equippedRide,
      'updatedAt': FieldValue.serverTimestamp(),
    };
  }

  UserWallet copyWith({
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
  }) {
    return UserWallet(
      uid: uid,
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
    );
  }
}

abstract class WalletRepository {
  Stream<UserWallet?> watchWallet(String uid);
  Future<UserWallet> getWallet(String uid);
  Future<void> createWallet(String uid);
  Future<void> addDiamond(String uid, int amount);
  Future<void> addCoin(String uid, int amount);
  Future<void> addPoints(String uid, int amount);
  Future<void> spendDiamond(String uid, int amount);
  Future<void> spendCoin(String uid, int amount);
  /// Spends coin and records a transaction in `coin_transactions` (gift/shop/etc).
  Future<void> spendCoinWithTx({
    required String uid,
    required int amount,
    required String type, // 'gift' | 'shop' | 'exchange' | 'other'
    required String description,
    Map<String, dynamic>? meta,
  });
  Future<void> exchangeDiamondForCoin(String uid, int diamondAmount);
  Future<void> claimTask(String uid, String taskId, int amount, String type);
  Future<void> signInDay(String uid, int day, int amount, String type);
  Future<void> buyItem(String uid, String itemId, int price, {bool equip = false});
  Future<void> equipFrame(String uid, String itemId);
  Future<void> clearFrame(String uid);
  Future<void> equipBubble(String uid, String itemId);
  Future<void> equipSeat(String uid, String itemId);
  Future<void> equipTheme(String uid, String itemId);
  Future<void> equipRide(String uid, String itemId);
}

class FirestoreWalletRepository implements WalletRepository {
  FirestoreWalletRepository({FirebaseFirestore? db}) : _db = db ?? FirebaseFirestore.instance;

  final FirebaseFirestore _db;

  CollectionReference<Map<String, dynamic>> _col() => _db.collection('wallets');

  @override
  Stream<UserWallet?> watchWallet(String uid) {
    return _col()
        .doc(uid)
        .snapshots()
        .where((s) => s.exists || !s.metadata.isFromCache)
        .map((s) {
      if (!s.exists) return null;
      return UserWallet.fromMap(uid, s.data()!);
    });
  }

  @override
  Future<UserWallet> getWallet(String uid) async {
    final doc = await _col().doc(uid).get();
    if (!doc.exists) {
      // Auto-create if missing
      await createWallet(uid);
      return UserWallet(uid: uid);
    }
    return UserWallet.fromMap(uid, doc.data()!);
  }

  @override
  Future<void> createWallet(String uid) async {
    final ref = _col().doc(uid);
    final snap = await ref.get();
    if (!snap.exists) {
      await ref.set(UserWallet(uid: uid).toMap());
    }
  }

  @override
  Future<void> addDiamond(String uid, int amount) async {
    await _col().doc(uid).update({'diamond': FieldValue.increment(amount)});
  }

  @override
  Future<void> addCoin(String uid, int amount) async {
    await _col().doc(uid).update({'coin': FieldValue.increment(amount)});
  }

  @override
  Future<void> addPoints(String uid, int amount) async {
    await _col().doc(uid).update({'points': FieldValue.increment(amount)});
  }

  @override
  Future<void> spendDiamond(String uid, int amount) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final current = (snap.data()?['diamond'] as int?) ?? 0;
      if (current < amount) throw const WalletException('Diamond tidak cukup');
      tx.update(ref, {'diamond': FieldValue.increment(-amount)});
    });
  }

  @override
  Future<void> spendCoin(String uid, int amount) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final current = (snap.data()?['coin'] as int?) ?? 0;
      if (current < amount) throw const WalletException('Coin tidak cukup');
      tx.update(ref, {'coin': FieldValue.increment(-amount)});
    });
  }

  @override
  Future<void> spendCoinWithTx({
    required String uid,
    required int amount,
    required String type,
    required String description,
    Map<String, dynamic>? meta,
  }) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final current = (snap.data()?['coin'] as int?) ?? 0;
      if (current < amount) throw const WalletException('Coin tidak cukup');
      tx.update(ref, {'coin': FieldValue.increment(-amount)});

      // Record transaction in coin_transactions
      final txnRef = _db.collection('coin_transactions').doc();
      final balanceAfter = current - amount;
      tx.set(txnRef, {
        'userId': uid,
        'type': 'spend',
        'subtype': type,
        'amount': -amount,
        'balanceAfter': balanceAfter,
        'description': description,
        'meta': meta ?? {},
        'createdAt': FieldValue.serverTimestamp(),
      });
    });
  }

  @override
  Future<void> exchangeDiamondForCoin(String uid, int diamondAmount) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final currentDiamond = (snap.data()?['diamond'] as int?) ?? 0;
      if (currentDiamond < diamondAmount) throw const WalletException('Diamond tidak cukup');
      tx.update(ref, {
        'diamond': FieldValue.increment(-diamondAmount),
        'coin': FieldValue.increment(diamondAmount * 10),
      });
    });
  }

  @override
  Future<void> claimTask(String uid, String taskId, int amount, String type) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final claimed = Map<String, bool>.from(snap.data()?['claimedTasks'] ?? {});
      if (claimed[taskId] == true) throw const WalletException('Task sudah diklaim');
      claimed[taskId] = true;

      final update = <String, dynamic>{'claimedTasks': claimed};
      switch (type) {
        case 'coin':
          update['coin'] = FieldValue.increment(amount);
          break;
        case 'diamond':
          update['diamond'] = FieldValue.increment(amount);
          break;
        case 'star':
          update['points'] = FieldValue.increment(amount);
          break;
      }
      tx.update(ref, update);
    });
  }

  @override
  Future<void> signInDay(String uid, int day, int amount, String type) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final currentDay = (snap.data()?['signInDay'] as int?) ?? 0;
      if (day <= currentDay) throw const WalletException('Sudah sign in hari ini');

      final update = <String, dynamic>{'signInDay': day};
      switch (type) {
        case 'coin':
          update['coin'] = FieldValue.increment(amount);
          break;
        case 'diamond':
          update['diamond'] = FieldValue.increment(amount);
          break;
        case 'star':
          update['points'] = FieldValue.increment(amount);
          break;
      }
      tx.update(ref, update);
    });
  }

  @override
  Future<void> buyItem(String uid, String itemId, int price, {bool equip = false}) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final data = snap.data() ?? {};
      final coin = (data['coin'] as int?) ?? 0;
      final owned = List<String>.from(data['owned'] ?? []);

      if (owned.contains(itemId)) throw const WalletException('Sudah dimiliki');
      if (coin < price) throw const WalletException('Coin kurang');

      owned.add(itemId);
      final update = <String, dynamic>{
        'coin': coin - price,
        'owned': owned,
      };
      if (equip) {
        update['equippedFrame'] = itemId;
      }
      tx.update(ref, update);
    });
  }

  @override
  Future<void> equipFrame(String uid, String itemId) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final owned = List<String>.from(snap.data()?['owned'] ?? []);
      if (!owned.contains(itemId)) throw const WalletException('Item tidak dimiliki');
      tx.update(ref, {'equippedFrame': itemId});
    });
  }

  @override
  Future<void> clearFrame(String uid) async {
    await _col().doc(uid).update({'equippedFrame': ''});
  }

  @override
  Future<void> equipBubble(String uid, String itemId) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final owned = List<String>.from(snap.data()?['owned'] ?? []);
      if (!owned.contains(itemId)) throw const WalletException('Item tidak dimiliki');
      tx.update(ref, {'equippedBubble': itemId});
    });
  }

  @override
  Future<void> equipSeat(String uid, String itemId) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final owned = List<String>.from(snap.data()?['owned'] ?? []);
      if (!owned.contains(itemId)) throw const WalletException('Item tidak dimiliki');
      tx.update(ref, {'equippedSeat': itemId});
    });
  }

  @override
  Future<void> equipTheme(String uid, String itemId) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final owned = List<String>.from(snap.data()?['owned'] ?? []);
      if (!owned.contains(itemId)) throw const WalletException('Item tidak dimiliki');
      tx.update(ref, {'equippedTheme': itemId});
    });
  }

  @override
  Future<void> equipRide(String uid, String itemId) async {
    final ref = _col().doc(uid);
    await _db.runTransaction((tx) async {
      final snap = await tx.get(ref);
      final owned = List<String>.from(snap.data()?['owned'] ?? []);
      if (!owned.contains(itemId)) throw const WalletException('Item tidak dimiliki');
      tx.update(ref, {'equippedRide': itemId});
    });
  }
}