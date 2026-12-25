// Color seeds for each skin, handed to makeColors.
export const PALETTES = {
  christmas: {
    label: 'Christmas night',
    only: 'dark',
    roles: { accent: '#e0444f', danger: '#ff6b5e', success: '#4fbf7a', warning: '#f2b84b', pro: '#b08be0' },
    dark: { gray: { anchors: { 'surface-0': '#0c1426', 'surface-1': '#121c33', 'surface-2': '#18233d', 'surface-3': '#1d2946', 'text-primary': '#f5f1ea', 'text-secondary': '#d6cfc3', 'text-muted': '#aea79c' } } },
  },
  hanok: {
    label: 'Hanok alley',
    only: 'dark',
    roles: { accent: '#e39a4a', danger: '#ff6b5e', success: '#5fbf80', warning: '#f2c14b', pro: '#b08be0' },
    dark: { gray: { anchors: { 'surface-0': '#0f1424', 'surface-1': '#161b2e', 'surface-2': '#1c2238', 'surface-3': '#222840', 'text-primary': '#f6f0e6', 'text-secondary': '#d9cfbf', 'text-muted': '#b0a696' } } },
  },
  // The message box takes the lightest surface, so it stands clear of the page. The app's menus share that color.
  talk: {
    label: 'Yellow bubbles',
    roles: { accent: '#715800', danger: '#c0392b', success: '#2f7d4f', warning: '#96660f', pro: '#5a4a98' },
    light: { roles: { accent: '#5a4600', danger: '#96261b', success: '#1f5c38', warning: '#6e4a08', pro: '#45377d' }, gray: { anchors: { 'surface-0': '#becdde', 'surface-1': '#eef3f7', 'surface-2': '#ffffff', 'text-primary': '#191919', 'text-secondary': '#2f3740', 'text-muted': '#3f4954' } } },
    dark: { roles: { accent: '#f2dc4a' }, gray: { anchors: { 'surface-0': '#1c1d20', 'surface-1': '#202125', 'surface-2': '#28292e', 'surface-3': '#383a40', 'text-primary': '#f4f5f6', 'text-secondary': '#cfd2d6', 'text-muted': '#a5a9af' } } },
  },
  telegram: {
    label: 'Blue bubbles',
    roles: { accent: '#2a62c8', danger: '#c0392b', success: '#2f7d4f', warning: '#96660f', pro: '#5a4a98' },
    light: { gray: { anchors: { 'surface-0': '#ffffff', 'surface-1': '#ffffff', 'surface-2': '#ffffff', 'text-primary': '#0f1114', 'text-secondary': '#3d4248', 'text-muted': '#5a6068' } } },
    dark: { gray: { anchors: { 'surface-0': '#1e1e1e', 'surface-1': '#212122', 'surface-2': '#252526', 'surface-3': '#292a2b', 'text-primary': '#f5f6f7', 'text-secondary': '#cfd1d4', 'text-muted': '#a3a6ab' } } },
  },
}
