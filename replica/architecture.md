# Winker Clone — Architecture

**App**: Voice-first social discovery (Winker-like)
**Generated from**: `replica/recon.md` + `replica/features.csv`

---

## 1. Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Web App | Next.js 14 (App Router) + TypeScript | Managed, server components for SEO/og, good WebRTC libs |
| Mobile | Expo (React Native) + TypeScript | Single codebase with web, Expo handles native build |
| Styling | Tailwind CSS + design tokens (from replica-design) | Token-driven, consistent with web |
| Database | Postgres on Supabase | Managed, RLS built-in, realtime subscriptions, storage |
| ORM | Drizzle ORM | Type-safe, fast, works with Supabase |
| Auth | Supabase Auth (email/phone + OAuth: Google, Apple) | Managed, integrates with DB RLS, MFA ready |
| Payments | Stripe Checkout + Billing | Subscriptions not needed, one-time coin packages; Stripe handles tax/VAT |
| Email | Resend | Simple API, good deliverability, React Email templates |
| Jobs | Inngest (on Vercel) | Durable execution, retry, scheduling, no worker infra |
| Files | Supabase Storage | Integrated with auth/RLS, CDN, signed URLs |
| Realtime (voice signaling) | LiveKit Cloud | Managed WebRTC SFU, token auth, recording, mobile SDKs |
| Realtime (app data) | Supabase Realtime | Postgres changes → WebSocket, for chat/notifications |
| Hosting | Vercel (web) + Expo EAS (mobile) | Zero-config, preview deploys, edge functions |
| Observability | Sentry + Vercel Analytics | Errors + web vitals |

**One database.** No microservices. The clone needs the original's features, not its architecture.

---

## 2. Database Schema

### 2.1 Enums

```sql
create type user_gender as enum ('male', 'female', 'other');
create type room_privacy as enum ('public', 'friends', 'private');
create type room_status as enum ('live', 'ended', 'scheduled');
create type participant_role as enum ('host', 'cohost', 'listener');
create type message_type as enum ('text', 'voice', 'gift', 'system');
create type gift_category as enum ('standard', 'premium', 'animated', 'seasonal');
create type coin_txn_type as enum ('purchase', 'spend', 'refund', 'bonus');
create type follow_status as enum ('pending', 'accepted', 'blocked');
create type report_reason as enum ('spam', 'harassment', 'inappropriate', 'other');
create type report_status as enum ('pending', 'reviewed', 'resolved', 'dismissed');
create type notification_type as enum ('follow', 'gift', 'mention', 'invite', 'system');
```

### 2.2 Tables

