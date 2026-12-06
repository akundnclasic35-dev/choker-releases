# Component Specifications — Winker Clone

Generated from `replica/recon.md` component inventory. Each spec includes variants, sizes, states, tokens, accessibility, and screen references. Build these as primitives in isolation (Storybook or `/design` route) before any screen.

---

## 1. Button

**Variants**: `primary`, `secondary`, `ghost`, `danger`, `icon-only`
**Sizes**: `sm` (32px h), `md` (40px h), `lg` (48px h)
**States**: `default`, `hover`, `active`, `focus-visible` (2px ring, accent), `disabled`, `loading`
**Tokens**:
- `primary`: `bg-accent`, `text-on-accent`, `radius-md`, `font-sm/600`
- `secondary`: `bg-surface-elevated`, `text-text`, `border-border`, `radius-md`, `font-sm/500`
- `ghost`: `bg-transparent`, `text-text`, `radius-md`, `font-sm/500`
- `danger`: `bg-danger`, `text-text-inverse`, `radius-md`, `font-sm/600`
- `icon-only`: square, `p-2` (sm), `p-3` (md), `p-4` (lg)
**Accessibility**: Real `<button>` element. Visible focus ring (2px accent + 2px bg). Loading state keeps accessible label, shows spinner. Disabled removes from tab order.
**Used on**: All screens (S01–S16)

---

## 2. Input

**Variants**: `text`, `email`, `password`, `search`, `textarea`
**Sizes**: `sm` (32px h), `md` (40px h), `lg` (48px h) — textarea grows
**States**: `empty`, `filled`, `focus`, `error`, `disabled`, `placeholder`
**Tokens**: `bg-surface`, `border-input`, `border-border` (focus: `border-accent`), `text-text`, `placeholder:text-muted`, `radius-md`, `font-base/400`, `transition-fast`
**Accessibility**: Real `<input>` / `<textarea>` with associated `<label>`. Error state: `aria-invalid="true"`, `aria-describedby` points to error message. Focus ring matches button (2px accent + 2px bg). Password fields have show/hide toggle.
**Used on**: S02, S03, S07, S12, S14

---

## 3. Avatar

**Variants**: `small` (32px), `medium` (48px), `large` (80px), `editable` (overlay button)
**Sizes**: Fixed per variant
**States**: `loaded`, `empty` (placeholder initials/gradient), `uploading` (spinner overlay), `error` (fallback)
**Tokens**: `radius-full`, `object-cover`, `bg-accent-soft` (placeholder), `shadow-card` (large), `transition-fast`
**Accessibility**: `img` with `alt` = nickname or "User avatar". Empty state uses initials with sufficient contrast on gradient. Editable variant: button with `aria-label="Change avatar"`.
**Used on**: S03, S05, S06, S08, S09

---

## 4. Room Card

**Variants**: `default`, `featured` (larger, cover bleed), `live-indicator` (red pulse dot)
**Sizes**: Mobile: ~160×200; Tablet: ~200×250; Featured: full-width × 280
**States**: `default`, `pressed` (scale 0.98), `loading` (skeleton), `empty-state` (illustration + CTA)
**Tokens**: `bg-surface`, `radius-lg`, `shadow-card`, `overflow-hidden`, `transition-fast`. Cover: `aspect-video`, `object-cover`. Tags: `Chip/tag` variant `filter`. Listener count: `text-sm`, `text-muted`.
**Accessibility**: `article` with `aria-label="Room: {title}, {listenerCount} listeners, {tags}"`. Focus ring on entire card. Pressed state reduces scale.
**Used on**: S04, S14

---

## 5. Participant Grid Item

