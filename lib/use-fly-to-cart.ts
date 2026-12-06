import { useCallback } from 'react'
import { claimFlight, launchFlight, prefersReducedMotion } from '@/lib/fly-to-cart'

/** Returns a launcher for an add-to-cart button: the pack in the same card drifts to the bag. */
export function useFlyToCart() {
  return useCallback((trigger: Element | null, qty = 1) => {
    claimFlight()
    const pack = trigger?.closest('article')?.querySelector('.pack-scene') ?? null
    launchFlight({ qty, pack, origin: trigger })
    return !prefersReducedMotion()
  }, [])
}
