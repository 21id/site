import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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
const counts = { participants: null, students: null, new_30d: null, apps: 0, communities: 0, tribes: 0 }
const campus = (slug: string, en: string, country: string, extra: object) => ({ ...counts, slug, code: null, country, city: { en, ru: en, uz: en, uz_new: en, tg: en }, ...extra })
const serve = (apps: unknown[], items: unknown[] = []) => vi.stubGlobal('fetch', (url: string) =>
  respond(url.endsWith('/campuses') ? { items, totals: counts, updated_at: '' } : { items: apps }))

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
  vi.stubGlobal('fetch', (url: string) => url.endsWith('/campuses') ? respond({ items: [], totals: counts }) : down ? respond({}, 502) : respond({ items: [app] }))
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

test('campuses list Uzbekistan first, hide small user counts and can be searched', async () => {
  serve([], [
    campus('moscow-rudn', 'Moscow', 'Russia', { participants: 5000, students: 12 }),
    campus('samarkand', 'Samarkand', 'Uzbekistan', { participants: 300 }),
  ])
  render(<App />)
  const section = within(screen.getByRole('region', { name: 'Campuses' }))
  const cards = await section.findAllByRole('button', { pressed: false })
  expect(cards[0].textContent).toContain('Samarkand')
  expect(cards[0].textContent).toContain('fewer than 10 on 21ID')
  expect(cards[1].textContent).toContain('RUDN')
  expect(cards[1].textContent).toContain('12 on 21ID')
  fireEvent.change(section.getByRole('searchbox', { name: 'Find a city' }), { target: { value: 'russia' } })
  expect(section.queryByRole('button', { name: /Samarkand/ })).toBeNull()
})

test('scanning the card turns it into the verified profile', () => {
  serve([])
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Scan the QR' }))
  expect(screen.getByText('A check shows only nickname and campus.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Back to the card' }))
  expect(screen.queryByText('A check shows only nickname and campus.')).toBeNull()
})
