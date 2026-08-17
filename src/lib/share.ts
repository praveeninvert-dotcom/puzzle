import { toPng } from 'html-to-image'

/**
 * Builds the shareable puzzle URL for a given UTC date. Falls back to
 * window.location.origin when NEXT_PUBLIC_APP_URL isn't set (e.g. local dev).
 */
export function encodePuzzleURL(date: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin
  return `${base}/?puzzle=${date}`
}

/**
 * Captures the completed canvas as a PNG data URL. Never throws — a failure
 * (cross-origin taint, unsupported browser, etc.) degrades the completion
 * card to text-only rather than crashing, per SECURITY-STANDARDS.md.
 */
export async function captureSceneImage(elementId: string): Promise<string | null> {
  try {
    const element = document.getElementById(elementId)
    if (!element) return null
    return await toPng(element, { cacheBust: true })
  } catch (err) {
    console.error('[captureSceneImage] Screenshot failed:', err)
    return null
  }
}
