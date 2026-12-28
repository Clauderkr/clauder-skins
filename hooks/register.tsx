// Clauder Skins, (c) 2026 clauder.kr (Instagram @clauder.kr). All rights reserved: see LICENSE before copying or changing this.
import type { EngineInterface, Register, ThemeColorInputs, ThemeSetArgs, ThemeStyle } from 'claude-code'
import { atom, read, update } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SNOW_FLAKES, SNOW_LEVELS, SNOW_WIDTH } from './cap-scene.js'
import { HANGANG_SCENE } from './hangang-scene.js'
import { HANGANG2_SCENE } from './hangang2-scene.js'
import { HANOK_SCENE } from './hanok-scene.js'
import { PALETTES } from './palettes.js'
import { PLAIN } from './plain.js'
import { SHAKE_CSS } from './shake.js'
import { THUMBS } from './thumbs.js'
import { XMAS_SCENES } from './xmas-scenes.js'

const SCENES: Record<string, string> = { ...XMAS_SCENES, hanok: HANOK_SCENE, hangang: HANGANG_SCENE, hangang2: HANGANG2_SCENE }

const SKINS = {
  hanok: { name: '🏮 클로더의 한옥 마을 (도트)', aliases: ['한옥', 'hanok', '클로더', '한옥말풍선', '한옥 말풍선'], palette: 'hanok' },
  hangang: { name: '🗼 한강1 두 타워 야경 (도트)', aliases: ['한강1', '한강', 'hangang', 'hangang1'], palette: 'hanok' },
  hangang2: { name: '🌉 한강2 다리와 산책로 (도트)', aliases: ['한강2', 'hangang2'], palette: 'hanok' },
  'christmas-hf': { name: '🎄 크리스마스1 산타 마을 (도트)', aliases: ['크리스마스1', '크리스마스', 'christmas', 'christmas1'], palette: 'christmas' },
  'christmas-lake': { name: '⛄ 크리스마스2 오로라 호수 (도트)', aliases: ['크리스마스2', '오로라', 'christmas2'], palette: 'christmas' },
  'talk-light': { name: '💬 카카오톡 화이트', aliases: ['카카오톡 화이트', '카카오톡화이트', '카카오톡 라이트', '카카오톡라이트', '카톡 화이트', '카톡화이트', '노란말풍선라이트', '노란말풍선 라이트', '노란 말풍선 라이트', '카톡라이트', '카톡 라이트', 'talk-light'], palette: 'talk' },
  'talk-dark': { name: '💬 카카오톡 다크', aliases: ['카카오톡 다크', '카카오톡다크', '노란말풍선다크', '노란말풍선 다크', '노란 말풍선 다크', '카톡다크', '카톡 다크', 'talk-dark'], palette: 'talk' },
  'telegram-light': { name: '🔵 텔레그램 화이트', aliases: ['텔레그램 화이트', '텔레그램화이트', '파란말풍선라이트', '파란말풍선 라이트', '파란 말풍선 라이트', '텔레그램라이트', '텔레그램 라이트', 'telegram-light'], palette: 'telegram' },
  'telegram-dark': { name: '🔵 텔레그램 다크', aliases: ['텔레그램 다크', '텔레그램다크', '파란말풍선다크', '파란말풍선 다크', '파란 말풍선 다크', 'telegram-dark'], palette: 'telegram' },
  // Up to 0.9.17 each of these was one skin that follows the app's own mode. Whoever saved one, or types its name, still gets that.
  talk: { name: '💬 카카오톡 (앱 모드에 맞춤)', aliases: ['노란말풍선', '노란 말풍선', '카톡', '카카오톡', 'kakao', 'talk'], palette: 'talk' },
  telegram: { name: '🔵 텔레그램 (앱 모드에 맞춤)', aliases: ['파란말풍선', '파란 말풍선', '텔레그램', '텔레', 'telegram'], palette: 'telegram' },
} as const satisfies Record<string, { name: string; aliases: readonly string[]; palette: keyof typeof PALETTES }>

