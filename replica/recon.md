# Winker: Chat & Make Friends — Recon Map

**App**: Winker: Chat & Make Friends (`com.winker.chat.android`)
**Platform**: Android (Google Play, 1M+), iOS (App Store: `id1441126872`)
**Developer**: Yandizoness / PRAYOGI Work
**Rating**: Mature 17+
**Core Loop**: Join voice party room → Anonymous chat (voice/text) → Send virtual gifts → Build connections

---

## Sources

| Source | URL | What It Gives |
|--------|-----|---------------|
| Google Play (main) | https://play.google.com/store/apps/details?id=com.winker.chat.android | Feature list, 8 screenshots, ratings, IAP notice |
| Google Play (Lite) | https://play.google.com/store/apps/details?id=com.winker.lite.android | Detailed voice room features, 7 screenshots |
| APKPure | https://apkpure.com/winker/com.winker.chat.android | Feature list, version history |
| App Store | https://apps.apple.com/us/app/winker/id1441126872 | iOS feature parity, screenshots |
| Terms of Service | https://winker.chat/terms | Data model (profile fields), content license, moderation, arbitration |
| Privacy Policy | https://winker.chat/privacy | Data collected, user flows, monetization (promotions, asset sales) |
| Data Deletion Policy | https://winker.chat/data-deletion-policy | Account deletion flow, retention rules |
| Developer Docs | https://docs.winker.io/ | Positioning ("nearby users, smart pairing, games") |

---

## Screen Inventory

| ID | Screen | Route / Access | Purpose | Key Components | States Seen |
|----|--------|----------------|---------|----------------|-------------|
| S01 | Onboarding / Welcome | App launch | Intro, permissions (mic, location, notifications) | Carousel, primary button, permission prompts | First launch, returning user |
| S02 | Auth / Sign Up | S01 → "Get Started" | Account creation | Input (email/phone), SNS buttons (Google, Apple, Facebook), terms checkbox | Empty, filled, error (invalid, taken), loading |
| S03 | Profile Setup | S02 success | Complete profile | Avatar picker, nickname input, gender select, DOB picker, bio textarea | Empty, filled, validation error, avatar cropping |
| S04 | Home / Discover | Post-auth entry | List voice rooms, nearby users, recommendations | Room cards (cover, title, listener count, tags), tabs (Rooms / Nearby / Following), FAB create room | Empty (no rooms), loading, populated, pull-to-refresh |
| S05 | Voice Party Room | S04 → tap room | Group voice chat | Mic toggle, speaker toggle, participant grid (avatars), chat sidebar, gift button, leave button, room info | Joining, live (speaking/listening), chat open, gifting, full, empty |
| S06 | 1-on-1 Chat | S04 → user profile → "Chat" / S05 → participant → "Private" | Private voice/text chat | Message list, voice note recorder, text input, call button, gift button, user header | Empty, loading history, active chat, calling, ringing, missed |
| S07 | Create Room | S04 → FAB | Create voice party room | Room title input, tag chips (Music, Games, Chill, Art...), privacy (public/private/friends), max listeners slider, cover image picker | Empty, filled, validation, creating, error |
| S08 | User Profile (Self) | Bottom nav "Mine" | View/edit own profile | Avatar, nickname, gender, DOB, bio, stats (followers, rooms hosted, gifts received), settings gear, delete account | View mode, edit mode, saving, error |
| S09 | User Profile (Other) | S04/S05/S06 → tap avatar | View other user, follow, chat, gift | Avatar, nickname, gender, bio, stats, follow button, chat button, gift button, report menu | Loaded, following, blocked, reporting |
| S10 | Virtual Gift Shop | S05/S06/S09 → gift button | Browse/purchase/send gifts | Gift grid (icon, name, coin price), coin balance, purchase coins button, send confirmation | Empty, loading, populated, purchasing, success, insufficient coins |
| S11 | Coin Purchase / Wallet | S10 → purchase coins | Buy coins (IAP) | Coin packages (amount, price, bonus), payment methods, purchase history | Loaded, purchasing, success, failed, restoring |
| S12 | Settings | S08 → gear | App settings | Account (edit profile, change password, delete), Notifications, Privacy (block list, visibility), Help/FAQ, Legal, Logout | Loaded, saving, error |
| S13 | Notifications | Bottom nav bell | Activity feed | List items (new follower, gift received, room invite, mention), grouped by date, mark all read | Empty, loading, populated |
| S14 | Search / Explore | S04 → search icon | Find rooms, users, tags | Search input, recent searches, trending tags, results tabs (Rooms / Users / Tags) | Empty, typing, loading, results, no results |
| S15 | Report / Block Modal | S09 → report menu | Safety actions | Reason chips (spam, harassment, inappropriate, other), text area, submit, block toggle | Open, submitting, success, error |
| S16 | Delete Account Flow | S12 → Delete Account | Permanent deletion | Warning screen, reason select, password confirmation, final confirmation | Open, confirming, deleting, done |

