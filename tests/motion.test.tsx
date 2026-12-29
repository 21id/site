import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../src/app'
import { BlockWaves } from '../src/components/atoms/block-waves'
import { ButtonLink } from '../src/components/atoms/button'
import { CountUp } from '../src/components/atoms/count-up'
import { Reveal } from '../src/components/atoms/reveal'
import { ScrambledText } from '../src/components/atoms/scrambled-text'
import { AppCard } from '../src/components/molecules/app-card'
import { Phone } from '../src/components/molecules/phone'
import { fetchApps } from '../src/lib/apps'
import { fetchCampuses } from '../src/lib/campuses'
import { I18nProvider, useI18n } from '../src/lib/i18n'
import { render as prerender } from '../src/prerender'

/* The browser APIs jsdom has no layout for, driven by hand. */
type Observer = { callback: (entries: object[]) => void; node?: Element; options?: IntersectionObserverInit; off: boolean }
let observers: { intersection: Observer[]; resize: Observer[] }
let frames: Map<number, FrameRequestCallback>
let queries: Record<string, boolean>
let mediaListeners: Set<() => void>

beforeEach(() => {
  observers = { intersection: [], resize: [] }
  frames = new Map()
  queries = {}
  mediaListeners = new Set()
  const fake = (list: Observer[]) => class {
    own: Observer
    constructor(callback: Observer['callback'], options?: IntersectionObserverInit) { this.own = { callback, options, off: false }; list.push(this.own) }
    observe(node: Element) { this.own.node = node }
    disconnect() { this.own.off = true }
  }
  vi.stubGlobal('IntersectionObserver', fake(observers.intersection))
  vi.stubGlobal('ResizeObserver', fake(observers.resize))
  let id = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.set(++id, callback); return id })
  vi.stubGlobal('cancelAnimationFrame', (handle: number) => { frames.delete(handle) })
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() { return Object.entries(queries).some(([part, on]) => on && query.includes(part)) },
    addEventListener: (_: string, listener: () => void) => { mediaListeners.add(listener) },
    removeEventListener: (_: string, listener: () => void) => { mediaListeners.delete(listener) },
  }))
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', (url: string) => Promise.resolve(new Response(JSON.stringify(url.endsWith('/campuses') ? { items: [] } : { items: [] }))))
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
  history.replaceState(null, '', '/')
  document.documentElement.className = ''
  delete document.documentElement.dataset.theme
})

const frame = (now: number) => act(() => {
  const due = [...frames.values()]
  frames.clear()
  for (const callback of due) callback(now)
})
const see = (node: Element, isIntersecting = true, top = 0) => act(() => {
  for (const o of observers.intersection) if (o.node === node && !o.off) o.callback([{ isIntersecting, boundingClientRect: { top } }])
})
const rect = (box: Partial<DOMRect>) => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, ...box }) as DOMRect
const pointer = (node: EventTarget, type: string, init: { clientX?: number; clientY?: number; pointerType?: string }) => {
  const event = new MouseEvent(type, { bubbles: true, ...init })
  Object.defineProperty(event, 'pointerType', { value: init.pointerType ?? 'mouse' })
  act(() => { node.dispatchEvent(event) })
}

