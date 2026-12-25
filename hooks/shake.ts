// How Clauder shakes the snow off, in seconds from the click. Each row is [when, right, down] in Clauder's own pixels.
// He ducks, sweeps his head with one arm and then the other, kicks each side's feet dry, shivers all over and hops.
// It plays like a sprite: ten poses a second, each held still, always on whole pixels.
type Move = readonly (readonly [at: number, x: number, y: number])[]

const LENGTH = 3.4
const TICK = 0.1
const LATER = 0.4 // the right side follows the left one

const TORSO: Move = [[0, 0, 0], [0.1, 0, 1], [0.2, 0, 1], [0.3, 1, 0], [0.5, 1, 0], [0.6, -1, 0], [0.9, -1, 0], [1, 1, 0], [1.2, 1, 0], [1.3, 0, 0], [2.2, 0, 0], [2.3, -2, 0], [2.4, 2, 0], [2.5, -2, 0], [2.6, 2, 0], [2.7, -1, 0], [2.8, 0, 1], [2.9, 0, 0], [3.1, 0, 0], [3.2, 0, 1], [3.3, 0, 0]]
const HOP: Move = [[0, 0, 0], [2.8, 0, 0], [2.9, 0, -3], [3, 0, -5], [3.1, 0, -3], [3.2, 0, 0]]
const SWEEP: Move = [[0, 0, 0], [0.1, 0, 1], [0.2, 0, 1], [0.3, 0, -6], [0.4, 2, -12], [0.5, 12, -12], [0.6, 8, -12], [0.7, 3, -12], [0.8, 0, -12], [0.9, 0, -6], [1, 0, 0]]
const FLAIL: Move = [[2.2, 0, 0], [2.3, 0, -3], [2.4, 0, 2], [2.5, 0, -3], [2.6, 0, 2], [2.7, 0, -1], [2.8, 0, 1], [2.9, 0, -4], [3, 0, -5], [3.1, 0, -4], [3.2, 0, 1], [3.3, 0, 0]]
const KICK: Move = [[1.3, 0, 0], [1.4, -2, -2], [1.5, 1, -1], [1.6, -2, -2], [1.7, 1, -1], [1.8, 0, 0]]
const TAP: Move = [[1.4, 0, 0], [1.5, -1, -1], [1.6, 0, -1], [1.7, -1, -1], [1.8, 0, 0]]
const STAMP: Move = [[2.2, 0, 0], [2.3, 0, -1], [2.4, 0, 0], [2.5, 0, -1], [2.6, 0, 0], [2.8, 0, 0], [2.9, -1, 0], [3.1, -1, 0], [3.2, 0, 0]]
const SPROUT: Move = [[0.5, 0, 0], [0.6, -2, 0], [0.8, -1, 0], [0.9, 1, 0], [1, 2, 0], [1.2, 1, 0], [1.3, -1, 0], [1.4, 0, 0], [2.2, 0, 0], [2.3, 1, 0], [2.4, -1, 0], [2.5, 1, 0], [2.6, -1, 0], [2.7, 0, 0], [2.8, 0, 0], [2.9, 0, 1], [3, 0, 0], [3.1, 0, -1], [3.2, 0, 1], [3.3, 0, 0]]
const LUMP: Move = [[0.5, 0, 0], [0.6, -5, -1], [0.7, -9, -1], [0.8, -13, 2], [0.9, -16, 9], [1, -17, 18]]
const SPECKS: Move = [[1.4, 0, 0], [1.5, -3, -3], [1.6, -5, -4], [1.7, -7, -2], [1.8, -9, 2]]

const mirrored = (move: Move, later = 0): Move => move.map(([at, x, y]) => [at + later, -x, y])
const shivering = (at: number) => at > 2.25 && at < 2.75
const ARMS: Move[] = [[...SWEEP, ...FLAIL], [...mirrored(SWEEP, LATER), ...mirrored(FLAIL).map(([at, x, y]) => [at, x, shivering(at) ? -y : y] as const)]]
// Outer feet kick wide, inner ones tap along; while he shivers, one foot of each pair is up at a time.
const OTHER: Move = STAMP.map(([at, , y]) => [at, 0, shivering(at) ? -1 - y : y])
const LEGS: Move[] = [[...KICK, ...STAMP], [...TAP, ...OTHER], [...mirrored(TAP, LATER), ...STAMP.map(([at, , y]) => [at, 0, y] as const)], [...mirrored(KICK, LATER), ...mirrored(STAMP).map(([at, x, y]) => [at, x, shivering(at) ? -1 - y : y] as const)]]

