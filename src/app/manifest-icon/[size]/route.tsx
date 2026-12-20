import { markImage } from '@/lib/og'

const SIZES = {
  '192': { px: 192, pad: 22, scale: 0.78 },
  '512': { px: 512, pad: 60, scale: 0.78 },
  // Maskable icons crop to an 80% central circle, so keep the mark inside
  // the safe zone with generous dark bleed around it.
  maskable: { px: 512, pad: 46, scale: 0.62 },
} as const

type SizeKey = keyof typeof SIZES

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(SIZES).map((size) => ({ size }))
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/manifest-icon/[size]'>,
) {
  const { size } = await params
  if (!Object.hasOwn(SIZES, size)) return new Response(null, { status: 404 })
  const spec = SIZES[size as SizeKey]
  return markImage(spec.px, spec.pad, spec.scale)
}