function canvas() {
  const corners: [number, number][] = []
  const stops: string[] = []
  const context = {
    createLinearGradient: () => ({ addColorStop: (_: number, color: string) => { stops.push(color) } }),
    clearRect: () => { corners.length = 0 },
    beginPath() {}, fill() {}, scale() {},
    moveTo: (x: number, y: number) => { corners.push([x, y]) },
    lineTo: (x: number, y: number) => { corners.push([x, y]) },
    fillStyle: '',
  }
  vi.stubGlobal('CanvasRenderingContext2D', class {})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never)
  vi.stubGlobal('getComputedStyle', () => ({ color: 'rgb(12, 140, 233)' }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue(rect({ width: 1200, height: 600, bottom: 600 }))
  const view = render(<BlockWaves />)
  const node = view.container.querySelector('canvas')!
  const resize = (width: number) => {
    Object.defineProperties(node, { clientWidth: { value: width, configurable: true }, clientHeight: { value: 600, configurable: true } })
    act(() => { observers.resize[0].callback([]) })
  }
  return { ...view, node, corners, stops, resize, crest: (x: number) => Math.min(...corners.filter(([cx]) => Math.abs(cx - x) < 60).map(([, y]) => y)) }
}

test('the waves move only while on screen, in a visible tab and with motion allowed', () => {
  const wave = canvas()
  wave.resize(1200)
  expect(frames.size).toBe(0)
  see(wave.node)
  expect(frames.size).toBe(1)
  const still = JSON.stringify(wave.corners)
  frame(1000)
  frame(1040)
  expect(JSON.stringify(wave.corners)).not.toBe(still)

  see(wave.node, false)
  expect(frames.size).toBe(0)
  see(wave.node)
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  act(() => { document.dispatchEvent(new Event('visibilitychange')) })
  expect(frames.size).toBe(0)
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  queries.reduce = true
  act(() => { for (const listener of mediaListeners) listener() })
  expect(frames.size).toBe(0)
  expect(wave.corners.length).toBeGreaterThan(0)

  wave.unmount()
  expect(mediaListeners.size).toBe(0)
  expect(observers.resize[0].off).toBe(true)
})

test('the pointer lifts the columns under it until it leaves', () => {
  const wave = canvas()
  wave.resize(1200)
  see(wave.node)
  // Time stands still here, so only the pointer changes the height of a column.
  frame(1000)
  const calm = wave.crest(600)
  vi.spyOn(performance, 'now').mockReturnValue(0)
  pointer(window, 'pointermove', { clientX: 600, clientY: calm })
  for (let now = 1001; now < 1400; now += 16) frame(now)
  const lifted = wave.crest(600)
  act(() => { document.documentElement.dispatchEvent(new Event('pointerleave')) })
  for (let now = 1400; now < 3400; now += 50) frame(now)
  expect(lifted).toBeLessThan(calm - 10)
  expect(wave.crest(600)).toBeGreaterThan(lifted)
})

test('the waves are stronger beside the text on wide screens and repaint for the dark theme', async () => {
  const wave = canvas()
  wave.resize(1200)
  expect(wave.stops.slice(0, 2)).toEqual(['rgb(12 140 233 / 0.06)', 'rgb(12 140 233 / 0.11399999999999999)'])
  wave.stops.length = 0
  wave.resize(390)
  expect(wave.stops[0]).toBe(wave.stops[1])
  wave.stops.length = 0
  await act(async () => { document.documentElement.classList.add('dark') })
  expect(wave.stops[0]).toBe('rgb(12 140 233 / 0.09)')
})

test('a magnetic link leans towards a mouse, not a finger, and not with reduced motion', () => {
  render(<ButtonLink magnetic href="#x">Go</ButtonLink>)
  const link = screen.getByRole('link', { name: 'Go' })
  vi.spyOn(link, 'getBoundingClientRect').mockReturnValue(rect({ width: 100, height: 40 }))
  pointer(link, 'pointermove', { clientX: 90, clientY: 30, pointerType: 'touch' })
  expect(link.style.translate).toBe('')
  pointer(link, 'pointermove', { clientX: 90, clientY: 30 })
  expect(link.style.translate).toBe('10px 3.5px')
  pointer(link, 'pointerout', {})
  expect(link.style.translate).toBe('')
  queries.reduce = true
  pointer(link, 'pointermove', { clientX: 90, clientY: 30 })
  expect(link.style.translate).toBe('')
})

test('a number counts up once seen, while screen readers get the final value at once', () => {
  vi.spyOn(performance, 'now').mockReturnValue(0)
  const { container } = render(<I18nProvider><CountUp value={120} /></I18nProvider>)
  const [shown, read] = container.firstElementChild!.children
  expect([shown.textContent, read.textContent]).toEqual(['0', '120'])
  see(container.firstElementChild!)
  frame(450)
  expect(Number(shown.textContent)).toBeGreaterThan(60)
  expect(Number(shown.textContent)).toBeLessThan(120)
  frame(2000)
  expect(shown.textContent).toBe('120')
  expect(frames.size).toBe(0)
})

test('content below the fold waits for its turn, content in view or with reduced motion does not', () => {
  const top = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(rect({ top: 5000 }))
  const { container, unmount } = render(<Reveal>later</Reveal>)
  const node = container.firstElementChild!
  expect(node.classList).toContain('reveal-wait')
  see(node, false, 5000)
  expect(node.classList).toContain('reveal-wait')
  see(node, true)
  expect(node.classList).not.toContain('reveal-wait')
  unmount()

  queries.reduce = true
  expect(render(<Reveal>now</Reveal>).container.firstElementChild!.classList).not.toContain('reveal-wait')
  queries.reduce = false
  top.mockReturnValue(rect({ top: 0 }))
  expect(render(<Reveal>here</Reveal>).container.firstElementChild!.classList).not.toContain('reveal-wait')
})

test('scrambled text settles to the real letters', () => {
  vi.useFakeTimers()
  const { container } = render(<ScrambledText text="21ID" />)
  const shown = container.querySelector('[aria-hidden]')!
  vi.spyOn(Math, 'random').mockReturnValue(0)
  see(container.firstElementChild!)
  for (let i = 0; i < 4; i++) act(() => { vi.advanceTimersByTime(60) })
  expect(shown.textContent).toBe('21ID')
})

test('the phone scales with its box', () => {
  const { container } = render(<Phone>screen</Phone>)
  act(() => { observers.resize[0].callback([{ contentRect: { width: 453 } }]) })
  expect(container.querySelector<HTMLElement>('.phone-body')!.style.transform).toMatch(/scale\(0\.9406/)
})

test('an app card shows its own https icon, author and category, and never an unsafe icon', () => {
  const app = { slug: 'a', name: 'atlas', icon_url: 'https://cdn.example/a.png', description: 'Maps', url: 'https://a.21app.uz/', author: 'studenol', category: 'Study' }
  const { container, rerender } = render(<I18nProvider><AppCard app={app} /></I18nProvider>)
  expect(container.querySelector('img')!.getAttribute('src')).toBe(app.icon_url)
  expect(container.textContent).toContain('by studenol')
  expect(container.textContent).toContain('Study')
  rerender(<I18nProvider><AppCard app={{ ...app, icon_url: 'http://cdn.example/a.png' }} /></I18nProvider>)
  expect(container.querySelector('img')).toBeNull()
  expect(container.textContent).toContain('A')
})

test('broken answers from the portal are errors, not empty pages', async () => {
  for (const [load, name] of [[fetchApps, 'apps'], [fetchCampuses, 'campuses']] as const) {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('{}', { status: 503 })))
    await expect(load()).rejects.toThrow(`${name}: 503`)
    for (const body of ['null', '{"items":"no"}']) {
      vi.stubGlobal('fetch', () => Promise.resolve(new Response(body)))
      await expect(load()).rejects.toThrow(`${name}: unexpected response`)
    }
  }
})

