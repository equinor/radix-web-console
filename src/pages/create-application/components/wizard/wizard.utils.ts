const SCROLLABLE_OVERFLOW_VALUES = ['auto', 'scroll'] as const

const isScrollable = (element: HTMLElement) => {
  const { overflowY } = getComputedStyle(element)
  return SCROLLABLE_OVERFLOW_VALUES.includes(overflowY as (typeof SCROLLABLE_OVERFLOW_VALUES)[number])
}

/**
 * Finds the closest ancestor that actually scrolls. The app layout scrolls inside a
 * nested container (not the window), so `window.scrollTo` has no effect.
 */
export const getScrollParent = (element: HTMLElement | null): HTMLElement | Window => {
  let current = element?.parentElement ?? null
  while (current) {
    if (isScrollable(current) && current.scrollHeight > current.clientHeight) {
      return current
    }
    current = current.parentElement
  }
  return window
}
