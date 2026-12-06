// Where the glowing tip of the incense stick sits, as a share of the viewport height.
// app/sai.css (.incense-stick) uses the same numbers, so the photo and the smoke line up.
export const MOBILE_QUERY = '(max-width: 639px)'
export const TIP_RATIO_DESKTOP = 0.66
export const TIP_RATIO_MOBILE = 0.64

export function tipRatio(): number {
  if (typeof window === 'undefined') return TIP_RATIO_DESKTOP
  return window.matchMedia(MOBILE_QUERY).matches ? TIP_RATIO_MOBILE : TIP_RATIO_DESKTOP
}
