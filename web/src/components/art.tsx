import type { ReactNode } from 'react'

/**
 * Decorative illustrations (tools, a house, plants) drawn as inline SVG in the app palette.
 * They are purely visual, so every SVG is hidden from assistive technology.
 */

const STEEL = '#cfd8e1'
const STEEL_DARK = '#8fa1b3'
const WOOD = '#d99a56'
const WOOD_DARK = '#b97a3c'
const TEAL = '#1f6f8b'
const TEAL_DARK = '#155569'
const NAVY = '#0f3f50'
const MINT = '#2a9d8f'
const AMBER = '#f2b45a'
const SKY = '#e8f4f8'
const CORAL = '#ef8a7a'

type ArtProps = { className?: string }

const decorative = { 'aria-hidden': true, focusable: false } as const

// Tool shapes are drawn in a 64 x 64 box so they can be placed, scaled and rotated freely.

const Wrench = () => (
  <g>
    <rect x="28" y="22" width="8" height="38" rx="4" fill={STEEL} />
    <path d="M28 2.69A12 12 0 1 0 36 2.69V11H28Z" fill={STEEL} />
    <rect x="30.5" y="28" width="2.5" height="26" rx="1.25" fill="#fff" opacity=".55" />
    <circle cx="32" cy="55" r="2" fill={STEEL_DARK} />
  </g>
)

const Hammer = () => (
  <g>
    <rect x="29" y="12" width="6" height="48" rx="3" fill={WOOD} />
    <rect x="30.5" y="18" width="1.8" height="38" rx=".9" fill="#fff" opacity=".35" />
    <path d="M14 5h28a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H14z" fill={STEEL} />
    <path d="M14 5C8 5 4 9 2 14c4-1 8 0 12 3z" fill={STEEL_DARK} />
    <rect x="18" y="8" width="20" height="2.5" rx="1.25" fill="#fff" opacity=".55" />
  </g>
)

const Roller = () => (
  <g>
    <rect x="6" y="6" width="42" height="18" rx="6" fill={AMBER} />
    <rect x="10" y="9" width="34" height="4" rx="2" fill="#fff" opacity=".45" />
    <path
      d="M48 15h5a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H33v7"
      fill="none"
      stroke={STEEL_DARK}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="28.5" y="36" width="9" height="24" rx="4.5" fill={MINT} />
    <rect x="31" y="40" width="2" height="14" rx="1" fill="#fff" opacity=".45" />
  </g>
)

const Bucket = () => (
  <g>
    <path d="M12 24c0-20 40-20 40 0" fill="none" stroke={STEEL_DARK} strokeWidth="2.5" strokeLinecap="round" />
    <path d="M10 22h44l-4.5 34.5A4 4 0 0 1 45.5 60h-27a4 4 0 0 1-4-3.5z" fill="#fff" />
    <path d="M11.2 31H52.8L51.9 38H12.1z" fill={AMBER} />
    <ellipse cx="32" cy="22" rx="22" ry="5" fill={STEEL} />
    <ellipse cx="32" cy="22" rx="18" ry="3.5" fill={MINT} />
    <path d="M17 24v9a2.5 2.5 0 0 0 5 0v-9z" fill={MINT} />
  </g>
)

const Plant = () => (
  <g>
    <g transform="rotate(-38 32 44)">
      <ellipse cx="32" cy="27" rx="6" ry="16" fill={MINT} />
    </g>
    <g transform="rotate(38 32 44)">
      <ellipse cx="32" cy="27" rx="6" ry="16" fill="#38b2a2" />
    </g>
    <ellipse cx="32" cy="24" rx="6.5" ry="18" fill="#23877b" />
    <path d="M18 44h28l-3.5 15a3 3 0 0 1-3 2.3H24.5a3 3 0 0 1-3-2.3z" fill={WOOD_DARK} />
    <rect x="16" y="41" width="32" height="6" rx="3" fill={WOOD} />
  </g>
)

