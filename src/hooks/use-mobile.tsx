import * as React from "react"

const MOBILE_BREAKPOINT = 768

/**
 * A phone is a phone even when it lies about its width.
 *
 * Width alone is not enough. Chrome for Android's "Request desktop site", and
 * the equivalent in Samsung Internet and Firefox, lays the page out in a
 * virtual viewport of roughly 980 CSS pixels and then scales the result down to
 * fit the physical screen. The viewport meta tag is ignored on purpose, so
 * nothing we put in the document changes it.
 *
 * Under that setting every `sm:` and `md:` breakpoint fires and the desktop
 * tree renders, shrunk to about 40% on a 410px handset. That is the failure
 * mode this second query exists to catch.
 *
 * What does survive the switch is the input model: the only pointer is still a
 * finger, so the device keeps reporting `pointer: coarse` and `hover: none`.
 * A touchscreen laptop reports neither, because its *primary* pointer is a
 * trackpad, which is what keeps this from stealing the desktop tree from a
 * Surface or a touch-enabled MacBook.
 *
 * Touch alone is not enough either: a tablet is all finger too, and until
 * 26 Dec 2026 an iPad held upright was served the phone's page at twice its
 * size, with the dock over the button. What tells them apart is the screen
 * itself. `screen` stays the device's own size under desktop-site mode (412 by
 * 915 on a handset whose window claims 980), and a phone's short side is always
 * under 600 while a tablet's never is. It does not change with rotation.
 *
 * A browser that reports the virtual viewport as its screen would hide the
 * handset, so one more thing counts: a window exactly 980 wide on a screen that
 * claims the same 980. That is the forced layout width, and no tablet has it.
 */
const NARROW = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
const TOUCH_PRIMARY = "(pointer: coarse) and (hover: none)"
const PHONE_SCREEN = 600
const FORCED_DESKTOP_WIDTH = 980

/** A handset, whatever width its window claims: finger only, on a phone's screen. */
const isHandset = (): boolean => {
  if (!window.matchMedia(TOUCH_PRIMARY).matches) return false
  if (Math.min(window.screen.width, window.screen.height) < PHONE_SCREEN) return true
  return window.innerWidth === FORCED_DESKTOP_WIDTH && window.screen.width === FORCED_DESKTOP_WIDTH
}

const resolve = (): boolean => {
  if (typeof window === "undefined") return false
  if (window.matchMedia(NARROW).matches) return true
  return isHandset()
}

const getInitial = (): boolean | undefined => {
  if (typeof window === "undefined") return undefined
  return resolve()
}

/** Subscribe to everything that can change the answer. */
const subscribe = (onChange: () => void) => {
  const narrow = window.matchMedia(NARROW)
  const touch = window.matchMedia(TOUCH_PRIMARY)
  narrow.addEventListener("change", onChange)
  touch.addEventListener("change", onChange)
  // Rotating a handset in forced-desktop mode changes innerWidth without
  // crossing either media query, so the resize event is load-bearing here.
  window.addEventListener("resize", onChange)
  return () => {
    narrow.removeEventListener("change", onChange)
    touch.removeEventListener("change", onChange)
    window.removeEventListener("resize", onChange)
  }
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(getInitial)

  React.useEffect(() => {
    const onChange = () => setIsMobile(resolve())
    onChange()
    return subscribe(onChange)
  }, [])

  return !!isMobile
}

export function useIsMobileResolved() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(getInitial)

  React.useEffect(() => {
    const onChange = () => setIsMobile(resolve())
    onChange()
    return subscribe(onChange)
  }, [])

  return isMobile
}

/** The width the mobile tree is designed to lay out at, upright and on its side. */
const PHONE_WIDTH = 400
const PHONE_WIDTH_SIDEWAYS = 740

/** The scale itself, so the height hook can divide by the same number. */
const forcedZoom = (): number => {
  if (typeof window === "undefined") return 1
  if (window.innerWidth < MOBILE_BREAKPOINT || !isHandset()) return 1
  // A phone on its side is 740 to 930 wide in its own right. Laid out at 400 it was magnified
  // twice over, and the first screen held half a face.
  return window.innerWidth / (window.innerWidth > window.innerHeight ? PHONE_WIDTH_SIDEWAYS : PHONE_WIDTH)
}

/**
 * How much to scale the page up when a phone is in desktop-site mode, or on its side.
 * Returns 1 when there is nothing to correct.
 *
 * The earlier version of this returned a boolean and the shell clamped itself
 * to 34rem, which fixed the wrong half of the problem. Chrome lays the page out
 * in a ~980px virtual viewport and then scales the whole result down to fit the
 * physical screen, roughly 0.42 on a 410px handset. Clamping the column changed
 * its width and left the scale alone, so the page became a 228px strip of a
 * 410px screen with 6px body text and dead margins either side. Every mobile
 * fix was present and correct, and then multiplied by 0.42.
 *
 * Scaling is the other half. Lay out at 400px, render at `980 / 400`, and
 * Chrome's fit-to-width puts it back at 1:1. `zoom` on the root element is what
 * does this: it changes the used value of every length, so the document lays
 * out as a phone and paints at desktop size, and fixed positioning still pins
 * to the visual viewport. A transform would not, because it would make the
 * dock's containing block the page rather than the screen.
 */
export function useForcedDesktopZoom() {
  const [zoom, setZoom] = React.useState(1)

  React.useEffect(() => {
    const onChange = () => setZoom(forcedZoom())
    onChange()
    return subscribe(onChange)
  }, [])

  return zoom
}

/** Restore phone-scale text when a handset requests the desktop site. */
export function usePhoneDocumentScale(mobile: boolean) {
  const zoom = useForcedDesktopZoom()
  React.useEffect(() => {
    if (!mobile || zoom <= 1.01) return
    const root = document.documentElement
    root.style.zoom = String(zoom)
    root.dataset.forcedDesktop = 'true'
    return () => {
      root.style.removeProperty('zoom')
      delete root.dataset.forcedDesktop
    }
  }, [mobile, zoom])
}

/**
 * The visible screen, in the layout pixels the mobile tree is laid out in.
 * Zeros until a window exists.
 *
 * `svh`, `dvh` and `vh` are as unusable in this tree as `md:` is, and for the
 * same reason: zoom changes the used value of a length but not the viewport a
 * viewport unit resolves against. Measured in desktop-site mode, an element
 * asking for `100svh` came back 1750 layout pixels tall inside a document 714
 * layout pixels tall, and painted at 4288. Anything sized that way is a hero
 * six screens deep.
 *
 * So height gets the same correction width already gets: divide by the zoom.
 */
export function useMobileViewport() {
  const measure = () => {
    if (typeof window === "undefined") return { width: 0, height: 0 }
    const zoom = forcedZoom()
    return { width: window.innerWidth / zoom, height: window.innerHeight / zoom }
  }

  const [size, setSize] = React.useState(measure)

  React.useEffect(() => {
    let lastWidth = window.innerWidth
    const onChange = () => {
      // A height-only resize is the URL bar sliding away under a moving thumb,
      // or a keyboard opening. Resampling then would reflow the hero mid-scroll,
      // which is the shift `svh` exists to avoid, so only a width change (a
      // rotation, or the forced-desktop zoom recalculating) resamples.
      if (window.innerWidth === lastWidth) return
      lastWidth = window.innerWidth
      setSize(measure())
    }
    setSize(measure())
    return subscribe(onChange)
  }, [])

  return size
}