---

## User Flows

| ID | Flow | Screens (Happy Path) | Clicks | Edge Cases |
|----|------|---------------------|--------|------------|
| F01 | New user onboarding | S01 → S02 → S03 → S04 | 6 | Permission denied (mic/location), SNS auth fail, nickname taken |
| F02 | Join voice room | S04 → S05 | 2 | Room full, mic permission denied, network disconnect, room ended |
| F03 | Speak in room | S05 → mic toggle → speak | 1 | Muted by host, mic fail, echo, background noise |
| F04 | Send text in room | S05 → chat sidebar → type → send | 3 | Message too long, rate limited, banned words |
| F05 | Send virtual gift | S05/S06/S09 → S10 → select gift → send | 5 | Insufficient coins, gift animation fail, recipient offline |
| F06 | Start private chat | S05 → participant → S06 | 3 | User blocked, user offline, request declined |
| F07 | Create voice room | S04 → S07 → fill → create | 6 | Title taken, tags required, cover upload fail, creating timeout |
| F08 | Follow user | S09 → follow button | 1 | Already following, private account, blocked |
| F09 | Purchase coins | S10 → S11 → select package → pay | 5 | Payment fail, restore purchase, invalid receipt |
| F10 | Report user | S09 → S15 → select reason → submit | 4 | Already reported, false report, moderation queue |
| F11 | Delete account | S12 → S16 → confirm → done | 5 | Active subscription, pending reports, regret period |

---

## Components

| Name | Variants | States | Screens Used |
|------|----------|--------|--------------|
| Button | primary, secondary, ghost, danger, icon-only | default, hover, active, focus, disabled, loading | All |
| Input | text, email, password, search, textarea | empty, filled, focus, error, disabled | S02, S03, S07, S12, S14 |
| Avatar | small (32), medium (48), large (80), editable | loaded, empty (placeholder), uploading, error | S03, S05, S06, S08, S09 |
| Room Card | default, featured, live-indicator | default, pressed, loading, empty-state | S04, S14 |
| Participant Grid Item | speaking, listening, host, self | default, speaking-ring, muted, disconnected | S05 |
| Gift Item | grid, preview, sending | default, selected, sending, sent-animation | S10 |
| Chip/Tag | filter, category, status | default, selected, disabled | S04, S07, S14 |
| Modal | bottom-sheet, center, full-screen | open, closing, closed, loading | S07, S10, S11, S15, S16 |
| Tab Bar | fixed (5), scrollable | active, inactive, badge | S04, S08, S13 |
| Navigation Bar | bottom (5), top (with back) | default, hidden (scroll) | All |
| Toggle | mic, speaker, follow, notifications | on, off, disabled, loading | S05, S06, S09, S12 |
| Slider | max listeners, volume | default, dragging, disabled | S07, S05 |
| List Item | notification, chat, room, user | default, pressed, unread, swipe-actions | S06, S13, S14 |
| Empty State | illustration, title, description, action | default, with-action | S04, S06, S13, S14 |
| Loading Skeleton | card, list, grid, avatar | pulsing, shimmer | S04, S05, S06, S13 |
| Toast / Snackbar | success, error, warning, info | show, dismiss, action | All |
| Bottom Sheet | drag-handle, scrollable, fixed-height | open, dragging, closed | S07, S10, S15 |

---

## Inferred Data Model

| Entity | Fields | Relationships | Evidence | Confidence |
|--------|--------|---------------|----------|------------|
| User | id, email, phone, sns_provider, sns_id, nickname, avatar_url, gender (M/F/O), date_of_birth, bio, coins_balance, followers_count, following_count, rooms_hosted_count, gifts_received_count, is_private, is_blocked, created_at, last_active_at | has_many Rooms, Messages, GiftsSent, GiftsReceived, Follows, Blocks | ToS (profile fields), Privacy (data collected), S03/S08/S09 | High |
| Room | id, host_id, title, cover_url, tags (json), privacy (public/friends/private), max_listeners, current_listeners, status (live/ended/scheduled), started_at, ended_at, created_at | belongs_to User (host), has_many Participants, Messages, Gifts | S04, S05, S07, Play Store screenshots | High |
| Participant | id, room_id, user_id, role (host/cohost/listener), is_speaking, is_muted, joined_at, left_at | belongs_to Room, User | S05 participant grid | High |
| Message | id, room_id (nullable), sender_id, recipient_id (nullable for 1:1), type (text/voice/gift/system), content (text/voice_url/gift_id), created_at | belongs_to Room (optional), User (sender), User (recipient for 1:1) | S05 chat sidebar, S06 chat, Privacy (content sharing) | High |
| Gift | id, name, icon_url, coin_price, animation_url, category, is_active | has_many GiftTransactions | S10 gift shop, Privacy (virtual items) | High |
| GiftTransaction | id, sender_id, recipient_id, gift_id, room_id (nullable), coins_spent, created_at | belongs_to User (sender), User (recipient), Gift, Room (optional) | S05/S06/S09 gift button, S10 | High |
| CoinPackage | id, name, coin_amount, price_usd, bonus_coins, platform_product_id (iOS/Android), is_active | — | S11 coin purchase | High |
| CoinTransaction | id, user_id, type (purchase/spend/refund/bonus), amount, related_id (package/gift/room), created_at | belongs_to User | S11 purchase history, S10 send gift | High |
| Follow | id, follower_id, following_id, status (pending/accepted/blocked), created_at | belongs_to User (follower), User (following) | S09 follow button, Privacy | High |
| Block | id, blocker_id, blocked_id, reason, created_at | belongs_to User (blocker), User (blocked) | S12 block list, S15 block toggle | High |
| Report | id, reporter_id, reported_id, room_id (nullable), reason (enum), description, status (pending/reviewed/resolved/dismissed), created_at | belongs_to User (reporter), User (reported), Room (optional) | S15 report modal, ToS moderation | High |
| Notification | id, user_id, type (follow/gift/mention/invite/system), title, body, data (json), is_read, created_at | belongs_to User | S13 notifications | High |

