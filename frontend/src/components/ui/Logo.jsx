/**
 * RMS logo: a serving cloche on a plate line, in a flat square tile.
 * Colours come from the theme tokens (with fallbacks for the print window,
 * which has no stylesheet), so the mark follows the light and dark themes.
 * Keep in sync with frontend/public/favicon.svg and logo.svg.
 *
 * inverse: white tile with a blue cloche, for use on a primary-coloured panel.
 */
export function LogoMark({ size = 40, inverse = false, className = "" }) {
  const tile = { fill: inverse ? "#ffffff" : "var(--color-primary, #1a5fb4)" }
  const glyph = { fill: inverse ? "var(--color-primary-dark, #144a8f)" : "var(--color-text-invert, #ffffff)" }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="RMS"
      className={className}
    >
      <rect width="64" height="64" rx="6" style={tile} />
      <circle cx="32" cy="17" r="3.5" style={glyph} />
      <path d="M14 42a18 18 0 0 1 36 0z" style={glyph} />
      <rect x="9" y="45.5" width="46" height="5" rx="1" style={{ ...glyph, opacity: 0.6 }} />
    </svg>
  )
}

/**
 * Mark plus the "RMS" wordmark. The wordmark inherits its colour from the
 * parent (currentColor), so it follows the light and dark themes.
 */
export function Logo({ size = 40, inverse = false, markClassName = "", wordmarkClassName = "", className = "" }) {
  return (
    <span className={`inline-flex items-center gap-[0.25em] ${className}`} style={{ fontSize: size }}>
      <LogoMark size={size} inverse={inverse} className={markClassName} />
      <svg
        height={size * (38 / 64)}
        viewBox="82 13 91 38"
        fill="none"
        aria-hidden="true"
        className={wordmarkClassName}
      >
        <g stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M87.5 48V16h11a8 8 0 0 1 0 16h-11M98.5 32l7.5 16" />
          <path d="M119 48V16l10.5 17.5L140 16v32" />
          <path d="M167.93 20A8 8 0 1 0 161 32A8 8 0 1 1 154.07 44" />
        </g>
      </svg>
    </span>
  )
}

export default Logo
