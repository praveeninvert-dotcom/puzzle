md
# Design System — Kitbitz Puzzle
# No shadcn/ui. Raw Tailwind + custom components.
# Brand feel: warm, tactile, cozy. Match the hand-drawn Kitbitz illustration energy.

---

## No shadcn/ui

This is a game, not a form-heavy web app. shadcn/ui is not installed.
All components are custom-built with raw Tailwind CSS.
Do not install or import shadcn/ui components.

---

## Color Tokens

Define in `src/app/globals.css` as CSS custom properties. Never hardcode hex values in components.

```css
:root {
  /* Brand */
  --color-purple:         #5a3d8a;
  --color-purple-light:   #7c5cb8;
  --color-purple-muted:   #e8e0f5;

  /* Surface */
  --color-bg:             #f5f0eb;
  --color-surface-1:      #ffffff;
  --color-surface-2:      #f0ebe4;

  /* Text */
  --color-text-primary:   #1a1410;
  --color-text-secondary: #6b5f56;
  --color-text-muted:     #9e8f84;

  /* Semantic */
  --color-success:        #2d7a4f;
  --color-success-bg:     #e6f4ed;
  --color-error:          #c0392b;
  --color-error-bg:       #fdecea;

  /* Puzzle UI */
  --color-ghost:          rgba(90, 61, 138, 0.18);
  --color-ghost-border:   rgba(90, 61, 138, 0.40);
  --color-snap-flash:     rgba(90, 61, 138, 0.60);

  /* Border */
  --color-border:         #ddd5cb;
  --color-border-subtle:  #ece6e0;

  /* Focus ring */
  --color-ring:           #5a3d8a;
}
```

Extend Tailwind config to expose tokens as utility classes:
```javascript
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      purple: 'var(--color-purple)',
      'purple-light': 'var(--color-purple-light)',
      'purple-muted': 'var(--color-purple-muted)',
      bg: 'var(--color-bg)',
      'surface-1': 'var(--color-surface-1)',
      'surface-2': 'var(--color-surface-2)',
      'text-primary': 'var(--color-text-primary)',
      'text-secondary': 'var(--color-text-secondary)',
      'text-muted': 'var(--color-text-muted)',
      border: 'var(--color-border)',
    }
  }
}
```

---

## Typography

Font: **Geist** (Next.js default).

```typescript
import { Geist } from 'next/font/google'
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
```

Scale:

text-xs 12px — Streak badge, metadata
text-sm 14px — Piece labels, timer, secondary UI
text-base 16px — Body, completion card text
text-lg 18px — Section labels
text-xl 20px — Completion card title
text-2xl 24px — Puzzle name heading


---

## Page Layout

```tsx
// Single-page layout — no header, no nav, no footer
<div className="min-h-screen bg-bg flex flex-col items-center justify-center px-4 py-6">
  <h1 className="text-2xl font-semibold text-text-primary mb-2">{level.name}</h1>
  <p className="text-sm text-text-secondary mb-6">Kitbitz Puzzle · {todayFormatted}</p>

  {/* Desktop: 3-column. Mobile: stacked. */}
  <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-4">
    <ReferenceScene />
    <PuzzleCanvas />
    <PiecesTray />
  </div>

  <TimerDisplay />
</div>
```

Canvas CSS:
```css
.puzzle-canvas {
  position: relative;
  width: 100%;
  aspect-ratio: 2 / 1;
  border-radius: 12px;
  overflow: hidden;
}
```

Tray CSS:
```css
.pieces-tray {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 8px;
  padding: 12px;
  background: var(--color-surface-1);
  border-radius: 12px;
  border: 1px solid var(--color-border);
}
```

---

## Component Rules

Every component must have:
1. Loading state — Skeleton div matching the component's shape
2. Error state — Friendly message + retry (for useKitbitz failures)
3. TypeScript — Fully typed props, zero `any`
4. aria-label — On every interactive element and meaningful region
5. className prop — Always accept for layout flexibility

---

## Key Component Patterns