test('the language comes from the address, then the saved choice, then the browser', () => {
  const Title = () => <p>{useI18n().t('apps.title')}</p>
  const show = () => { const view = render(<I18nProvider><Title /></I18nProvider>); const text = view.container.textContent; view.unmount(); return text }
  vi.stubGlobal('navigator', { language: 'ru-RU' })
  expect(show()).toBe('Приложения от студентов')
  localStorage.setItem('lang', 'en')
  expect(show()).toBe('Apps built by students')
  history.replaceState(null, '', '/?lang=ru')
  expect(show()).toBe('Приложения от студентов')
  history.replaceState(null, '', '/?lang=xx')
  vi.stubGlobal('navigator', { language: 'de' })
  localStorage.clear()
  expect(show()).toBe('Apps built by students')
  expect(() => render(<Title />)).toThrow('useI18n needs I18nProvider')
})

test('blocked storage does not stop the language or theme from changing', () => {
  vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') }, clear() {} })
  render(<App />)
  fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'ru' } })
  fireEvent.click(screen.getByRole('button', { name: 'Переключить светлую или тёмную тему' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
})

test('the theme switch remembers the choice and ripples only when motion is allowed', async () => {
  const animate = vi.fn()
  document.documentElement.animate = animate
  const transition = vi.fn((apply: () => void) => { apply(); return { ready: Promise.resolve() } })
  Object.assign(document, { startViewTransition: transition })
  try {
    render(<App />)
    const toggle = screen.getByRole('button', { name: 'Switch light or dark theme' })
    await act(async () => { fireEvent.click(toggle) })
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(animate).toHaveBeenCalledTimes(1)
    queries.reduce = true
    fireEvent.click(toggle)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('theme')).toBe('light')
    expect(transition).toHaveBeenCalledTimes(1)
  } finally {
    delete (document as Partial<Document>).startViewTransition
    delete (document.documentElement as Partial<HTMLElement>).animate
  }
})