// Each click on the hanok or Han River backdrop shakes the snow off Clauder: the scene is drawn again with the shake rules,
// so the snow starts piling up from nothing (shake.ts has the moves). Two variants alternate so every click hands the frame new markup.
const shakes = atom({ plugin: 'skins', key: 'shakes' } as const, 0)
// The pictures are drawn bare, with no panel behind the words: every message sits in a bubble of its own, so nothing has to follow the chat.
const shaken = (scene: string) => [0, 1].map(k => scene.replace('</style>', `${SHAKE_CSS}.v${k}{}</style>`))
const SHAKEN: Record<string, string[]> = { hanok: shaken(HANOK_SCENE), hangang: shaken(HANGANG_SCENE), hangang2: shaken(HANGANG2_SCENE) }

// Which skin is on, so the band above the message box can lay snow on it for the snowy ones.
const worn = atom({ plugin: 'skins', key: 'worn' } as const, 'off')
const SNOWY: readonly string[] = ['hanok', 'hangang', 'hangang2', 'christmas-hf', 'christmas-lake']

// The desktop app's character cell beside the message box, in points, and how far past the box's right edge a cell starts.
const CELL = 7.83
const ROW = 16.7
const GAP = 10.4
const FALL = 112 // how far above the box the flakes start, in points
const snowColor = (level: number) => ['#c9cdec', '#d3d7f1', '#dcdff5', '#e4e6f8', '#ebedfb', '#f1f2fd', '#f6f7fe'][level >> 1] ?? '#ffffff'
// The message box is as wide as the conversation. Where the app's own count is missing or far off, work it out: the box sits
// in the middle of the chat, with the same free room on each side.
const boxColumns = (chat: number, side: number, conversation?: number) => {
  const guess = chat - 2 * (side + 1)

  return conversation !== undefined && Math.abs(conversation - guess) <= 4 ? conversation + 0.4 : guess
}

type SkinId = keyof typeof SKINS
const IDS = Object.keys(SKINS) as SkinId[]
// The skins to pick from; the two that follow the app's mode are left out.
const SHOWN = IDS.filter(id => id !== 'talk' && id !== 'telegram')
// The skins that hold one mode, whatever the app's own is.
const MODES: Partial<Record<SkinId, 'light' | 'dark'>> = { 'talk-light': 'light', 'talk-dark': 'dark', 'telegram-light': 'light', 'telegram-dark': 'dark' }
const isOn = (id: SkinId, current: string) => id === current || (MODES[id] !== undefined && SKINS[id].palette === current)
const DEFAULT: SkinId = 'hanok'

// Every skin puts each message in a bubble.
// Speech bubbles with a tail at the foot. Cut in nine, so the round corners and the tail keep their size on any message.
const TAIL_RIGHT = 'M18 0H20A18 18 0 0 1 38 18V21C38 30 41 35.5 46 37.5C40.5 38 35.5 37 32.3 34.2C28.8 36.7 24.6 38 20 38H18A18 18 0 0 1 0 20V18A18 18 0 0 1 18 0Z'
const TAIL_LEFT = 'M28 0H26A18 18 0 0 0 8 18V21C8 30 5 35.5 0 37.5C5.5 38 10.5 37 13.7 34.2C17.2 36.7 21.4 38 26 38H28A18 18 0 0 0 46 20V18A18 18 0 0 0 28 0Z'
// The same with a small horn at the top corner.
const HORN_RIGHT = 'M12 0H26A12 12 0 0 1 34.4 3.6C36.5 2 39 1.4 42 1.4C39.5 4.5 38 8 38 12V24A12 12 0 0 1 26 36H12A12 12 0 0 1 0 24V12A12 12 0 0 1 12 0Z'
const HORN_LEFT = 'M30 0H16A12 12 0 0 0 7.6 3.6C5.5 2 3 1.4 0 1.4C2.5 4.5 4 8 4 12V24A12 12 0 0 0 16 36H30A12 12 0 0 0 42 24V12A12 12 0 0 0 30 0Z'