```sql
-- Users
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  phone text unique,
  sns_provider text,           -- 'google' | 'apple' | 'facebook'
  sns_id text,
  nickname text not null,
  avatar_url text,
  gender user_gender,
  date_of_birth date,
  bio text default '',
  coins_balance integer not null default 0,
  followers_count integer not null default 0,
  following_count integer not null default 0,
  rooms_hosted_count integer not null default 0,
  gifts_received_count integer not null default 0,
  is_private boolean not null default false,
  is_blocked boolean not null default false,
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_sns unique (sns_provider, sns_id)
);
create index on users (email) where email is not null;
create index on users (phone) where phone is not null;
create index on users (nickname);

-- Rooms
create table rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references users(id) on delete cascade,
  title text not null,
  cover_url text,
  tags jsonb not null default '[]',
  privacy room_privacy not null default 'public',
  max_listeners integer not null default 50,
  current_listeners integer not null default 0,
  status room_status not null default 'scheduled',
  livekit_room_name text unique,        -- for LiveKit room mapping
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on rooms (host_id, created_at desc);
create index on rooms (status, privacy) where status = 'live';
create index on rooms using gin (tags);

-- Participants (join table with role/state)
create table participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  role participant_role not null default 'listener',
  is_speaking boolean not null default false,
  is_muted boolean not null default false,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  constraint unique_room_user unique (room_id, user_id)
);
create index on participants (room_id, joined_at);
create index on participants (user_id, left_at) where left_at is null;

-- Messages (room chat + 1:1 chat)
create table messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade,  -- null for 1:1
  sender_id uuid not null references users(id) on delete cascade,
  recipient_id uuid references users(id) on delete cascade,  -- for 1:1
  type message_type not null default 'text',
  content text not null,               -- text, voice_url, or gift_id::text
  voice_duration_seconds integer,      -- for voice notes
  created_at timestamptz not null default now()
);
create index on messages (room_id, created_at desc);
create index on messages (sender_id, created_at desc);
create index on messages (recipient_id, created_at desc) where recipient_id is not null;
create index on messages (room_id, sender_id, created_at desc);

-- Gifts (catalog)
create table gifts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon_url text not null,
  animation_url text,
  coin_price integer not null,
  category gift_category not null default 'standard',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index on gifts (is_active, category, sort_order);

-- Gift Transactions (ledger)
create table gift_transactions (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references users(id) on delete cascade,
  recipient_id uuid not null references users(id) on delete cascade,
  gift_id uuid not null references gifts(id) on delete restrict,
  room_id uuid references rooms(id) on delete set null,
  coins_spent integer not null,
  created_at timestamptz not null default now()
);
create index on gift_transactions (sender_id, created_at desc);
create index on gift_transactions (recipient_id, created_at desc);
create index on gift_transactions (room_id, created_at desc);

-- Coin Packages (IAP products)
create table coin_packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  coin_amount integer not null,
  bonus_coins integer not null default 0,
  price_usd_cents integer not null,
  currency text not null default 'USD',
  platform_product_id_android text unique,
  platform_product_id_ios text unique,
  is_active boolean not null default true,
  sort_order integer not null default 0
);
create index on coin_packages (is_active, sort_order);

-- Coin Transactions (wallet ledger)
create table coin_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type coin_txn_type not null,
  amount integer not null,             -- positive for credit, negative for debit
  balance_after integer not null,
  related_type text,                   -- 'package' | 'gift' | 'room' | 'bonus'
  related_id uuid,
  stripe_session_id text unique,       -- for purchase verification
  created_at timestamptz not null default now()
);
create index on coin_transactions (user_id, created_at desc);
create index on coin_transactions (stripe_session_id) where stripe_session_id is not null;

-- Follows
create table follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references users(id) on delete cascade,
  following_id uuid not null references users(id) on delete cascade,
  status follow_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint unique_follow unique (follower_id, following_id),
  constraint no_self_follow check (follower_id <> following_id)
);
create index on follows (follower_id, status);
create index on follows (following_id, status);

-- Blocks
create table blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references users(id) on delete cascade,
  blocked_id uuid not null references users(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  constraint unique_block unique (blocker_id, blocked_id),
  constraint no_self_block check (blocker_id <> blocked_id)
);
create index on blocks (blocker_id);
create index on blocks (blocked_id);

-- Reports
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references users(id) on delete cascade,
  reported_id uuid not null references users(id) on delete cascade,
  room_id uuid references rooms(id) on delete set null,
  reason report_reason not null,
  description text,
  status report_status not null default 'pending',
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on reports (status, created_at);
create index on reports (reported_id, status);
create index on reports (reporter_id, created_at desc);

-- Notifications
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type notification_type not null,
  title text not null,
  body text not null,
  data jsonb not null default '{}',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on notifications (user_id, is_read, created_at desc);
create index on notifications (user_id, created_at desc);
```

### 2.3 Row Level Security (Supabase)

