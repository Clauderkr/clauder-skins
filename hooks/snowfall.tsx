import type { ClientSurface } from 'claude-code'

type Flake = readonly [x: number, land: number, size: number, speed: number, sway: number, start: number]
type Props = { flakes: readonly Flake[]; height: number; scale: number; cell: number; row: number }

const FRAME = 50 // milliseconds
const REST = 1.6 // seconds a flake lies on the snow before it has melted into it
const COLORS = ['#c3c8ea', '#dfe2f7', '#ffffff']

/** Flakes that drift down onto the snow on the message box, lie there a moment and melt in. */
export default function Snowfall(props: Props, surface: ClientSurface<number>) {
  const { Box } = surface.elements

  if (surface.state === undefined) {
    let frame = 0
    surface.setState(frame) // so that the clock is started once only
    surface.every(FRAME, () => {
      if (surface.isWindowFocused && !surface.isMotionReduced) {
        frame += 1
        surface.setState(frame)
      }
    })
  }

  if (surface.isMotionReduced) {
    return <Box />
  }
  const seconds = ((surface.state ?? 0) * FRAME) / 1000

  return (
    <Box width="100%" height="100%">
      {props.flakes.flatMap(([x, land, size, speed, sway, start]) => {
        const fall = (props.height - land - 4) / speed
        const now = (seconds + start * (fall + REST)) % (fall + REST)
        const left = Math.max(0, 1 - now / fall) // how much of the way down is left
        // It grows in at the top and shrinks away once it has landed.
        const grown = Math.min(1, now / 1.2) * Math.min(1, (fall + REST - now) / (REST * 0.6))
        const d = size * grown

        if (d < 0.3) {
          return []
        }
        const cx = x * props.scale + Math.sin(left * 5 + start * 6) * sway * Math.min(1, left * 3)
        const cy = land + left * (props.height - land - 4)
        const color = COLORS[size < 2 ? 0 : size < 2.5 ? 1 : 2]

        // Two crossed bars read as a round dot at this size.
        return [
          [d, d * 0.6],
          [d * 0.6, d],
        ].map(([wide = 0, tall = 0]) => (
          <Box position="absolute" left={(cx - wide / 2) / props.cell} bottom={(cy - tall / 2) / props.row} width={wide / props.cell} height={tall / props.row} backgroundColor={color} />
        ))
      })}
    </Box>
  )
}