test('the konami code or five quick logo clicks unlock the holo card for a moment', () => {
  vi.useFakeTimers()
  const { container } = render(<App />)
  const toast = () => screen.queryByText('Holo mode unlocked')
  const press = (...keys: string[]) => keys.forEach(key => fireEvent.keyDown(window, { key }))
  press('ArrowUp', 'x', 'ArrowUp', 'ArrowUp', 'ArrowDown')
  expect(toast()).toBeNull()
  press('ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'A')
  expect(toast()).toBeTruthy()
  expect(container.querySelector('.card-holo')).toBeTruthy()
  act(() => { vi.advanceTimersByTime(4000) })
  expect(toast()).toBeNull()

  const logo = container.querySelector('header a[href="#main"]:not(.sr-only)')!
  for (let i = 0; i < 4; i++) fireEvent.click(logo)
  act(() => { vi.advanceTimersByTime(3000) })
  fireEvent.click(logo)
  expect(toast()).toBeNull()
  for (let i = 0; i < 4; i++) fireEvent.click(logo)
  expect(toast()).toBeTruthy()
})

test('the header floats once scrolled, and the footer returns to the top', () => {
  const { container } = render(<App />)
  const bar = container.querySelector('header > div')!
  expect(bar.className).not.toContain('rounded-full')
  vi.stubGlobal('scrollY', 200)
  act(() => { window.dispatchEvent(new Event('scroll')) })
  expect(bar.className).toContain('rounded-full')
  fireEvent.click(screen.getByRole('button', { name: 'Back to top' }))
  expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' })
  queries.reduce = true
  fireEvent.click(screen.getByRole('button', { name: 'Back to top' }))
  expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'auto' })
})

