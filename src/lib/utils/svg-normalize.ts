const SCRIPT_TAG_PATTERN = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi
const EVENT_HANDLER_PATTERN = /\son\w+\s*=\s*["'][^"']*["']/gi
const JAVASCRIPT_PROTOCOL_PATTERN = /javascript:/gi
const SVG_OPEN_TAG_PATTERN = /<svg[\s>]/i

const FALLBACK_SVG =
  '<svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="none"><rect width="100" height="100" rx="8" fill="var(--color-surface-2)" /></svg>'

/**
 * Strips scripts and inline event handlers from untrusted SVG markup and
 * forces width/height to 100% so pieces scale to their container. Kitbitz is
 * trusted, but its response shape could change, so we normalize regardless.
 */
export function normalizeSVG(rawSVG: string): string {
  if (!SVG_OPEN_TAG_PATTERN.test(rawSVG)) {
    return FALLBACK_SVG
  }

  let clean = rawSVG
    .replace(SCRIPT_TAG_PATTERN, '')
    .replace(EVENT_HANDLER_PATTERN, '')
    .replace(JAVASCRIPT_PROTOCOL_PATTERN, '')

  clean = clean.includes('width=')
    ? clean.replace(/<svg([^>]*)\swidth="[^"]*"/i, '<svg$1 width="100%"')
    : clean.replace(/<svg/i, '<svg width="100%"')

  clean = clean.includes('height=')
    ? clean.replace(/<svg([^>]*)\sheight="[^"]*"/i, '<svg$1 height="100%"')
    : clean.replace(/<svg/i, '<svg height="100%"')

  return clean
}
