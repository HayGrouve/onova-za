// What the drawer's gestures share. Whatever follows a finger is moved
// through its style, never through state: nothing renders while you drag.

// A press that moves less than this is still a tap.
export const SLOP_PX = 8

export const calm = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
