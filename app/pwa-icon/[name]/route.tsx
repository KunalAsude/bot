import { emberIcon } from '@/lib/ember-icon'

const ICONS: Record<string, { side: number; dot: number }> = {
  '192': { side: 192, dot: 0.2 },
  '512': { side: 512, dot: 0.2 },
  maskable: { side: 512, dot: 0.14 },
}

export function generateStaticParams() {
  return Object.keys(ICONS).map((name) => ({ name }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const icon = ICONS[(await params).name]
  if (!icon) return new Response('Not found', { status: 404 })
  return emberIcon(icon.side, icon.dot)
}