test('the story follows the scroll, and a step button scrolls to its step', () => {
  const { container } = render(<App />)
  const story = container.querySelector<HTMLElement>('#how')!
  const track = story.firstElementChild as HTMLElement
  Object.defineProperty(track, 'offsetHeight', { value: 2800, configurable: true })
  Object.defineProperty(track.firstElementChild!, 'offsetHeight', { value: 800, configurable: true })
  const place = vi.spyOn(track, 'getBoundingClientRect')
  const scroll = (top: number) => { place.mockReturnValue(rect({ top })); act(() => { window.dispatchEvent(new Event('scroll')) }) }
  const current = () => story.querySelector('[aria-current=step]')!.textContent
  const phone = () => within(story).getByRole('img', { name: 'Sample 21ID screen' })
  expect(phone().textContent).toBe('')
  see(story)
  scroll(64)
  expect(current()).toContain('A card that travels with you')
  expect(phone().textContent).toContain('TAS_25_01')
  scroll(64 - 600)
  expect(current()).toContain('Anyone can check it')
  expect(phone().textContent).toContain('21id.uz/studenol')
  scroll(64 - 1100)
  expect(phone().textContent).toContain('my-app.21app.uz')
  fireEvent.click(within(phone()).getByText('Count my visit'))
  expect(phone().textContent).toContain('Visits: 2')
  scroll(64 - 9000)
  expect(current()).toContain('Widgets on your main screen')
  expect(phone().textContent).toContain('Campus pulse')

  scroll(64)
  fireEvent.click(within(story).getByRole('button', { name: /Anyone can check it/ }))
  expect(scrollTo).toHaveBeenLastCalledWith({ top: 750, behavior: 'smooth' })
  queries.reduce = true
  fireEvent.click(within(story).getByRole('button', { name: /A card that travels/ }))
  expect(scrollTo).toHaveBeenLastCalledWith({ top: 250, behavior: 'auto' })
})

test('the terminal types the commands once seen and the demo follows them to the live address', () => {
  vi.useFakeTimers()
  const { container } = render(<App />)
  const start = within(container.querySelector<HTMLElement>('#start')!)
  const terminal = container.querySelector('.terminal')!
  expect(start.getByText('Starts with 21id dev')).toBeTruthy()
  see(terminal.parentElement!)
  act(() => { vi.advanceTimersByTime(2500) })
  expect(start.getByText('localhost:4321')).toBeTruthy()
  act(() => { vi.advanceTimersByTime(20000) })
  expect(start.getByText('my-app.21app.uz')).toBeTruthy()
  fireEvent.click(start.getByRole('button', { name: 'Count my visit' }))
  expect(start.getByText('Visits: 1')).toBeTruthy()

  fireEvent.click(start.getByRole('button', { name: 'Replay' }))
  expect(start.getByText('Starts with 21id dev')).toBeTruthy()
  queries.reduce = true
  fireEvent.click(start.getByRole('button', { name: 'Replay' }))
  expect(start.getByText('my-app.21app.uz')).toBeTruthy()
})

test('each thing to build answers when tried', () => {
  render(<App />)
  const panel = () => within(screen.getByRole('tabpanel'))
  fireEvent.click(panel().getByRole('button', { name: 'Sign in with 21ID' }))
  expect(panel().getByText('Hello, studenol!')).toBeTruthy()
  fireEvent.click(panel().getByRole('button', { name: 'Again' }))
  expect(panel().queryByText('Hello, studenol!')).toBeNull()

  fireEvent.click(screen.getByRole('tab', { name: 'Mini-app' }))
  fireEvent.click(panel().getByRole('button', { name: 'Count my visit' }))
  expect(panel().getByText('Visits: 1')).toBeTruthy()

  fireEvent.click(screen.getByRole('tab', { name: 'Server and database' }))
  fireEvent.click(panel().getByRole('button', { name: 'Count my visit' }))
  expect(within(panel().getByRole('table')).getByText('dev-student')).toBeTruthy()

  fireEvent.click(screen.getByRole('tab', { name: 'Widget' }))
  const bars = () => screen.getByRole('tabpanel').querySelectorAll('i').length
  expect(bars()).toBe(8)
  fireEvent.click(panel().getByRole('button', { name: 'Small' }))
  expect(bars()).toBe(0)

  const tab = screen.getByRole('tab', { name: 'Widget' })
  fireEvent.keyDown(tab, { key: 'Home' })
  fireEvent.keyDown(screen.getByRole('tab', { name: 'Sign in with 21ID' }), { key: 'a' })
  expect(screen.getByRole('tab', { name: 'Sign in with 21ID' }).getAttribute('aria-selected')).toBe('true')
})