**Variants**: `speaking` (ring), `listening`, `host` (crown badge), `self` (blue ring)
**Sizes**: 64×64 (avatar) + label below; compact 48×48 (no label)
**States**: `default`, `speaking-ring` (animated glow), `muted` (mic slash overlay), `disconnected` (opacity-50 + warning icon)
**Tokens**: `Avatar` medium + `radius-full`. Speaking: `shadow-glow` (accent). Host: crown icon `text-warning`. Self: ring `border-2 border-accent`.
**Accessibility**: `div role="listitem"`, `aria-label="{nickname}, {role}, {speaking ? 'speaking' : 'listening'}"`. Speaking ring announced via `aria-live="polite"`.
**Used on**: S05

---

## 6. Gift Item

**Variants**: `grid` (shop), `preview` (modal, larger), `sending` (animating)
**Sizes**: Grid: 80×80; Preview: 120×120; Sending: full-screen animation
**States**: `default`, `selected` (ring + scale 1.05), `sending` (particle animation), `sent-animation` (burst, then checkmark)
**Tokens**: `bg-surface`, `radius-lg`, `shadow-card`. Selected: `border-2 border-accent`. Price badge: `bg-accent-soft`, `text-accent`, `radius-pill`, `text-xs/600`.
**Accessibility**: `button role="button"`, `aria-label="{giftName}, {coinPrice} coins"` — double to select, space/enter to send. Sending state: `aria-busy="true"`, animation respects `prefers-reduced-motion`.
**Used on**: S10

---

## 7. Chip / Tag

**Variants**: `filter` (room tags, selectable), `category` (gift category), `status` (live, private, friends)
**Sizes**: `sm` (24px h), `md` (28px h), `lg` (32px h)
**States**: `default`, `selected` (filter only), `disabled`
**Tokens**: `radius-pill`, `font-sm/500`.
- `filter` default: `bg-surface-elevated`, `text-text`, `border-border`; selected: `bg-accent`, `text-on-accent`
- `category`: `bg-accent-soft`, `text-accent`
- `status live`: `bg-danger-soft`, `text-danger`, pulse animation; `private`: `bg-warning-soft`, `text-warning`; `friends`: `bg-success-soft`, `text-success`
**Accessibility**: `filter` variant: `role="button"`, `aria-pressed` for selected. `status`: `span` with `aria-label`.
**Used on**: S04, S07, S14

---

## 8. Modal

