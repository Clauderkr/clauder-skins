/** How many times the hanok backdrop was clicked this session; each click shakes the snow off Clauder. */
export type Shakes = number

/** The skin drawn now, or 'off'. */
export type Worn = string

declare module 'claude-code' {
  interface PluginState {
    skins: {
      shakes: Shakes
      worn: Worn
    }
  }
}