type Shape = { d: string; slice: readonly [number, number, number, number]; paddingLeft: number; paddingRight: number }
const speech = (viewBox: readonly [number, number], mine: Shape, reply: Shape): ThemeStyle => {
  const rule = ({ d, slice, paddingLeft, paddingRight }: Shape, who: 'user' | 'assistant') =>
    ({
      color: `text-${who}-message`,
      backgroundColor: `bg-${who}-message`,
      fill: { vector: { viewBox, slice, paths: [{ d, color: `bg-${who}-message` }] } },
      paddingY: 9,
      paddingLeft,
      paddingRight,
      shadow: 'none',
    }) as const

  return { UserMessage: rule(mine, 'user'), AssistantMessage: rule(reply, 'assistant') }
}
const TAILED = speech(
  [46, 38],
  { d: TAIL_RIGHT, slice: [18, 26, 18, 18], paddingLeft: 16, paddingRight: 24 },
  { d: TAIL_LEFT, slice: [18, 18, 18, 26], paddingLeft: 24, paddingRight: 16 },
)
const HORNED = speech(
  [42, 36],
  { d: HORN_RIGHT, slice: [14, 18, 14, 14], paddingLeft: 14, paddingRight: 18 },
  { d: HORN_LEFT, slice: [14, 14, 14, 18], paddingLeft: 18, paddingRight: 14 },
)
// The snowy skins are dark only, so both modes are the same. The reply and the app's own rows take night blues out of the pictures.
//
// The rule for boxes over a picture. What someone says, a bubble, is solid. What the app reports, such as a tool row or
// the waiting line, is see-through, and every such box takes its look from NOTE alone. One box to a row, never one in another.
// At 70% the words keep 5:1 even over pure white; the app drops the text color of a row that can fall under 3:1.
const NOTE = { ground: '#141a36b3', ink: '#e6e9fa', line: '#c6cbe81f' } as const
const night = (mine: `#${string}`) => {
  const colors = { 'bg-user-message': mine, 'text-user-message': '#ffffff', 'bg-assistant-message': '#1a2142', 'text-assistant-message': '#eef0fb' } as const

  return { light: colors, dark: colors }
}
// The four message colors by mode, which makeColors doesn't take.
// The app draws the buttons beside a message (copy, edit, rewind, fork) on the page in the message's own text color. So that color has to
// stand out from both. On yellow over a dark page no color does so strongly: this one is 4.2:1 on the bubble and 3.2:1 on the page.
// A touch darker and the app draws the buttons 15% fainter, down to 2.5:1.
const TALK: { light: ThemeColorInputs; dark: ThemeColorInputs } = {
  light: { 'bg-user-message': '#fae64d', 'text-user-message': '#191919', 'bg-assistant-message': '#ffffff', 'text-assistant-message': '#191919' },
  dark: { 'bg-user-message': '#fae64d', 'text-user-message': '#806900', 'bg-assistant-message': '#2f3035', 'text-assistant-message': '#f4f5f6' },
}
const TELEGRAM: { light: ThemeColorInputs; dark: ThemeColorInputs } = {
  light: { 'bg-user-message': '#9ccbf5', 'text-user-message': '#0f2438', 'bg-assistant-message': '#f4f4f4', 'text-assistant-message': '#0f1114' },
  dark: { 'bg-user-message': '#2960c5', 'text-user-message': '#ffffff', 'bg-assistant-message': '#323232', 'text-assistant-message': '#f5f6f7' },
}
const MESSAGE_COLORS: Partial<Record<SkinId, { light: ThemeColorInputs; dark: ThemeColorInputs }>> = {
  hanok: night('#2f6bd8'),
  hangang: night('#2f6bd8'),
  hangang2: night('#2f6bd8'),
  'christmas-hf': night('#b3303c'),
  'christmas-lake': night('#1d7668'),
  talk: TALK,
  'talk-light': TALK,
  'talk-dark': TALK,
  telegram: TELEGRAM,
  'telegram-light': TELEGRAM,
  'telegram-dark': TELEGRAM,
}
const SNOWY_STYLE: ThemeStyle = { ...TAILED, ToolUse: { backgroundColor: NOTE.ground, color: NOTE.ink, borderColor: NOTE.line, borderWidth: 1, radius: 12, paddingX: 12, paddingY: 5 } }
const TALK_STYLE: ThemeStyle = { ...HORNED, ToolUse: { backgroundColor: 'surface-1', color: 'text-secondary', radius: 10, paddingX: 10, paddingY: 4 } }
const STYLES: Partial<Record<SkinId, ThemeStyle>> = {
  talk: TALK_STYLE,
  'talk-light': TALK_STYLE,
  'talk-dark': TALK_STYLE,
  telegram: TAILED,
  'telegram-light': TAILED,
  'telegram-dark': TAILED,
  ...Object.fromEntries(SNOWY.map(id => [id, SNOWY_STYLE])),
}