```sql
-- Enable RLS on all tables
alter table users enable row level security;
alter table rooms enable row level security;
alter table participants enable row level security;
alter table messages enable row level security;
alter table gifts enable row level security;
alter table gift_transactions enable row level security;
alter table coin_packages enable row level security;
alter table coin_transactions enable row level security;
alter table follows enable row level security;
alter table blocks enable row level security;
alter table reports enable row level security;
alter table notifications enable row level security;

-- Users: own row + public profile fields
create policy "users_select_own" on users for select using (auth.uid() = id);
create policy "users_select_public" on users for select using (true)
  with check (false); -- only select, no write
create policy "users_update_own" on users for update using (auth.uid() = id);

-- Rooms: public live rooms visible; host sees all own rooms
create policy "rooms_select_live_public" on rooms for select using (
  status = 'live' and privacy = 'public'
);
create policy "rooms_select_own" on rooms for select using (auth.uid() = host_id);
create policy "rooms_insert_host" on rooms for insert with check (auth.uid() = host_id);
create policy "rooms_update_host" on rooms for update using (auth.uid() = host_id);

-- Participants: room participants see each other; host manages
create policy "participants_select_room" on participants for select using (
  exists (select 1 from rooms r where r.id = room_id and (r.privacy = 'public' or r.host_id = auth.uid()))
);
create policy "participants_insert_join" on participants for insert with check (auth.uid() = user_id);
create policy "participants_update_self" on participants for update using (auth.uid() = user_id);
create policy "participants_delete_leave" on participants for delete using (auth.uid() = user_id);

-- Messages: room members see room messages; 1:1 participants see their messages
create policy "messages_select_room" on messages for select using (
  room_id is not null and exists (
    select 1 from participants p where p.room_id = messages.room_id and p.user_id = auth.uid()
  )
);
create policy "messages_select_dm" on messages for select using (
  room_id is null and (sender_id = auth.uid() or recipient_id = auth.uid())
);
create policy "messages_insert_room" on messages for insert with check (
  room_id is not null and exists (
    select 1 from participants p where p.room_id = messages.room_id and p.user_id = auth.uid()
  )
);
create policy "messages_insert_dm" on messages for insert with check (
  room_id is null and recipient_id is not null
);

-- Gifts: public catalog
create policy "gifts_select_active" on gifts for select using (is_active = true);

-- Gift Transactions: sender/recipient see their own
create policy "gift_txn_select_own" on gift_transactions for select using (
  sender_id = auth.uid() or recipient_id = auth.uid()
);

-- Coin Packages: public
create policy "coin_packages_select" on coin_packages for select using (is_active = true);

-- Coin Transactions: own only
create policy "coin_txn_select_own" on coin_transactions for select using (user_id = auth.uid());

-- Follows: follower/following see
create policy "follows_select_involved" on follows for select using (
  follower_id = auth.uid() or following_id = auth.uid()
);
create policy "follows_insert_own" on follows for insert with check (follower_id = auth.uid());
create policy "follows_update_own" on follows for update using (follower_id = auth.uid() or following_id = auth.uid());

-- Blocks: blocker sees; blocked user cannot see blocker's profile (enforced in app)
create policy "blocks_select_blocker" on blocks for select using (blocker_id = auth.uid());
create policy "blocks_insert_own" on blocks for insert with check (blocker_id = auth.uid());
create policy "blocks_delete_own" on blocks for delete using (blocker_id = auth.uid());

-- Reports: reporter sees own; moderators see all (role check in app)
create policy "reports_select_own" on reports for select using (reporter_id = auth.uid());
create policy "reports_insert_own" on reports for insert with check (reporter_id = auth.uid());

-- Notifications: own only
create policy "notifications_select_own" on notifications for select using (user_id = auth.uid());
create policy "notifications_update_own" on notifications for update using (user_id = auth.uid());
```

### 2.4 Hard Constraints

| Constraint | Implementation |
|------------|----------------|
| No double-spend coins | `coin_transactions` ledger + `users.coins_balance` updated atomically in DB function |
| One participant per room/user | Unique index on `participants(room_id, user_id)` |
| Room capacity | Check in `join_room` RPC: `current_listeners < max_listeners` |
| No self-follow/block | Check constraints on `follows` and `blocks` |
| Gift price integrity | `gift_transactions.coins_spent` references `gifts.coin_price` at insert time |
| Message ownership | RLS ensures users only insert as themselves |
| Idempotent IAP | `coin_transactions.stripe_session_id` unique |

---

## 3. API Routes (Server Actions / Route Handlers)