---

## Feature Matrix

| Feature | Area | Priority | Original | Clone | Notes |
|---------|------|----------|----------|-------|-------|
| Anonymous voice chat rooms | Core | must | yes | no | Real-time audio, WebRTC |
| Group mic (multiple speakers) | Core | must | yes | no | Host controls, speaking queue |
| Private 1-on-1 voice call | Core | must | yes | no | WebRTC P2P |
| Private 1-on-1 text chat | Core | must | yes | no | Messages, voice notes |
| Voice party rooms (themed) | Core | must | yes | no | Tags: Music, Games, Chill, Art... |
| Room creation (title, tags, privacy, cover) | Core | must | yes | no | Public/friends/private |
| Virtual gifts (send/receive) | Core | must | yes | no | Coin-based, animations |
| Coin purchase (IAP) | Monetization | must | yes | no | Google Play Billing / StoreKit |
| Coin wallet / balance | Monetization | must | yes | no | Transaction history |
| User profile (avatar, nickname, gender, DOB, bio) | Profile | must | yes | no | Editable, validation |
| Follow / unfollow users | Social | must | yes | no | Pending for private accounts |
| Block / report users | Safety | must | yes | no | Modal with reasons |
| Notifications (follow, gift, mention, invite) | Engagement | must | yes | no | Push + in-app |
| Search rooms / users / tags | Discovery | should | yes | no | Trending tags, recent searches |
| Nearby users (location-based) | Discovery | should | yes | no | Opt-in, coarse location |
| "Cozy Families" / local groups | Social | could | yes | no | Themed local communities |
| Talent shows / song sharing in rooms | Entertainment | could | yes | no | Host-managed activities |
| Ludo / mini-games in rooms | Entertainment | could | yes? | no | If separate feature |
| Daily check-in / login rewards | Retention | should | yes? | no | If exists |
| Level / XP system | Retention | could | yes? | no | If exists |
| Dark mode | UI | should | yes? | no | System preference |
| Multi-language (EN/ID) | i18n | should | yes | no | winkerchat.com/en, /id |
| Account deletion (GDPR compliant) | Compliance | must | yes | no | Data retention policy |
| Content moderation (auto + human) | Safety | must | yes | no | ToS: "advanced technology + team" |

---

## What Cannot Be Cloned (Skip Rows)

| Feature | Reason |
|---------|--------|
| Existing user network / community | Clean-room: features only, not the people |
| Licensed music catalog for song sharing | Copyrighted content — replace with royalty-free |
| Licensed sticker/emoji packs | Copyrighted — use open sets (Twemoji, OpenMoji) |
| Proprietary "smart pairing" algorithm | Trade secret — rebuild with open logic |
| Brand name "Winker", logo, icon | Trademark — replica-brand will rename |
| App Store / Play Store listings | Platform assets — replica-launch writes new |
| Partner integrations (specific SNS, payment gateways) | Contractual — use standard OAuth/Stripe |
| User-generated content (profiles, messages, room history) | User data — not ours to copy |
| Live moderation team / processes | Operational — not a feature |

---

## Size Estimate

| Metric | Count |
|--------|-------|
| Screens | 16 |
| Flows | 11 |
| Entities | 13 |
| Components | 18 |

**Hard Parts** (3):
1. **Real-time voice (WebRTC)** — signaling, TURN, audio processing, multi-speaker mixing
2. **In-app purchases + coin economy** — platform billing, receipt validation, fraud prevention
3. **Content moderation at scale** — auto-filter + human review pipeline, appeal flow

**Overall Size**: **L (a quarter)** — voice realtime + payments + moderation make this non-trivial. Rescope to M by dropping "nearby", "games", "families" initially.

---

## Next Step

Run `/replica-architect` to plan the stack, database schema, and API from this recon map.