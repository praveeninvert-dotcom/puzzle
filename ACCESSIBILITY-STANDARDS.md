# Accessibility Standards — Kitbitz Puzzle
# WCAG 2.1 AA minimum. Drag-and-drop must have a keyboard fallback.

---

## Non-Negotiables
Every SVG piece has a meaningful aria-label ("Armchair — drag to canvas")
Every interactive element is keyboard navigable
Focus ring always visible — never outline: none without replacement
Color never the only way to convey state (locked ≠ just color change)
Text contrast ratio ≥ 4.5:1 normal, ≥ 3:1 large text
Page has a single h1 — the puzzle name
Completion card traps focus, returns focus to reset button on close
Snap events and completion announced to screen readers via aria-live
Skip-to-main-content link is first focusable element
Ghost outlines and reference scene are aria-hidden (decorative)

---

## Keyboard Fallback for Drag-and-Drop

Every tray piece must support keyboard placement via Enter:

```tsx
<button
  aria-label={`${piece.label} — press Enter to place in target position`}
  aria-pressed={state === 'locked'}
  aria-disabled={state === 'locked'}
  onKeyDown={(e) => {
    if ((e.key === 'Enter' || e.key === ' ') && state !== 'locked') {
      e.preventDefault()
      onKeyboardPlace(piece.id)  // Snaps directly to target, triggers entrance animation
    }
  }}
  {...listeners}
  {...attributes}
>
  <div dangerouslySetInnerHTML={{ __html: svgMarkup }} />
</button>
```

After keyboard placement, focus moves to the next unplaced tray piece automatically. This must be handled explicitly — don't rely on browser-default focus behavior after removing the focused element from the DOM, which is inconsistent across browsers (observed directly: after `blur()`-then-remove, some browsers resume sequential Tab navigation from the removed element's former position rather than the top of the document, silently skipping pieces).

Implemented in `PiecesTray`: a `useEffect` watches the tray piece count, and when it drops (a piece just locked or was picked up), it calls `.focus()` on the first remaining tray button.

---

## ARIA Roles and Labels

### Canvas Region
```tsx
<div role="region" aria-label="Puzzle canvas — drop furniture pieces here" id="puzzle-canvas">
  <div aria-hidden="true">{/* Ghost outlines — decorative */}</div>
  {lockedPieces.map(piece => (
    <div key={piece.id} aria-label={`${piece.label} — placed`} role="img" />
  ))}
</div>
```

### Reference Scene
```tsx
<figure aria-label="Target room — arrange your pieces to match this">
  <div aria-hidden="true">{/* All pieces decorative */}</div>
  <figcaption className="sr-only">
    The target arrangement shows: {pieces.map(p => p.label).join(', ')}
  </figcaption>
</figure>
```

### Tray
```tsx
<section aria-label="Piece tray — drag or press Enter to place pieces">
  <h2 className="sr-only">Available pieces</h2>
</section>
```

### Timer
```tsx
<div role="timer" aria-label={`Elapsed time: ${formattedTime}`} aria-live="off">
  {formattedTime}
</div>
```

### Snap Announcement
```tsx
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {snapAnnouncement}  {/* e.g., "Armchair placed. 3 of 5 pieces in position." */}
</div>
```

### Completion Card
```tsx
<div role="dialog" aria-modal="true" aria-labelledby="completion-title" aria-describedby="completion-desc">
  <h2 id="completion-title">Room complete!</h2>
  <p id="completion-desc">You finished in {formattedTime}. {streak > 0 ? `${streak}-day streak.` : ''}</p>
  <button autoFocus onClick={handleCopyLink}>Copy link</button>
  <button onClick={handleReset}>Play again</button>
</div>
```

---

## Skip to Content

```tsx

  href="#puzzle-canvas"
  className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-surface-1 focus:text-text-primary focus:rounded-lg focus:ring-2 focus:ring-purple focus:shadow-md"
>
  Skip to puzzle
</a>
```

---

## Contrast Checklist

--color-text-primary (#1a1410) on --color-bg (#f5f0eb) → verify ≥ 4.5:1
--color-text-secondary (#6b5f56) on --color-bg (#f5f0eb) → verify ≥ 4.5:1
white on --color-purple (#5a3d8a) → verify ≥ 4.5:1
--color-success (#2d7a4f) on --color-success-bg (#e6f4ed) → verify ≥ 4.5:1
--color-error (#c0392b) on --color-error-bg (#fdecea) → verify ≥ 4.5:1


---

## Manual A11y Testing

There is no automated E2E or axe-core runner in this project — accessibility is verified by hand in a real browser. Before marking a phase complete, run the relevant checklist in TESTING-STANDARDS.md's Manual Testing Protocol, which covers:

- An axe DevTools (or equivalent) scan at initial load, mid-game (one piece placed via keyboard), and — once built — the completion-card state
- A full keyboard-only play-through (Tab to first piece, Enter to place, focus auto-advancing to the next unplaced piece)
- A VoiceOver (or equivalent screen reader) spot-check of the skip link, tray piece labels, and `aria-live` snap announcements
- The contrast checklist above, spot-checked in devtools

---

## Phase Sign-off A11y Requirements

□ axe-core scan passes — initial, mid-game, completion states
□ Keyboard-only play: Tab to piece → Enter to place → all pieces completable
□ Focus ring visible on all tray pieces, canvas region, completion buttons
□ Snap events announced via aria-live
□ Completion card focus trap works
□ Escape on completion card returns focus to canvas
□ Contrast verified for all text + interactive elements
□ Reference scene aria-hidden
□ Ghost outlines aria-hidden
□ Timer role="timer", aria-live="off"
□ VoiceOver spot-check on full play-through