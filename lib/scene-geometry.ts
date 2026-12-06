// Where the glowing tip of the incense stick sits, as a share of the viewport height.
// app/sai.css (.incense-stick) uses the same numbers, so the photo and the smoke line up.
export const MOBILE_QUERY = '(max-width: 639px)'
export const TIP_RATIO_DESKTOP = 0.66
export const TIP_RATIO_MOBILE = 0.64
// The stone base lands at --base in app/sai.css; the stick image is (base - tip) / STICK_BODY_SHARE tall.
export const BASE_RATIO_DESKTOP = 0.99
export const BASE_RATIO_MOBILE = 0.97
export const STICK_BODY_SHARE = 0.702

// Over BURN_MS the visible stick loses BURN_DEPTH of the image height (about 15% of the stick). Keep in sync with .burn-* in app/sai.css.
export const BURN_MS = 20 * 60 * 1000
export const BURN_DEPTH = 0.0675
// Once the ember sprite takes over from the photo's ember it sits slightly lower than the photo's tip.
export const BURN_HANDOVER = 0.016

export function tipRatio(): number {
  if (typeof window === 'undefined') return TIP_RATIO_DESKTOP
  return window.matchMedia(MOBILE_QUERY).matches ? TIP_RATIO_MOBILE : TIP_RATIO_DESKTOP
}

/** How far the tip has moved down, as a share of the viewport height, once the ember sprite has taken over. */
export function burnShiftRatio(burn: number): number {
  const mobile = typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  const stick = ((mobile ? BASE_RATIO_MOBILE : BASE_RATIO_DESKTOP) - tipRatio()) / STICK_BODY_SHARE
  return (BURN_HANDOVER + burn * BURN_DEPTH) * stick
}