function lookOf(id: SkinId): ThemeSetArgs {
  const palette = PALETTES[SKINS[id].palette]
  const { theme } = makeColors(palette)
  const message = MESSAGE_COLORS[id]
  const mode = MODES[id] ?? palette.only

  return {
    colors: message ? { ...theme, inputs: { light: { ...theme.inputs.light, ...message.light }, dark: { ...theme.inputs.dark, ...message.dark } } } : theme,
    // A flat skin has no backdrop: its page color does the work. Over one, the app's own see-through layers leave faint stripes.
    // The app draws much on the bare page that no style reaches: the buttons and time beside a message, the task list. This shade
    // carries those, with no blur, so the dots stay sharp. At 35% they keep 3.5:1 over the brightest lights of every picture.
    // It lies behind the chat alone and fades out over 180 points beside it, a width the app sets: a fainter shade is the only way to make that edge show less.
    ...(SCENES[id] ? { backdrop: { scene: id, glass: { blur: 0, tint: '#080d20', opacity: 0.35 } } } : {}),
    ...(mode ? { overrideColorScheme: mode } : {}),
    ...(STYLES[id] ? { style: STYLES[id] } : {}),
  }
}

// Worked out while the mod loads, so that a new chat does not wait for it.
const LOOKS = Object.fromEntries(IDS.map(id => [id, lookOf(id)])) as Record<SkinId, ThemeSetArgs>

function find(arg: string): SkinId | 'off' | undefined {
  const word = arg.trim().replace(/^\[|\]$/g, '').toLowerCase()

  if (word === 'off' || word === '끄기') {
    return 'off'
  }

  return IDS.find(id => (SKINS[id].aliases as readonly string[]).includes(word))
}

function menu(current: string): string {
  const lines = SHOWN.map(id => `${isOn(id, current) ? '▶' : '  '} ${SKINS[id].name}   /skin ${SKINS[id].aliases[0]}`)

  return ['스킨을 골라 주세요:', ...lines, `${current === 'off' ? '▶' : '  '} 기본 모습   /skin 끄기`, '', '만든 사람: @clauder.kr'].join('\n')
}

async function savedSkin(get: (key: string) => Promise<unknown>): Promise<SkinId | 'off'> {
  const saved = await get('skin')

  if (saved === 'off') {
    return 'off'
  }

  return IDS.find(id => id === saved) ?? DEFAULT
}

const WASH = 700 // how long, in milliseconds, the app's own colors stand before the theme is cleared
const FOLLOW = 1000 // how often, in milliseconds, a chat looks whether the skin was changed in another one

/**
 * Puts a skin on, or takes it off; answers why nothing draws it, if nothing does.
 *
 * The desktop app keeps the last skin's colors for the whole window, and lets go of them only when the chat that painted
 * them clears its theme. So the chat that takes the skin off first paints the app's own colors over them, then clears.
 */
async function wear($: EngineInterface, id: SkinId | 'off'): Promise<string | undefined> {
  if (id !== 'off') {
    // All at once, so that nothing holds the look up.
    const [result] = await Promise.all([$.theme.set(LOOKS[id]), update($, worn, () => id), $.store.set('isPainted', true)])

    return result.isDrawn ? undefined : result.reason
  }
  await update($, worn, () => id)
  const { isDrawn } = await $.theme.set(PLAIN)
  $.clock.after(WASH, async () => {
    // A skin picked in the meantime stays on.
    if ((await read($, worn)) === 'off') {
      await $.theme.clear()

      // Only a window can have let go of the colors: a run without one has washed nothing.
      if (isDrawn) {
        await $.store.set('isPainted', false)
      }
    }
  })

  return undefined
}

// The picker: `/skin` alone opens it over the whole window, a card with a picture for each skin.
const PICKER = 'skin-picker'
const CARDS: Record<SkinId, { title: string; note: string }> = {
  hanok: { title: '한옥 마을', note: '눈 오는 골목과 클로더' },
  hangang: { title: '한강 두 타워', note: '강 건너 야경과 클로더' },
  hangang2: { title: '한강 산책로', note: '다리 불빛과 클로더' },
  'christmas-hf': { title: '산타 마을', note: '트리와 순록, 눈사람' },
  'christmas-lake': { title: '오로라 호수', note: '핀란드 오두막과 눈사람' },
  'talk-light': { title: '카카오톡 화이트', note: '밝은 하늘색 배경' },
  'talk-dark': { title: '카카오톡 다크', note: '어두운 배경' },
  'telegram-light': { title: '텔레그램 화이트', note: '하얀 배경' },
  'telegram-dark': { title: '텔레그램 다크', note: '어두운 배경' },
  talk: { title: '카카오톡', note: '앱 모드에 맞춤' },
  telegram: { title: '텔레그램', note: '앱 모드에 맞춤' },
}

