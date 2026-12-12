/** A pixel trace inside a parent <svg>. When `on`, dots (electrons) march along it with CSS steps(). */
export function Wire({
  points,
  on,
  dim = false,
}: {
  points: readonly (readonly [number, number])[]
  on: boolean
  dim?: boolean
}) {
  const pts = points.map(([x, y]) => `${x + 0.5},${y + 0.5}`).join(' ')
  return (
    <g fill="none" shapeRendering="crispEdges">
      <polyline points={pts} stroke={on ? 'var(--c-d)' : 'var(--off)'} strokeWidth={1} opacity={dim ? 0.5 : 1} />
      {on && <polyline className="pxdots" points={pts} stroke="var(--accent)" strokeWidth={1} strokeDasharray="1 5" />}
    </g>
  )
}