const Spray = () => (
  <g>
    <rect x="17" y="26" width="30" height="34" rx="8" fill="#fff" />
    <path d="M17 44h30v8a8 8 0 0 1-8 8H25a8 8 0 0 1-8-8z" fill="#bfe8e2" />
    <rect x="22" y="32" width="20" height="10" rx="3" fill={MINT} />
    <rect x="26" y="18" width="12" height="10" rx="2" fill={STEEL} />
    <path d="M24 6h18a4 4 0 0 1 4 4v8H24z" fill={TEAL_DARK} />
    <rect x="12" y="8" width="14" height="5" rx="2.5" fill={TEAL_DARK} />
    <path d="M46 14c6 1 8 5 8 11l-5 1c0-4-1-6-4-7z" fill={TEAL_DARK} />
  </g>
)

const Sparkle = ({ x, y, scale = 1, fill = '#fff' }: { x: number; y: number; scale?: number; fill?: string }) => (
  <path
    transform={`translate(${x} ${y}) scale(${scale})`}
    d="M0-9C1.2-3 3-1.2 9 0 3 1.2 1.2 3 0 9-1.2 3-3 1.2-9 0-3-1.2-1.2-3 0-9z"
    fill={fill}
  />
)

type PlacedProps = { x: number; y: number; size: number; angle?: number; children: ReactNode }

/** Puts a 64 x 64 shape at (x, y), scaled to `size` and rotated about its centre. */
const Placed = ({ x, y, size, angle = 0, children }: PlacedProps) => (
  <g transform={`translate(${x} ${y}) rotate(${angle} ${size / 2} ${size / 2}) scale(${size / 64})`}>{children}</g>
)

/** Rounded app mark: a house with a spark. */
export const BrandMark = ({ className }: ArtProps) => (
  <svg viewBox="0 0 64 64" className={className} {...decorative}>
    <rect width="64" height="64" rx="16" fill={TEAL} />
    <path d="M32 11 8 31h8v19a3 3 0 0 0 3 3h26a3 3 0 0 0 3-3V31h8z" fill="#fff" />
    <rect x="27" y="37" width="10" height="16" rx="2" fill={TEAL} />
    <Sparkle x={50} y={15} scale={0.9} fill={AMBER} />
  </svg>
)

/** Large hero scene for the sign-in and registration pages (drawn for a dark teal background). */
export const ToolsScene = ({ className }: ArtProps) => (
  <svg viewBox="0 0 480 360" className={className} {...decorative}>
    <circle cx="240" cy="190" r="165" fill="#fff" opacity=".09" />
    <circle cx="420" cy="70" r="46" fill="#fff" opacity=".1" />
    <circle cx="52" cy="300" r="52" fill="#fff" opacity=".08" />

    <Sparkle x={96} y={46} />
    <Sparkle x={394} y={32} scale={1.3} />
    <Sparkle x={40} y={180} scale={0.8} />
    <Sparkle x={452} y={238} />
    <Sparkle x={300} y={26} scale={0.7} fill={AMBER} />
    <Sparkle x={180} y={30} scale={0.6} fill={AMBER} />

    <Placed x={18} y={58} size={112} angle={-28}>
      <Hammer />
    </Placed>
    <Placed x={352} y={64} size={112} angle={28}>
      <Wrench />
    </Placed>

    <ellipse cx="240" cy="304" rx="215" ry="13" fill="#0b2f3c" opacity=".25" />

    <rect x="290" y="82" width="22" height="50" rx="3" fill={TEAL_DARK} />
    <rect x="150" y="150" width="180" height="150" rx="8" fill="#fff" />
    <path d="M128 162 240 64 352 162z" fill={NAVY} stroke={NAVY} strokeWidth="10" strokeLinejoin="round" />
    <path d="M152 150 240 74 328 150" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".18" />

    <rect x="222" y="206" width="36" height="94" rx="5" fill={AMBER} />
    <circle cx="250" cy="256" r="3" fill="#fff" />
    <rect x="228" y="214" width="24" height="22" rx="3" fill="#fff" opacity=".35" />

    {[168, 268].map((x) => (
      <g key={x}>
        <rect x={x} y="172" width="44" height="44" rx="5" fill={SKY} stroke={TEAL_DARK} strokeWidth="3" />
        <path d={`M${x + 22} 172v44M${x} 194h44`} stroke={TEAL_DARK} strokeWidth="2" />
        <rect x={x - 4} y="219" width="52" height="9" rx="3" fill={WOOD_DARK} />
        <circle cx={x + 6} cy="216" r="4.5" fill={CORAL} />
        <circle cx={x + 18} cy="214" r="4.5" fill={AMBER} />
        <circle cx={x + 30} cy="216" r="4.5" fill={CORAL} />
        <circle cx={x + 40} cy="214" r="4" fill={AMBER} />
      </g>
    ))}

    <Placed x={14} y={214} size={88}>
      <Plant />
    </Placed>
    <Placed x={84} y={225} size={80}>
      <Bucket />
    </Placed>
    <Placed x={284} y={229} size={76}>
      <Spray />
    </Placed>
    <Placed x={358} y={206} size={100}>
      <Roller />
    </Placed>
  </svg>
)