/** Saves the pick for every chat and puts it on here; answers what to tell the person. */
async function choose($: EngineInterface, pick: SkinId | 'off'): Promise<{ text: string; isDrawn: boolean }> {
  await $.store.set('skin', pick)
  const problem = await wear($, pick)

  if (pick === 'off') {
    return { text: '스킨을 껐어요. 앱 기본 모습으로 돌아갔어요.', isDrawn: true }
  }
  if (problem !== undefined) {
    return {
      text: `${SKINS[pick].name} 스킨을 골랐지만, 이 창에는 그리지 못했어요. Claude 데스크톱 앱을 완전히 종료했다가 다시 열어 주세요.\n(${problem})`,
      isDrawn: false,
    }
  }

  return { text: `${SKINS[pick].name} 스킨으로 바꿨어요.`, isDrawn: true }
}

/** A press in the picker: the picker leaves first, so that the new skin is what the person sees next. */
async function pressed($: EngineInterface, pick: SkinId | 'off'): Promise<void> {
  await $.ui.close({ id: PICKER })
  const { text, isDrawn } = await choose($, pick)

  if (!isDrawn) {
    $.ui.toast(text, { timeoutMs: 12000 })
  }
}

export const register: Register = on => {
  let following: { cancel: () => void } | undefined

  on('session.start', async ($, e, next) => {
    // The look goes on before anything else: until it does, the app shows its own.
    const id = await savedSkin(key => $.store.get(key))
    // With the skin off there is nothing to do, unless colors of an earlier one may still be standing.
    const isNeeded = id !== 'off' || (await $.store.get('isPainted')) !== false
    await Promise.all([
      // Not drawn yet only means that no app is attached so far: the look stands, and the app draws it when it attaches.
      // Whatever goes wrong with it, the command below still has to be there.
      isNeeded ? wear($, id).catch(() => undefined) : update($, worn, () => id),
      $.command.register({
        name: 'skin',
        description: '앱 스킨 고르기: 그대로 보내면 미리보기 화면이 열려요',
      }),
    ])
    following?.cancel()
    following = $.clock.every(FOLLOW, async () => {
      try {
        const chosen = await savedSkin(key => $.store.get(key))

        if (chosen !== (await read($, worn))) {
          await wear($, chosen)
        }
      } catch {
        // The next look, a second on, tries again.
      }
    })

    return next(e)
  })

  on('command.run', { command: 'skin' }, async ($, e) => {
    const current = await savedSkin(key => $.store.get(key))

    if (e.args.trim() === '') {
      // Where no window can show the picker, the list in words does.
      const opened = await $.ui
        .open({ id: PICKER, title: '클로드 스킨(by클로더)', placement: 'full', focus: true, closeOnEscape: true })
        .catch(() => undefined)

      if (opened?.isPlaced) {
        return {}
      }
      await $.ui.close({ id: PICKER }).catch(() => undefined)

      return { text: menu(current) }
    }
    const pick = find(e.args)

    if (pick === undefined) {
      return { text: `"${e.args.trim()}" 스킨은 없어요.\n\n${menu(current)}` }
    }

    return { text: (await choose($, pick)).text }
  })

  on('ui.render', { component: 'Pane', requestId: PICKER }, async ($, e) => {
    const { Box, Button, Image, Text } = $.ui.resolve(e)
    const current = await read($, worn)
    const room = e.props.bodyColumns
    const perRow = room >= 96 ? 3 : room >= 52 ? 2 : 1
    const width = Math.max(16, Math.min(46, Math.floor((room - 4 - (perRow - 1) * 2) / perRow)))
    const picture = width - 2
    const rows = Math.max(1, Math.round((picture * CELL * 9) / 16 / ROW))
    const total = perRow * width + (perRow - 1) * 2
    const lines = Array.from({ length: Math.ceil(SHOWN.length / perRow) }, (_, i) => SHOWN.slice(i * perRow, (i + 1) * perRow))

    return (
      <Box flexDirection="column" alignItems="center" paddingY={1}>
        <Box flexDirection="column" width={total} gap={1}>
          <Box flexDirection="row" justifyContent="space-between" alignItems="center">
            <Box flexDirection="column">
              <Text size="title" weight="semibold">클로드 스킨(by클로더)</Text>
              <Text dimColor>원하는 사진을 누르면 스킨이 적용되고 우측 스킨끄기 버튼으로 스킨을 끌 수 있어요</Text>
            </Box>
            <Button key="off" onPress={() => pressed($, 'off')}>{current === 'off' ? '기본 모습 (사용 중)' : '스킨 끄기'}</Button>
          </Box>
          {lines.map(line => (
            <Box flexDirection="row" gap={2}>
              {line.map(id => (
                <Box key={`card-${id}`} width={width}>
                  <Button key={id} label={`${CARDS[id].title}${isOn(id, current) ? ', 사용 중' : ''}`} plain onPress={() => pressed($, id)}>
                    <Box
                      flexDirection="column"
                      width={width}
                      borderStyle="round"
                      borderColor={isOn(id, current) ? 'claude' : 'promptBorder'}
                      hover={{ borderColor: 'claude' }}
                    >
                      <Image source={{ png: THUMBS[id] ?? '' }} columns={picture} rows={rows} alt={`${CARDS[id].title} 미리보기`} />
                      <Box flexDirection="row" justifyContent="space-between" paddingX={1}>
                        <Text weight="semibold">{CARDS[id].title}</Text>
                        {isOn(id, current) ? <Text color="claude" weight="semibold">사용 중</Text> : <Text dimColor>{CARDS[id].note}</Text>}
                      </Box>
                    </Box>
                  </Button>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const id = String(e.props.scene)
    let scene = SCENES[id]

    if (scene === undefined) {
      return next(e)
    }

    const afterShake = SHAKEN[id]

    if (afterShake) {
      const n = await read($, shakes)

      if (n > 0) {
        scene = afterShake[n % 2] ?? scene
      }
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene} alt="An animated skin scene behind the conversation" isInteractive />
  })

  on('ui.pointer', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.scene in SHAKEN) {
      await update($, shakes, n => n + 1)
    }

    return next(e)
  })

  // The waiting line alone is no tool row, so the theme's style does not reach it: it gets the same box here.
  // While a tool runs, the app draws the line inside that tool's row, which has its box already.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const row = await next(e)

    if (e.surface !== 'desktop' || e.props.mode === 'tool-use' || !SNOWY.includes(await read($, worn))) {
      return row
    }
    const { Box } = $.ui.resolve(e)

    return (
      <Box backgroundColor={NOTE.ground} borderStyle="round" borderColor={NOTE.line} paddingX={1} paddingY={0}>
        {row}
      </Box>
    )
  })

  // Snow on the message box. A cell beside the box takes no room and floats a strip leftward over the box's top edge.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || !SNOWY.includes(await read($, worn))) {
      return next(e)
    }
    const { Box, Client } = $.ui.resolve(e)
    const columns = boxColumns(e.props.floatColumns, e.props.maxColumns, e.viewport?.columns)

    if (columns < 20) {
      return next(e)
    }
    const scale = (columns * CELL) / SNOW_WIDTH

    return (
      <Box width={0} height={0}>
        <Box position="absolute" anchor="above" bottom={0} left={-columns - GAP / CELL} width={columns} height={FALL / ROW}>
          {SNOW_LEVELS.flatMap((runs, level) =>
            runs.map(([start, part]) => (
              <Box
                position="absolute"
                left={(start * scale) / CELL}
                bottom={(level * 0.5) / ROW}
                width={(part * scale) / CELL}
                height={0.5 / ROW}
                backgroundColor={snowColor(level)}
              />
            )),
          )}
          <Box position="absolute" left={0} bottom={0} width={columns} height={FALL / ROW}>
            <Client key="snowfall" module="./snowfall.tsx" width="100%" height={FALL / ROW} props={{ flakes: SNOW_FLAKES, height: FALL, scale, cell: CELL, row: ROW }} />
          </Box>
        </Box>
      </Box>
    )
  })
}
