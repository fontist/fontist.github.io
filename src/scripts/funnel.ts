// Client-side, privacy-respecting funnel tracker for the audience/use-case
// landing pages. Imported once from DefaultLayout.astro.
//
// It never sets cookies, reads localStorage, or sends identifiers. Clicks on
// elements carrying `data-funnel-step="docs|install"` emit a small event to:
//   1. window CustomEvent 'fontist:funnel' (for local debugging/tests), and
//   2. optionally, the first-party endpoint in PUBLIC_FUNNEL_ENDPOINT using
//      navigator.sendBeacon with credentials omitted.
// When PUBLIC_FUNNEL_ENDPOINT is unset the script makes no network requests.
// Global Privacy Control, DoNotTrack, and webdriver sessions opt out.

import {
  FUNNEL_EVENTS,
  LANDING_EVENT,
  buildFunnelEvent,
  isFunnelLandingPath,
  trackingAllowed,
  type FunnelEvent,
  type FunnelTarget,
} from '../lib/funnel'

function endpoint(): string {
  const raw = import.meta.env.PUBLIC_FUNNEL_ENDPOINT
  return typeof raw === 'string' ? raw.trim() : ''
}

function send(event: FunnelEvent): void {
  try {
    window.dispatchEvent(new CustomEvent<FunnelEvent>('fontist:funnel', { detail: event }))
  } catch {}

  const url = endpoint()
  if (!url) return
  const body = JSON.stringify(event)
  try {
    if (typeof navigator.sendBeacon === 'function') {
      // text/plain avoids a CORS preflight for this cookieless beacon.
      navigator.sendBeacon(url, new Blob([body], { type: 'text/plain;charset=UTF-8' }))
    } else if (typeof fetch === 'function') {
      void fetch(url, {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        credentials: 'omit',
        keepalive: true,
      })
    }
  } catch {}
}

function privacySignals(): { globalPrivacyControl?: boolean; doNotTrack?: string | null; webdriver?: boolean } {
  return {
    globalPrivacyControl: (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl,
    doNotTrack: navigator.doNotTrack,
    webdriver: navigator.webdriver,
  }
}

function boot(): void {
  if (!trackingAllowed(privacySignals())) return

  const page = window.location.pathname
  const search = window.location.search

  if (isFunnelLandingPath(page)) {
    send(buildFunnelEvent({ event: LANDING_EVENT, page, search }))
  }

  document.addEventListener('click', (raw) => {
    const event = raw as MouseEvent
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = event.target as Element | null
    const anchor = target?.closest?.('a[data-funnel-step]') as HTMLAnchorElement | null
    if (!anchor) return
    const step = anchor.getAttribute('data-funnel-step')
    if (step !== 'docs' && step !== 'install') return
    const placement = anchor.getAttribute('data-funnel-placement') ?? undefined
    send(
      buildFunnelEvent({
        event: FUNNEL_EVENTS[step as FunnelTarget],
        page,
        target: step as FunnelTarget,
        placement,
        search,
        href: anchor.href,
      }),
    )
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true })
} else {
  boot()
}