| Method | Path | Description | Auth | Flow |
|--------|------|-------------|------|------|
| POST | `/api/auth/signup` | Email/phone + password or OAuth | anon | F01 |
| POST | `/api/auth/login` | Email/phone + password | anon | F01 |
| POST | `/api/auth/oauth` | Google/Apple/Facebook callback | anon | F01 |
| POST | `/api/onboarding/complete` | Profile setup (avatar, nickname, gender, DOB, bio) | user | F01 |
| GET | `/api/rooms` | List live rooms (paginated, filtered by tags/privacy) | user | F02 |
| GET | `/api/rooms/:id` | Room detail + LiveKit token | user | F02 |
| POST | `/api/rooms` | Create room (title, tags, privacy, max_listeners, cover) | user | F07 |
| PATCH | `/api/rooms/:id` | Update room (host only: title, tags, status) | user (host) | F07 |
| POST | `/api/rooms/:id/join` | Join room → create participant, increment counter, return LiveKit token | user | F02 |
| POST | `/api/rooms/:id/leave` | Leave room → decrement counter, update participant | user | F02 |
| POST | `/api/rooms/:id/participants/:userId/mute` | Host mutes participant | user (host) | F03 |
| POST | `/api/rooms/:id/participants/:userId/role` | Host promotes to cohost | user (host) | F03 |
| GET | `/api/rooms/:id/messages` | Paginated room chat history | user (participant) | F04 |
| POST | `/api/rooms/:id/messages` | Send text/voice/gift message | user (participant) | F04/F05 |
| GET | `/api/chats/:userId` | 1:1 chat history | user | F06 |
| POST | `/api/chats/:userId/messages` | Send 1:1 message (text/voice) | user | F06 |
| POST | `/api/chats/:userId/call` | Initiate 1:1 voice call (LiveKit) | user | F06 |
| GET | `/api/gifts` | List active gifts (catalog) | user | F05 |
| POST | `/api/gifts/send` | Send gift → deduct coins, create gift_transaction, notification | user | F05 |
| GET | `/api/coin-packages` | List IAP packages | user | F09 |
| POST | `/api/payments/create-checkout` | Create Stripe Checkout session for coin package | user | F09 |
| POST | `/api/payments/webhook` | Stripe webhook → verify, credit coins, create coin_transaction | stripe | F09 |
| GET | `/api/wallet` | Coin balance + transaction history | user | F09 |
| GET | `/api/profile/me` | Current user profile + stats | user | F08 |
| PATCH | `/api/profile/me` | Update profile (avatar, nickname, bio, gender) | user | F08 |
| GET | `/api/users/:id` | Public profile of another user | user | F09 |
| POST | `/api/users/:id/follow` | Follow user (pending if private) | user | F08 |
| DELETE | `/api/users/:id/follow` | Unfollow user | user | F08 |
| POST | `/api/users/:id/block` | Block user | user | F10 |
| DELETE | `/api/users/:id/block` | Unblock user | user | F10 |
| POST | `/api/reports` | Submit report | user | F10 |
| GET | `/api/notifications` | Paginated notifications | user | F11 |
| PATCH | `/api/notifications/:id/read` | Mark read | user | F11 |
| POST | `/api/notifications/read-all` | Mark all read | user | F11 |
| GET | `/api/search` | Search rooms/users/tags | user | — |
| GET | `/api/nearby` | Nearby users (coarse location, opt-in) | user | — |
| POST | `/api/account/delete` | Delete account (GDPR) | user | F11 |

### Webhooks (In)

| Source | Endpoint | Purpose |
|--------|----------|---------|
| Stripe | `/api/payments/webhook` | `checkout.session.completed` → credit coins |
| LiveKit | `/api/livekit/webhook` | Room ended, participant left, recording ready |
| Supabase Auth | (handled by SDK) | Email confirmation, password reset |

### Background Jobs (Inngest)

| Job | Schedule / Trigger | Purpose |
|-----|-------------------|---------|
| `cleanup-ended-rooms` | Cron: `*/5 * * * *` | Mark rooms `ended` if `started_at > 4h ago` and no participants |
| `expire-old-notifications` | Cron: `0 3 * * *` | Delete notifications > 90 days |
| `daily-coin-bonus` | Cron: `0 0 * * *` | Grant daily login bonus (if feature enabled) |
| `moderation-queue` | Event: `reports.created` | Alert moderators, auto-hide if > N reports |
| `push-notifications` | Event: `notifications.created` | Send FCM/APNs push for unread notifications |
| `stale-participant-cleanup` | Cron: `*/10 * * * *` | Mark participants `left_at` if no heartbeat 2min |

---

## 4. The Parts That Bite

