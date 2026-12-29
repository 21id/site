import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../src/app'

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); history.replaceState(null, '', '/') })

const respond = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }))
const app = { slug: 'demo', name: 'Demo app', icon_url: null, description: 'Fixture', url: 'https://demo.21app.uz/', author: null }
const counts = { students: null, new_30d: null, apps: 0, communities: 0, tribes: 0 }
const campus = (slug: string, en: string, extra: object) => ({ ...counts, slug, code: null, city: { en, ru: en, uz: en, uz_new: en, tg: en }, ...extra })
const serve = (apps: unknown[], items: unknown[] = []) => vi.stubGlobal('fetch', (url: string) =>
  respond(url.endsWith('/campuses') ? { items, updated_at: '' } : { items: apps }))

test('switching language translates the page, sets lang and keeps the choice', () => {
  serve([])
  render(<App />)
  fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'ru' } })
  expect(screen.getByRole('heading', { name: 'Приложения от студентов' })).toBeTruthy()
  expect(document.documentElement.lang).toBe('ru')
  expect(location.search).toBe('?lang=ru')
  expect(localStorage.getItem('lang')).toBe('ru')
  fireEvent.change(screen.getByRole('combobox', { name: 'Язык' }), { target: { value: 'uz_new' } })
  expect(document.documentElement.lang).toBe('uz-Latn')
})

test('?lang= opens the page in that language', () => {
  serve([])
  history.replaceState(null, '', '/?lang=tg')
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Барномаҳои сохтаи донишҷӯён' })).toBeTruthy()
})

test('a failed app list shows an error and retry loads it', async () => {
  let down = true
  vi.stubGlobal('fetch', (url: string) => url.endsWith('/campuses') ? respond({ items: [] }) : down ? respond({}, 502) : respond({ items: [app] }))
  render(<App />)
  expect((await screen.findByRole('alert')).textContent).toContain('Could not load the app list.')
  down = false
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('link', { name: /Demo app/ })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
})

test('an empty list says so, and non-https links are dropped', async () => {
  serve([{ ...app, url: 'javascript:alert(1)' }])
  render(<App />)
  expect(await screen.findByRole('heading', { name: 'The first apps are on their way' })).toBeTruthy()
})

test('apps are filtered by category and search', async () => {
  serve([...['demo', 'two', 'three'].map(slug => ({ ...app, slug, name: slug === 'demo' ? 'Demo app' : slug, category: 'Games' })), { ...app, slug: 'b', name: 'Books', url: 'https://books.21app.uz/', category: 'Study' }])
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Study' }))
  expect(screen.queryByRole('link', { name: /Demo app/ })).toBeNull()
  expect(screen.getByRole('link', { name: /Books/ })).toBeTruthy()
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search apps' }), { target: { value: 'zzz' } })
  expect(screen.getByText('Nothing matches. Try another word.')).toBeTruthy()
})

test('each campus shows its city, coat of arms and numbers, hiding small counts', async () => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))
  serve([], [campus('tashkent', 'Tashkent', { students: 120, apps: 3 }), campus('samarkand', 'Samarkand', {})])
  render(<App />)
  const section = within(screen.getByRole('region', { name: 'Campuses' }))
  const [tashkent, samarkand] = await section.findAllByRole('article')
  expect(tashkent.textContent).toContain('120students on 21ID')
  expect(tashkent.querySelector('img')?.getAttribute('src')).toBe('/emblems/tashkent.webp')
  expect(samarkand.textContent).toContain('Samarkand')
  expect(samarkand.textContent).toContain('fewer than 10students on 21ID')
})

test('every sign-in action is the official button and opens the portal', () => {
  serve([])
  render(<App />)
  const buttons = screen.getAllByRole('link', { name: 'Sign in with 21ID' })
  expect(buttons).toHaveLength(3)
  for (const button of buttons) {
    expect(button.getAttribute('href')).toBe('https://app.21id.uz')
    expect(button.className).toContain('id21-sign-in')
  }
})

test('scanning the card turns it into the verified profile', () => {
  serve([])
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Scan the QR' }))
  expect(screen.getByText('A published profile shows your nickname and only what you add.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Back to the card' }))
  expect(screen.queryByText('A published profile shows your nickname and only what you add.')).toBeNull()
})

test('the code samples are tabs that arrow keys move through, and the panel follows', () => {
  serve([])
  render(<App />)
  const first = screen.getByRole('tab', { name: 'Sign in with 21ID' })
  expect(first.getAttribute('aria-selected')).toBe('true')
  first.focus()
  fireEvent.keyDown(first, { key: 'ArrowLeft' })
  const widget = screen.getByRole('tab', { name: 'Widget' })
  expect(document.activeElement).toBe(widget)
  expect(screen.getByRole('tabpanel', { name: 'Widget' }).textContent).toContain('connectWidget')
  fireEvent.keyDown(widget, { key: 'ArrowRight' })
  expect(document.activeElement).toBe(first)
})

test('a copied sample is exactly the code on the page', async () => {
  serve([])
  const writeText = vi.fn(() => Promise.resolve())
  vi.stubGlobal('navigator', { language: 'en', clipboard: { writeText } })
  render(<App />)
  fireEvent.click(screen.getByRole('tab', { name: 'Server and database' }))
  const panel = within(screen.getByRole('tabpanel'))
  fireEvent.click(panel.getByRole('button', { name: 'Copy' }))
  expect(await panel.findByText('Copied')).toBeTruthy()
  expect(writeText).toHaveBeenCalledWith(panel.getByLabelText('src/server.ts').textContent)
})

test('a request wakes the server once, and its data stays while it sleeps', () => {
  vi.useFakeTimers()
  try {
    serve([])
    render(<App />)
    const hosting = within(screen.getByRole('region', { name: 'Your server sleeps until someone needs it' }))
    const send = hosting.getByRole('button', { name: 'Send a request' })
    fireEvent.click(send)
    fireEvent.click(send)
    expect(hosting.getByRole('status').textContent).toBe('Starting…')
    act(() => { vi.advanceTimersByTime(2000) })
    expect(hosting.getByRole('status').textContent).toBe('Server awake')
    expect(hosting.getByText('{"visits":1}', { exact: false })).toBeTruthy()
    fireEvent.click(hosting.getByRole('button', { name: 'Let 5 minutes pass' }))
    expect(hosting.getByRole('status').textContent).toBe('Server asleep')
    expect(hosting.getByText('{"visits":1}', { exact: false })).toBeTruthy()
  } finally { vi.useRealTimers() }
})

test('guides open in Russian for Russian readers and in English for the languages without a translation', () => {
  serve([])
  history.replaceState(null, '', '/?lang=ru')
  render(<App />)
  expect(screen.getByRole('link', { name: 'Старт за пять минут' }).getAttribute('href')).toBe('https://docs.21id.uz/ru/mini-apps/quickstart')
  fireEvent.change(screen.getByRole('combobox', { name: 'Язык' }), { target: { value: 'tg' } })
  expect(screen.getByRole('link', { name: 'Оғоз дар панҷ дақиқа' }).getAttribute('href')).toBe('https://docs.21id.uz/en/mini-apps/quickstart')
})