**Variants**: `bottom-sheet` (drag handle, 50%/90% snap), `center` (centered, max-w-md), `full-screen` (onboarding, create room)
**Sizes**: Bottom sheet: `max-h-[85vh]`; Center: `max-w-md` (384px), `max-h-[90vh]`; Full: 100vw × 100vh
**States**: `open` (animate in), `closing` (animate out), `closed`, `loading` (content spinner)
**Tokens**: `bg-surface`, `radius-xl` (top only for bottom-sheet), `shadow-pop`. Overlay: `bg-black/60`, `backdrop-blur-sm`. Focus trap inside. Close on ESC, click overlay (bottom-sheet: drag down).
**Accessibility**: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` = title id. Focus moves to first focusable on open, returns to trigger on close. Focus trap (Tab cycles inside).
**Used on**: S07, S10, S11, S15, S16

---

## 9. Tab Bar

**Variants**: `fixed` (5 tabs, always visible), `scrollable` (overflow-x, scroll-snap)
**Sizes**: Height: `var(--layout-tab-bar-height)` (84px). Icon: 24×24. Label: `text-xs/500`.
**States**: `active` (accent color, scale 1.1 icon), `inactive` (text-muted), `badge` (notification count, `bg-danger`, `text-on-accent`, `radius-pill`, min-w-5)
**Tokens**: `bg-surface`, `border-t border-border`, `flex`, `items-center`, `justify-around`. Active: `text-accent`. Inactive: `text-text-muted`.
**Accessibility**: `role="tablist"`, each tab `role="tab"`, `aria-selected`, `aria-controls` = panel id. Panels `role="tabpanel"`, `aria-labelledby`. Keyboard: Left/Right arrows switch, Home/End jump.
**Used on**: S04, S08, S13

---

## 10. Navigation Bar

**Variants**: `bottom` (5 items, matches Tab Bar), `top` (with back button, title, actions)
**Sizes**: Bottom: 84px (same as Tab Bar). Top: `var(--layout-header-height)` (56px).
**States**: `default`, `hidden` (scroll down), `scrolled` (shadow-card, bg-surface/80 blur)
**Tokens**: `bg-surface`, `border-t border-border` (bottom) / `border-b border-border` (top). Top: `flex items-center justify-between px-4`. Back button: `icon-only` variant `ghost`.
**Accessibility**: Bottom: same as Tab Bar. Top: `<header role="banner">`, back button `aria-label="Back"`. Hidden on scroll down, shows on scroll up.
**Used on**: All screens

---

## 11. Toggle

**Variants**: `mic`, `speaker`, `follow`, `notifications`
**Sizes**: `md` (40×40 touch target), `lg` (48×48)
**States**: `on`, `off`, `disabled`, `loading` (spinner, keeps state)
**Tokens**: `radius-md` (toggle track), `radius-full` (thumb), `transition-base`.
- `on`: `bg-accent`, thumb `translate-x-full`
- `off`: `bg-border`, thumb `translate-x-0`
- `disabled`: `opacity-50`, `cursor-not-allowed`
**Accessibility**: Real `<input type="checkbox" role="switch">` with `aria-checked`. Label via `aria-label` or associated text. Focus ring on track. Loading: `aria-busy="true"`.
**Used on**: S05, S06, S09, S12

---

## 12. Slider

**Variants**: `max-listeners` (create room), `volume` (voice room)
**Sizes**: Track height: 4px. Thumb: 20×20. Touch target: 44×44 (thumb + invisible area)
**States**: `default`, `dragging` (thumb scale 1.2, accent glow), `disabled`
**Tokens**: `bg-border` (track), `bg-accent` (filled track), `bg-accent` (thumb), `shadow-glow-subtle` (thumb dragging), `radius-full`, `transition-fast`.
**Accessibility**: `<input type="range">` with `aria-label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`. Step announced. Keyboard: Left/Right arrows. Focus ring on thumb.
**Used on**: S07, S05

---

## 13. List Item

**Variants**: `notification`, `chat`, `room`, `user`
**Sizes**: Height: 56–72px (notification/chat), 64–80px (room), 72px (user)
**States**: `default`, `pressed` (bg-surface-elevated), `unread` (accent dot left), `swipe-actions` (reveal trailing actions)
**Tokens**: `flex items-center gap-4 px-4 py-3`, `border-b border-border/50`. Unread: `border-l-2 border-accent`. Avatar left, content middle, meta/actions right.
**Accessibility**: `role="listitem"` inside `role="list"`. `aria-label` summarizes (e.g., "Notification: John followed you, 2m ago"). Swipe actions: `aria-label="Actions for {item}"`, keyboard accessible via context menu.
**Used on**: S06, S13, S14

---

## 14. Empty State

**Variants**: `illustration` (SVG + title + description + action), `with-action` (CTA button)
**Sizes**: Full container, centered. Illustration: 120×120 to 200×200.
**States**: `default`, `with-action`
**Tokens**: `flex flex-col items-center justify-center py-10`, `text-center`. Illustration: `text-text-muted/50`. Title: `text-xl/600`, `text-text`. Description: `text-sm`, `text-text-muted`, `max-w-xs`. Action: `Button` primary `md`.
**Accessibility**: Illustration `aria-hidden="true"` (decorative). Title as heading (`h2` or `h3`). Action button focusable.
**Used on**: S04, S06, S13, S14

---

## 15. Loading Skeleton

**Variants**: `card` (room card), `list` (chat/message), `grid` (gift shop), `avatar`
**Sizes**: Match the component they represent
**States**: `pulsing` (opacity animation), `shimmer` (gradient sweep)
**Tokens**: `bg-surface-elevated`, `radius-md` (card/grid), `radius-full` (avatar), `animate-pulse` or `animate-shimmer`.
**Accessibility**: `aria-hidden="true"`, `role="status"`, `aria-label="Loading"` on container. Reduce motion: static.
**Used on**: S04, S05, S06, S13

---

## 16. Toast / Snackbar

**Variants**: `success`, `error`, `warning`, `info`
**Sizes**: `md` (max-w-sm, 320px), `lg` (max-w-md, 384px)
**States**: `show` (slide up + fade), `dismiss` (slide down + fade), `action` (button on right)
**Tokens**: `bg-surface-elevated`, `border-l-4` (accent: success, danger, warning, accent), `radius-md`, `shadow-pop`, `p-4`, `gap-3`, `flex items-center`. Action: `Button` ghost `sm`.
**Accessibility**: `role="alert"` (error/warning), `role="status"` (success/info). `aria-live="polite"`. Auto-dismiss after 4s (configurable). Action button focusable. Respect `prefers-reduced-motion`.
**Used on**: All screens

---

## 17. Bottom Sheet

**Variants**: `drag-handle` (always), `scrollable` (content > 50vh), `fixed-height` (confirmation)
**Sizes**: Snap points: 50vh, 90vh, full. Min height: 200px. Handle: 36×5px, `radius-full`, `bg-border`.
**States**: `open` (spring up), `dragging` (follows finger), `closed` (spring down)
**Tokens**: `bg-surface`, `radius-xl` (top), `shadow-pop`, `overflow-hidden`. Content: `p-4`, `max-h-[85vh]`, `overflow-y-auto`.
**Accessibility**: `role="dialog"`, `aria-modal="true"`. Drag handle `role="slider"`, `aria-label="Resize sheet"`, `aria-valuemin="50"`, `aria-valuemax="90"`, `aria-valuenow`. ESC closes. Focus trap.
**Used on**: S07, S10, S15

---

## 18. Voice Note Recorder

**Variants**: `inline` (chat input area), `full` (dedicated screen)
**Sizes**: Inline: 40px h expandable. Full: modal height.
**States**: `idle` (mic button), `recording` (waveform, timer, cancel/send), `preview` (playback, trim, send), `sending`
**Tokens**: `bg-surface`, `radius-md` (inline), `radius-xl` (full). Recording: `bg-danger-soft`, `text-danger`, pulse animation. Waveform: `bg-accent`, bars animate.
**Accessibility**: `role="button"`, `aria-label="Record voice message"` (idle), `aria-label="Recording, {duration}s, tap to stop"` (recording). Timer `aria-live="polite"`. Preview: audio player controls. Respects `prefers-reduced-motion` for waveform.
**Used on**: S06

---

## Build Order (Primitives First)

1. **Button** — used everywhere
2. **Input** — forms
3. **Avatar** — profiles, rooms, chat
4. **Chip/Tag** — tags, filters
5. **Toggle** — mic, speaker, follow
6. **Toast/Snackbar** — feedback
7. **Loading Skeleton** — perceived performance
8. **Empty State** — fallback UI
9. **Modal** — overlays
10. **Bottom Sheet** — mobile-first overlays
11. **Tab Bar / Nav Bar** — shell
12. **Room Card** — discovery
13. **Participant Grid Item** — voice room
14. **Gift Item** — shop
15. **List Item** — chat, notifications
16. **Slider** — room settings, volume
17. **Voice Note Recorder** — chat
18. **Slider** — room settings, volume

---

## Contrast Verification

All token pairs in `tokens.json` pass WCAG AA (4.5:1 body, 3:1 large/UI). Run:
```bash
python3 contrast.py replica/design/tokens.json
```
Must show 0 failures before building components.

---

## Next Step

Build primitives in isolation at `/design` route or Storybook. Screenshot each. Then `/replica-build` for vertical slice: Auth → Join Room → Speak → Gift → Chat.