### Ghost Outline (target position)
```tsx
<div
  className="absolute border-2 border-dashed rounded-sm pointer-events-none"
  style={{
    left: `${piece.target.x}%`,
    top: `${piece.target.y}%`,
    width: `${piece.target.w}%`,
    height: `${piece.target.h}%`,
    borderColor: 'var(--color-ghost-border)',
    backgroundColor: 'var(--color-ghost)',
    transform: 'translate(-50%, -50%)',
  }}
  aria-hidden="true"
/>
```

### Completion Card
```tsx
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="completion-title"
  className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-xl animate-fade-in"
>
  <div className="bg-surface-1 rounded-xl border border-border p-6 max-w-sm w-full mx-4 space-y-4">
    <h2 id="completion-title" className="text-xl font-semibold text-text-primary">
      Room complete 🎉
    </h2>
    {streak > 0 && (
      <p className="text-sm font-medium text-success bg-success-bg px-3 py-1 rounded-full inline-block">
        🔥 {streak}-day streak
      </p>
    )}
    <p className="text-3xl font-semibold text-purple">{formattedTime}</p>
  </div>
</div>
```

### Error State
```tsx
<div role="alert" className="flex flex-col items-center justify-center gap-3 p-8 text-center rounded-xl bg-error-bg border border-error/20">
  <p className="text-base font-medium text-error">Couldn't load puzzle assets</p>
  <p className="text-sm text-text-secondary">Check your connection and try again.</p>
  <button onClick={onRetry} className="px-4 py-2 text-sm rounded-lg bg-purple text-white hover:bg-purple-light transition-colors">
    Retry
  </button>
</div>
```

### Loading Skeleton
```tsx
<div className="animate-pulse rounded-xl bg-surface-2 w-full aspect-[2/1]" aria-hidden="true" />
```

---

## Animation System

All piece animations live in `styles/animations.css`. Do NOT use Tailwind `animate-*` for piece animations.

### Entrance Animations (on snap/lock)
```css
.anim-bounce-in  { animation: bounceIn 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }
.anim-settle     { animation: settle 0.35s ease-out both; }
.anim-drop-in    { animation: dropIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
.anim-slide-up   { animation: slideUp 0.3s ease-out both; }
.anim-spin-in    { animation: spinIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both; }

@keyframes bounceIn {
  0%   { transform: scale(0.6); opacity: 0; }
  60%  { transform: scale(1.08); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes settle {
  0%   { transform: translateY(-8px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
@keyframes dropIn {
  0%   { transform: translateY(-20px) scale(0.9); opacity: 0; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes slideUp {
  0%   { transform: translateY(12px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
@keyframes spinIn {
  0%   { transform: rotate(-15deg) scale(0.8); opacity: 0; }
  100% { transform: rotate(0deg) scale(1); opacity: 1; }
}
```

### Ambient Animations (on scene wake-up)
```css
.anim-sway       { animation: sway 3s ease-in-out infinite; }
.anim-breathe    { animation: breathe 4s ease-in-out infinite; }
.anim-pulse-soft { animation: pulseSoft 3.5s ease-in-out infinite; }
.anim-none       { animation: none; }

@keyframes sway {
  0%, 100% { transform: rotate(-2deg); }
  50%      { transform: rotate(2deg); }
}
@keyframes breathe {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.03); }
}
@keyframes pulseSoft {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.85; }
}
```

### UI Animations
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.animate-fade-in { animation: fadeIn 0.25s ease-out both; }
```

Animation timing rules:
- Entrance: 0.3–0.45s, spring/cubic-bezier
- Ambient: 3–5s, `infinite`, subtle
- UI: 0.15–0.25s, ease-out
- Never animate layout properties — transform + opacity only

---

## Responsive Breakpoints

Mobile (< 1024px) — stacked: reference → canvas → tray
Desktop (≥ 1024px) — 3-column: [reference | canvas | tray]


Test at: 375px (iPhone SE), 768px (iPad portrait), 1280px (laptop).

---

## Dark Mode

Not in v1. Warm palette is deliberately light-mode-first.
Do not add ThemeProvider or dark mode toggle.