const percent = (at: number) => `${Number(((at / LENGTH) * 100).toFixed(1))}%`
const px = (n: number) => (n === 0 ? '0' : `${n}px`)

/** Where a move has got to at one moment, on whole pixels. */
function pose(move: Move, now: number): string {
  const next = move.findIndex(([at]) => at > now + 0.001)
  const [t0, x0, y0] = move[next === -1 ? move.length - 1 : Math.max(0, next - 1)] ?? [0, 0, 0]
  const [t1, x1, y1] = move[next === -1 ? move.length - 1 : next] ?? [0, 0, 0]
  const part = t1 > t0 ? Math.max(0, (now - t0) / (t1 - t0)) : 0

  return `${px(Math.round(x0 + (x1 - x0) * part))},${px(Math.round(y0 + (y1 - y0) * part))}`
}

/** The keyframes of a move, one rule for each pose with every moment he takes it. */
function frames(name: string, move: Move): string {
  const moments = new Map<string, string[]>()
  let last = ''

  for (let i = 0; i <= Math.round(LENGTH / TICK); i++) {
    const now = pose(move, i * TICK)

    if (now !== last || i === Math.round(LENGTH / TICK)) {
      moments.set(now, [...(moments.get(now) ?? []), percent(i * TICK)])
    }
    last = now
  }

  return `@keyframes ${name}{${[...moments].map(([where, at]) => `${at.join(',')}{transform:translate(${where})}`).join('')}}`
}
const shown = (name: string, from: number, to: number) => `@keyframes ${name}{0%{opacity:${from === 0 ? 1 : 0}}${from === 0 ? '' : `${percent(from)}{opacity:1}`}${to >= LENGTH ? '' : `${percent(to)}{opacity:0}`}100%{opacity:${to >= LENGTH ? 1 : 0}}}`
const play = (selector: string, ...names: string[]) => `${selector}{animation:${names.map(name => `${name} ${LENGTH}s step-end both`).join()}}`

export const SHAKE_CSS = [
  '@media (prefers-reduced-motion:no-preference){',
  play('.ck', 'ck'), play('.tb', 'tb'), play('.sp', 'sp'), play('.ey', 'ey'), play('.sq', 'sq'),
  // The arms are drawn twice: under the snow that settles on them, and over it while they sweep.
  play('.au', 'au'), play('.ao.a1', 'ar1', 'ao'), play('.ao.a2', 'ar2', 'ao'),
  ...[1, 2, 3, 4].map(i => play(`.l${i}`, `lg${i}`)),
  play('.c1', 'c1', 'o1'), play('.c2', 'c2', 'o2'), play('.q1', 'q1', 'o3'), play('.q2', 'q2', 'o4'),
  '.pl{animation:pl 7s linear 1s}',
  ...[0, 1, 2, 3, 4, 5].map(i => `.b${i}{animation:p${i} 1.1s steps(4) ${i < 3 ? 0.5 : 0.9}s forwards}`),
  '}',
  frames('ck', HOP), frames('tb', TORSO), frames('sp', SPROUT),
  ...ARMS.map((move, i) => frames(`ar${i + 1}`, move)), ...LEGS.map((move, i) => frames(`lg${i + 1}`, move)),
  frames('c1', LUMP), frames('c2', mirrored(LUMP, LATER)), frames('q1', SPECKS), frames('q2', mirrored(SPECKS, LATER)),
  shown('ey', 2.8, LENGTH), shown('sq', 0, 2.8), shown('au', LENGTH - 0.05, LENGTH), shown('ao', 0, LENGTH - 0.05),
  shown('o1', 0, 1.1), shown('o2', 0, 1.5), shown('o3', 1.4, 1.9), shown('o4', 1.8, 2.3),
].join('')
