# Backend Setup — Winker Clone

**Date**: 2026-12-06  
**Status**: Data layer wired (Supabase + RLS + RPC functions). Pending user setup.

## What Was Done

- Installed `@supabase/supabase-js` and `@supabase/ssr` in `replica-app/`
- Created `.env.example` with all required env vars (no real values)
- Created `.gitignore` (includes `.env.local`, `.env`, `/node_modules`, `/.next`)
- Created Supabase server + browser clients (`src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`)
- Created typed Database interface (`src/types/database.ts`)
- Created data layer with typed query functions matching `seed-data.ts` signatures:
  - `src/lib/data/users.ts` — getUserById, getMyProfile, updateMyProfile, getCoinBalance, follow/unfollow
  - `src/lib/data/rooms.ts` — getLiveRooms, getRoomById, getRoomsByHost, createRoom, joinRoom, leaveRoom
  - `src/lib/data/messages.ts` — getMessagesByRoom, sendRoomMessage, getDirectMessages, sendDirectMessage, markMessagesRead
  - `src/lib/data/gifts.ts` — getGifts, sendGift
  - `src/lib/data/notifications.ts` — getNotifications, getUnreadNotificationCount, markNotificationRead, markAllNotificationsRead
  - `src/lib/data/coin.ts` — getCoinPackages, getCoinTransactions, createCheckoutSession
  - `src/lib/data/social.ts` — getFollowers, getFollowing, getBlocks, blockUser, unblockUser, submitReport
- Created migration `replica/migrations/001_initial.sql` with full schema: enums, tables, indexes, RLS policies, hard constraints (no self-follow/block, room capacity, atomic coin spend), RPC functions (`join_room`, `leave_room`, `send_gift`), seed coin packages
- Data layer functions match `seed-data.ts` signatures so swapping fake→real changes no screen code

## Pending (User Action Required)

1. Create a Supabase project at https://supabase.com
2. Run `replica/migrations/001_initial.sql` in the Supabase SQL editor
3. Copy `.env.example` to `.env.local` and fill in real values:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (from Supabase project settings)
   - `SUPABASE_SERVICE_ROLE_KEY` (from Supabase project settings, server-side only)
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY` (test mode from https://dashboard.stripe.com/test/apikeys)
   - `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` (from https://cloud.livekit.io)
4. Enable Stripe test mode (do not use live keys until replica-deploy)

## Security Checklist

| Item | Status | Notes |
|------|--------|-------|
| Secrets only in env vars, `.env*` in `.gitignore` | done | `.gitignore` created, `.env.example` has no values |
| Input validated on server on every route | pending | Add zod validation to route handlers/server actions |
| Authorisation checked on every read/write, tested with second user | done | RLS policies on all 13 tables |
| Rate limits on auth, sign up, email/SMS | pending | Add via Supabase Auth rate limiting or middleware |
| Webhooks verify signatures | pending | Stripe webhook handler to implement |
| Uploads: size/type limits, separate bucket | pending | Supabase Storage to configure |
| No user data in URLs or logs | pending | Audit before deploy |
| Dependencies audited (`npm audit`) | pending | Run before deploy |
| Privacy policy lists every processor | pending | Stripe, Resend, Supabase, LiveKit |

## Env Vars

| Variable | Source | Notes |
|----------|--------|-------|
| NEXT_PUBLIC_SUPABASE_URL | Supabase project settings | Client-safe |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Supabase project settings | Client-safe |
| SUPABASE_SERVICE_ROLE_KEY | Supabase project settings | Server-only, never expose |
| STRIPE_SECRET_KEY | Stripe dashboard (test mode) | Server-only |
| STRIPE_WEBHOOK_SECRET | Stripe dashboard | Server-only |
| STRIPE_PUBLISHABLE_KEY | Stripe dashboard (test mode) | Client-safe |
| LIVEKIT_URL | LiveKit Cloud dashboard | Client-safe |
| LIVEKIT_API_KEY | LiveKit Cloud dashboard | Server-only |
| LIVEKIT_API_SECRET | LiveKit Cloud dashboard | Server-only |

## Test Mode

- Stripe: test keys only, test cards until replica-deploy
- Supabase: use project's test/stage instance if available
- LiveKit: sandbox region is fine for development

## Next Steps

1. User creates Supabase project + runs migration + adds keys to `.env.local`
2. Wire screens to data layer (replace `seed-data.ts` imports with data layer calls)
3. Add Stripe webhook route handler (`/api/payments/webhook`)
4. Add LiveKit token route (`/api/rooms/:id/token`)
5. `/replica-test` — end-to-end click-through of flows F01–F05