test('a copy that the browser refuses does not claim success', async () => {
  vi.stubGlobal('navigator', { language: 'en', clipboard: { writeText: () => Promise.reject(new Error('denied')) } })
  render(<App />)
  const panel = within(screen.getByRole('tabpanel'))
  await act(async () => { fireEvent.click(panel.getByRole('button', { name: 'Copy' })) })
  expect(panel.queryByText('Copied')).toBeNull()
})

test('the card tilts with the mouse, flips on click and scans step by step', () => {
  vi.useFakeTimers()
  const { container } = render(<App />)
  const flip = container.querySelector<HTMLElement>('.id-card-flip')!
  const stage = container.querySelector<HTMLElement>('.id-card')!.parentElement!
  vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue(rect({ width: 200, height: 100 }))
  pointer(stage, 'pointermove', { clientX: 200, clientY: 0, pointerType: 'touch' })
  expect(stage.style.getPropertyValue('--ry')).toBe('')
  pointer(stage, 'pointermove', { clientX: 200, clientY: 0 })
  expect([stage.style.getPropertyValue('--rx'), stage.style.getPropertyValue('--ry')]).toEqual(['7deg', '9deg'])
  pointer(stage, 'pointerout', {})
  expect(stage.style.getPropertyValue('--ry')).toBe('')

  fireEvent.click(flip)
  expect(flip.dataset.flipped).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'Flip card' }))
  expect(flip.dataset.flipped).toBe('false')

  fireEvent.click(screen.getByRole('button', { name: 'Scan the QR' }))
  act(() => { vi.advanceTimersByTime(700) })
  expect(container.querySelector('.qr-frame')).toBeTruthy()
  act(() => { vi.advanceTimersByTime(2000) })
  expect(container.querySelector('.qr-frame')).toBeNull()
  expect(screen.getByText('A published profile shows your nickname and only what you add.')).toBeTruthy()
})

test('a phone asks before tilting the card, and follows the gyroscope from where it was held', async () => {
  queries.coarse = true
  let answer = 'granted'
  vi.stubGlobal('DeviceOrientationEvent', class { static requestPermission = () => answer === 'broken' ? Promise.reject(new Error()) : Promise.resolve(answer) })
  const allow = async () => {
    const view = render(<App />)
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Tilt with the phone' })) })
    return view
  }
  const tilt = (beta: number | null, gamma: number | null) => act(() => { dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma })) })
  const view = await allow()
  const stage = view.container.querySelector<HTMLElement>('.id-card')!.parentElement!
  tilt(null, null)
  tilt(40, 0)
  tilt(40, 40)
  expect(stage.style.getPropertyValue('--ry')).toBe('9deg')
  view.unmount()
  for (const refused of ['denied', 'broken']) {
    answer = refused
    const { unmount } = await allow()
    expect(screen.queryByRole('button', { name: 'Tilt with the phone' })).toBeNull()
    unmount()
  }
  vi.stubGlobal('DeviceOrientationEvent', class {})
  const open = render(<App />)
  tilt(40, 0)
  tilt(60, 0)
  expect(open.container.querySelector<HTMLElement>('.id-card')!.parentElement!.style.getPropertyValue('--rx')).toBe('-7deg')
})

test('the built page arrives in English and the script takes it over', async () => {
  // main.tsx mounts on load, so it can only be imported after #root exists.
  const html = prerender()
  expect(html).toContain('data-prerender')
  expect(html).toContain('One student,')
  document.body.innerHTML = '<div id="root"></div>'
  document.documentElement.dataset.l10n = ''
  await act(async () => { await import('../src/main') })
  expect(document.querySelector('#root h1')!.textContent).toContain('one ID.')
  expect(document.documentElement.dataset.l10n).toBeUndefined()
  document.body.innerHTML = ''
})