| Area | Risk | Mitigation |
|------|------|------------|
| **WebRTC / LiveKit** | Signaling, TURN, mobile background audio, multi-speaker mixing | Use LiveKit Cloud (managed SFU), their React Native SDK, test on real devices early |
| **In-App Purchases** | Receipt validation, platform differences (Play vs App Store), refunds, fraud | Stripe Checkout for web; RevenueCat or native IAP on mobile; server-side verification mandatory |
| **Coin Economy** | Race conditions on balance, double-spend, audit trail | Ledger table (`coin_transactions`) + atomic DB function for spend; never trust client balance |
| **Content Moderation** | Scale, false positives, appeals, legal liability | Two-tier: auto-filter (word list + Perspective API) → human queue; appeal flow; GDPR deletion |
| **Push Notifications** | Token rotation, delivery failures, user permission | Expo Push Service (wraps FCM/APNs); retry with exponential backoff; in-app fallback |
| **Time Zones** | Room scheduling, "nearby", notification timing | Store all times UTC; convert in client; use `Intl.DateTimeFormat` |
| **GDPR Deletion** | Cascade delete across 13 tables, anonymize messages | `account/delete` job: anonymize messages (keep for other participants), delete PII, cascade |
| **Realtime Sync** | Supabase Realtime + LiveKit dual source of truth | LiveKit for voice; Supabase for chat/presence/notifications; keep separate |
| **Search** | Full-text on rooms/users/tags, pagination | Postgres `tsvector` + GIN index; debounced client search; cursor pagination |
| **File Uploads** | Avatars, room covers, voice notes → storage limits, CDN costs | Supabase Storage: signed URLs, 5MB limit avatars, 10MB covers, 2min voice notes; lifecycle policy |

---

## 5. Build Order (Milestones)

### Milestone 0: Vertical Slice — "Join & Speak" (S01–S05)
**Goal**: Sign up → create/join room → speak → hear others → leave
| Screens | Tables | Routes |
|---------|--------|--------|
| S01, S02, S03, S04, S05 | users, rooms, participants, messages (room) | auth, onboarding, rooms CRUD, join/leave, LiveKit token |
**Proof**: Real-time voice works end-to-end on web + mobile.

### Milestone 1: Core Loop — Chat + Gifts (S05, S06, S10, S11)
**Goal**: Room chat → 1:1 chat → send gift → coin purchase
| Screens | Tables | Routes |
|---------|--------|--------|
| S05 (chat sidebar), S06, S10, S11 | messages (DM), gifts, gift_transactions, coin_packages, coin_transactions | room messages, DM messages, gifts catalog, send gift, coin packages, Stripe checkout/webhook |

### Milestone 2: Social — Profiles + Follow + Notifications (S08, S09, S13)
**Goal**: View/edit profile → follow → get notified
| Screens | Tables | Routes |
|---------|--------|--------|
| S08, S09, S13 | users, follows, notifications | profile me/other, follow/unfollow, notifications list |

### Milestone 3: Safety — Block + Report + Delete (S12, S15, S16)
**Goal**: Block user → report user → delete account
| Screens | Tables | Routes |
|---------|--------|--------|
| S12, S15, S16 | blocks, reports | block/unblock, submit report, delete account |

### Milestone 4: Discovery — Search + Nearby + Create Room (S07, S14)
**Goal**: Create room → search rooms/users → nearby (opt-in)
| Screens | Tables | Routes |
|---------|--------|--------|
| S07, S14 | rooms (create), users (search) | create room, search, nearby |

### Milestone 5: Polish — Should/Could Features
| Feature | Area |
|---------|------|
| Dark mode | UI |
| Multi-language (EN/ID) | i18n |
| Daily login bonus | Retention |
| Level/XP | Retention |
| Cozy Families / local groups | Social |
| Talent shows / song sharing | Entertainment |
| Mini-games in rooms | Entertainment |

### Milestone 6: Entrepreneur Fixes (post replica-entrepreneur)
Pain points from reviews → competitive advantages.

---

## Summary

- **Stack**: Next.js + Expo + Supabase + LiveKit + Stripe + Inngest (managed, boring, scales)
- **Tables**: 13 (users, rooms, participants, messages, gifts, gift_transactions, coin_packages, coin_transactions, follows, blocks, reports, notifications, coin_packages)
- **Routes**: ~35 server actions / route handlers
- **Top 3 Risks**: WebRTC (LiveKit mitigates), IAP/coin economy (ledger + server verify), Moderation (auto + human queue)
- **Next Step**: `/replica-design` — extract design tokens from screenshots, build component specs