# Security Standards — Kitbitz Puzzle
# No auth, no database. Security surface is minimal but real.

---

## What Actually Applies

1. **SVG injection** — inlining untrusted SVG from a third-party CDN
2. **Content Security Policy** — controlling what external resources load
3. **OG image route** — only API route; sanitize query params
4. **localStorage/sessionStorage** — validate on read
5. **Cross-origin SVG** — html-to-image CORS handling

---

## SVG Security

All SVGs must be normalized before `dangerouslySetInnerHTML`:

```typescript
// lib/utils/svg-normalize.ts
export function normalizeSVG(rawSVG: string): string {
  let clean = rawSVG
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '')

  clean = clean
    .replace(/<svg([^>]*)width="[^"]*"/, '<svg$1width="100%"')
    .replace(/<svg([^>]*)height="[^"]*"/, '<svg$1height="100%"')

  return clean
}
```

Rules:
- Never `dangerouslySetInnerHTML` raw or unprocessed SVG
- Kitbitz is trusted but normalize anyway — API responses could change

---

## Content Security Policy

```typescript
// next.config.ts
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://raw.githubusercontent.com",
      "connect-src 'self' https://kitbitz.art https://raw.githubusercontent.com",
      "font-src 'self' https://fonts.gstatic.com",
    ].join('; '),
  },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]
```

---

## OG Route Sanitization

```typescript
// app/api/og/route.tsx
const rawPuzzle = searchParams.get('puzzle') ?? ''
const rawTime = searchParams.get('time') ?? ''

const puzzle = /^\d{4}-\d{2}-\d{2}$/.test(rawPuzzle) ? rawPuzzle : 'today'
const time = /^\d{1,2}:\d{2}$/.test(rawTime) ? rawTime : null
// Never reflect raw user input into the OG image
```

---

## localStorage Read Safety

```typescript
export function getStreak(): StreakData {
  try {
    const raw = localStorage.getItem('kitbitz-streak')
    if (!raw) return DEFAULT_STREAK
    const parsed = JSON.parse(raw)
    if (
      typeof parsed.count !== 'number' ||
      parsed.count < 0 ||
      parsed.count > 10000 ||
      (parsed.lastPlayedDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(parsed.lastPlayedDate))
    ) {
      localStorage.removeItem('kitbitz-streak')
      return DEFAULT_STREAK
    }
    return parsed as StreakData
  } catch {
    return DEFAULT_STREAK
  }
}
```

---

## html-to-image Cross-Origin

```typescript
async function captureSceneImage(elementId: string): Promise<string | null> {
  try {
    const element = document.getElementById(elementId)
    if (!element) return null
    return await toPng(element, { cacheBust: true })
  } catch (err) {
    console.error('[captureSceneImage] Screenshot failed:', err)
    return null  // Completion card shows without preview — never crashes
  }
}
```

Inline SVG (via dangerouslySetInnerHTML) is same-origin by definition — no crossOrigin attribute needed.

---

## Security Checklist

```
□ All SVGs pass through normalizeSVG before dangerouslySetInnerHTML
□ OG route sanitizes all query params before use
□ CSP headers set and tested in browser devtools
□ localStorage reads wrapped in try/catch with shape validation
□ sessionStorage reads include basic sanity check
□ html-to-image wrapped in try/catch — failure degrades gracefully
□ No secrets in code, no .env committed
□ Error responses from OG route do not expose stack traces
```