import type { ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// The app's own grays, in both modes: what a chat puts on for a moment when the skin is taken off.
const GRAYS: Record<string, string> = {
  'gray-0': '#ffffff',
  'gray-10': '#fcfcfc',
  'gray-20': '#f9f9f9',
  'gray-30': '#f6f6f6',
  'gray-40': '#f3f3f3',
  'gray-50': '#efefef',
  'gray-60': '#ececec',
  'gray-70': '#e9e9e9',
  'gray-80': '#e6e6e6',
  'gray-90': '#e3e3e3',
  'gray-100': '#e0e0e0',
  'gray-150': '#d1d1d1',
  'gray-200': '#c2c2c2',
  'gray-250': '#b3b3b3',
  'gray-300': '#a4a4a4',
  'gray-350': '#959595',
  'gray-400': '#878787',
  'gray-450': '#797979',
  'gray-500': '#6b6b6b',
  'gray-550': '#5e5e5e',
  'gray-600': '#515151',
  'gray-650': '#444444',
  'gray-700': '#383838',
  'gray-750': '#2c2c2c',
  'gray-800': '#202020',
  'gray-810': '#1e1e1e',
  'gray-820': '#1c1c1c',
  'gray-830': '#1a1a1a',
  'gray-840': '#181818',
  'gray-850': '#151515',
  'gray-860': '#131313',
  'gray-870': '#111111',
  'gray-880': '#0f0f0f',
  'gray-890': '#0d0d0d',
  'gray-900': '#0b0b0b',
}
const roles = { accent: '#d97757', danger: '#c0392b', success: '#2f7d4f', warning: '#96660f', pro: '#5a4a98' }
const { theme, problems } = makeColors({
  label: 'App colors',
  roles,
  light: { gray: { anchors: { 'surface-0': GRAYS['gray-20'], 'surface-1': GRAYS['gray-10'], 'surface-2': GRAYS['gray-0'], 'text-primary': GRAYS['gray-900'] } } },
  dark: { gray: { anchors: { 'surface-0': GRAYS['gray-900'], 'surface-1': GRAYS['gray-850'], 'surface-2': GRAYS['gray-830'], 'surface-3': GRAYS['gray-800'], 'text-primary': GRAYS['gray-0'] } } },
} as Parameters<typeof makeColors>[0])

export const PLAIN_PROBLEMS = problems
export const PLAIN: ThemeSetArgs = {
  colors: { ...theme, inputs: { light: { ...theme.inputs.light, ...GRAYS }, dark: { ...theme.inputs.dark, ...GRAYS } } } as ThemeSetArgs['colors'],
}