/** Wide, short strip of tools for narrow screens (drawn for a dark teal background). */
export const ToolsBanner = ({ className }: ArtProps) => (
  <svg viewBox="0 0 384 112" preserveAspectRatio="xMidYMid slice" className={className} {...decorative}>
    <circle cx="330" cy="20" r="34" fill="#fff" opacity=".09" />
    <circle cx="40" cy="104" r="40" fill="#fff" opacity=".07" />
    <Sparkle x={26} y={22} scale={0.8} />
    <Sparkle x={176} y={16} scale={0.6} fill={AMBER} />
    <Sparkle x={352} y={72} scale={0.7} />
    <ellipse cx="192" cy="98" rx="178" ry="7" fill="#0b2f3c" opacity=".25" />
    <Placed x={12} y={36} size={60}>
      <Plant />
    </Placed>
    <Placed x={70} y={38} size={58}>
      <Bucket />
    </Placed>
    <Placed x={128} y={30} size={62} angle={16}>
      <Hammer />
    </Placed>
    <Placed x={188} y={30} size={62} angle={-16}>
      <Wrench />
    </Placed>
    <Placed x={250} y={38} size={58}>
      <Spray />
    </Placed>
    <Placed x={308} y={36} size={62}>
      <Roller />
    </Placed>
  </svg>
)

/** Small toolbox picture for empty states (drawn for a white background). */
export const EmptyArt = ({ className }: ArtProps) => (
  <svg viewBox="0 0 200 130" className={className} {...decorative}>
    <ellipse cx="100" cy="116" rx="72" ry="8" fill={TEAL} opacity=".08" />
    <Sparkle x={30} y={36} scale={0.9} fill={AMBER} />
    <Sparkle x={172} y={26} scale={0.7} fill={TEAL} />
    <Sparkle x={166} y={84} scale={0.5} fill={AMBER} />

    <Placed x={40} y={4} size={76} angle={-20}>
      <Hammer />
    </Placed>
    <Placed x={86} y={2} size={76} angle={18}>
      <Wrench />
    </Placed>

    <path d="M82 62v-9a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v9" fill="none" stroke={TEAL_DARK} strokeWidth="5" strokeLinecap="round" />
    <rect x="44" y="60" width="112" height="52" rx="8" fill={TEAL} />
    <rect x="44" y="60" width="112" height="17" rx="8" fill={TEAL_DARK} />
    <rect x="90" y="68" width="20" height="14" rx="3" fill={AMBER} />
    {[56, 144].map((x) => (
      <circle key={x} cx={x} cy="98" r="2.5" fill="#fff" opacity=".55" />
    ))}
  </svg>
)
