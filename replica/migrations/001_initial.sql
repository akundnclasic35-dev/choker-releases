-- Migration 001: Initial schema for Winker clone
-- Run this in your Supabase project SQL editor.
-- Clean-room: written from scratch, not copied from the original app.

-- ============================================
-- Enums
-- ============================================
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

-- ============================================
-- Users
-- ============================================
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  phone text unique,
  sns_provider text,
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
  is_online boolean not null default false,
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_sns unique (sns_provider, sns_id)
);
create index on users (email) where email is not null;
create index on users (phone) where phone is not null;
create index on users (nickname);

-- ============================================
-- Rooms
-- ============================================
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
  livekit_room_name text unique,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on rooms (host_id, created_at desc);
create index on rooms (status, privacy) where status = 'live';
create index on rooms using gin (tags);

-- ============================================
-- Participants
-- ============================================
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

-- ============================================
-- Messages
-- ============================================
create table messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade,
  sender_id uuid not null references users(id) on delete cascade,
  recipient_id uuid references users(id) on delete cascade,
  type message_type not null default 'text',
  content text not null,
  voice_duration_seconds integer,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on messages (room_id, created_at desc);
create index on messages (sender_id, created_at desc);
create index on messages (recipient_id, created_at desc) where recipient_id is not null;
create index on messages (room_id, sender_id, created_at desc);

-- ============================================
-- Gifts (catalog)
-- ============================================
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

-- ============================================
-- Gift Transactions (ledger)
-- ============================================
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

-- ============================================
-- Coin Packages (IAP products)
-- ============================================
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

-- ============================================
-- Coin Transactions (wallet ledger)
-- ============================================
create table coin_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type coin_txn_type not null,
  amount integer not null,
  balance_after integer not null,
  related_type text,
  related_id uuid,
  stripe_session_id text unique,
  created_at timestamptz not null default now()
);
create index on coin_transactions (user_id, created_at desc);
create index on coin_transactions (stripe_session_id) where stripe_session_id is not null;

-- ============================================
-- Follows
-- ============================================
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

-- ============================================
-- Blocks
-- ============================================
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

-- ============================================
-- Reports
-- ============================================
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

-- ============================================
-- Notifications
-- ============================================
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

-- ============================================
-- Row Level Security
-- ============================================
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
create policy "users_select_public" on users for select using (true);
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

-- Blocks: blocker sees
create policy "blocks_select_blocker" on blocks for select using (blocker_id = auth.uid());
create policy "blocks_insert_own" on blocks for insert with check (blocker_id = auth.uid());
create policy "blocks_delete_own" on blocks for delete using (blocker_id = auth.uid());

-- Reports: reporter sees own
create policy "reports_select_own" on reports for select using (reporter_id = auth.uid());
create policy "reports_insert_own" on reports for insert with check (reporter_id = auth.uid());

-- Notifications: own only
create policy "notifications_select_own" on notifications for select using (user_id = auth.uid());
create policy "notifications_update_own" on notifications for update using (user_id = auth.uid());

-- ============================================
-- Hard constraint RPC functions
-- ============================================

-- Join room: capacity check + atomic counter increment + LiveKit room mapping
create or replace function join_room(room_id uuid)
returns table (
  room_id uuid,
  participant_id uuid,
  livekit_room_name text
) language plpgsql security definer as $$
declare
  v_host_id uuid;
  v_livekit_room_name text;
  v_max_listeners integer;
  v_current integer;
begin
  -- Lock the room row to prevent race conditions
  select host_id, livekit_room_name, max_listeners, current_listeners
  into v_host_id, v_livekit_room_name, v_max_listeners, v_current
  from rooms
  where id = join_room.room_id
  for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_current >= v_max_listeners then
    raise exception 'Room is full';
  end if;

  if v_livekit_room_name is null then
    v_livekit_room_name := 'room_' || join_room.room_id::text;
    update rooms set livekit_room_name = v_livekit_room_name where id = join_room.room_id;
  end if;

  -- Insert participant (unique constraint prevents double join)
  insert into participants (room_id, user_id, role)
  values (join_room.room_id, auth.uid(), 'listener')
  returning id into participant_id;

  -- Increment listener counter
  update rooms set current_listeners = current_listeners + 1 where id = join_room.room_id;

  room_id := join_room.room_id;
  livekit_room_name := v_livekit_room_name;

  return query
  select join_room.room_id, participant_id, v_livekit_room_name;
end;
$$;

-- Leave room: atomic counter decrement
create or replace function leave_room(room_id uuid)
returns void language plpgsql security definer as $$
declare
  v_participant_id uuid;
begin
  -- Find and close the participant record
  select id into v_participant_id
  from participants
  where room_id = leave_room.room_id and user_id = auth.uid() and left_at is null;

  if found then
    update participants set left_at = now() where id = v_participant_id;
    update rooms set current_listeners = greatest(current_listeners - 1, 0) where id = leave_room.room_id;
  end if;
end;
$$;

-- Send gift: atomic coin deduction + gift transaction + notification
create or replace function send_gift(
  sender_id uuid,
  recipient_id uuid,
  gift_id uuid,
  room_id uuid,
  coins_spent integer
)
returns table (
  gift_transaction_id uuid,
  coins_balance_after integer
) language plpgsql security definer as $$
declare
  v_balance integer;
  v_gift_price integer;
begin
  -- Lock sender row to prevent race conditions (double-spend prevention)
  select coins_balance into v_balance from users where id = sender_id for update;

  if not found then
    raise exception 'Sender not found';
  end if;

  if v_balance < coins_spent then
    raise exception 'Insufficient coins';
  end if;

  -- Verify gift price integrity
  select coin_price into v_gift_price from gifts where id = gift_id;
  if not found or v_gift_price <> coins_spent then
    raise exception 'Invalid gift price';
  end if;

  -- Deduct coins atomically
  update users set coins_balance = coins_balance - coins_spent where id = sender_id;
  select coins_balance - coins_spent into v_balance from users where id = sender_id;

  -- Create gift transaction
  insert into gift_transactions (sender_id, recipient_id, gift_id, room_id, coins_spent)
  values (sender_id, recipient_id, gift_id, room_id, coins_spent)
  returning id into gift_transaction_id;

  -- Credit recipient (gifts received are bonus, not deducted from sender balance tracking)
  -- Recipient's coins_balance is not changed by receiving; gifts_received_count is incremented
  update users set gifts_received_count = gifts_received_count + 1 where id = recipient_id;

  -- Create notification for recipient
  insert into notifications (user_id, type, title, body, data)
  values (
    recipient_id,
    'gift',
    'Gift Received',
    'Someone sent you a gift!',
    jsonb_build_object('gift_transaction_id', gift_transaction_id, 'sender_id', sender_id)
  );

  coins_balance_after := v_balance;

  return query
  select gift_transaction_id, v_balance;
end;
$$;

-- ============================================
-- Seed: coin packages (demo data for vertical slice)
-- ============================================
insert into coin_packages (name, coin_amount, bonus_coins, price_usd_cents, currency, sort_order) values
  ('Starter Pack', 100, 10, 99, 'USD', 1),
  ('Popular Pack', 500, 75, 499, 'USD', 2),
  ('Pro Pack', 1200, 200, 999, 'USD', 3),
  ('Mega Pack', 3000, 600, 2499, 'USD', 4),
  ('Ultra Pack', 7500, 1500, 4999, 'USD', 5),
  ('Legendary Pack', 20000, 5000, 9999, 'USD', 6)
on conflict do nothing;
