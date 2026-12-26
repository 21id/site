import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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

test('switching language translates the page, sets lang and keeps the choice', async () => {
  vi.stubGlobal('fetch', () => respond({ items: [] }))
  render(<App />)
  fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'ru' } })
  expect(screen.getByRole('heading', { name: 'Что умеет 21ID' })).toBeTruthy()
  expect(document.documentElement.lang).toBe('ru')
  expect(location.search).toBe('?lang=ru')
  expect(localStorage.getItem('lang')).toBe('ru')
  fireEvent.change(screen.getByRole('combobox', { name: 'Язык' }), { target: { value: 'uz_new' } })
  expect(document.documentElement.lang).toBe('uz-Latn')
})

test('?lang= opens the page in that language', () => {
  vi.stubGlobal('fetch', () => respond({ items: [] }))
  history.replaceState(null, '', '/?lang=tg')
  render(<App />)
  expect(screen.getByRole('heading', { name: '21ID чӣ кор мекунад' })).toBeTruthy()
})

test('a failed app list shows an error and retry loads it', async () => {
  const fetch = vi.fn().mockImplementationOnce(() => respond({ detail: 'down' }, 502)).mockImplementation(() => respond({ items: [app] }))
  vi.stubGlobal('fetch', fetch)
  render(<App />)
  expect((await screen.findByRole('alert')).textContent).toContain('Could not load the app list.')
  expect(screen.queryByText('No apps are listed yet')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect((await screen.findAllByRole('heading', { name: 'Demo app' })).length).toBeGreaterThan(0)
  expect(screen.queryByRole('alert')).toBeNull()
})

test('an empty list says so, and non-https links are dropped', async () => {
  vi.stubGlobal('fetch', () => respond({ items: [{ ...app, url: 'javascript:alert(1)' }] }))
  render(<App />)
  expect(await screen.findByRole('heading', { name: 'No apps are listed yet' })).toBeTruthy()
})
