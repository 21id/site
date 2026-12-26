// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'

const docker = (...args: string[]) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
// The exact image production serves from.
const image = readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8').match(/^FROM (nginxinc\S+)/m)![1]
const available = (() => { try { docker('info'); return true } catch { return false } })()

describe.skipIf(!available)('nginx short profile links', () => {
  let container = ''
  let base = ''
  beforeAll(async () => {
    const card = fileURLToPath(new URL('../public/card', import.meta.url))
    const config = fileURLToPath(new URL('../nginx.conf', import.meta.url))
    container = docker('run', '--detach', '--rm', '--publish', '127.0.0.1::8080', '--volume', `${config}:/etc/nginx/conf.d/default.conf:ro`, '--volume', `${card}:/usr/share/nginx/html/card:ro`, image)
    base = `http://${docker('port', container, '8080').split('\n')[0]}`
    await vi.waitFor(() => fetch(`${base}/x.y`), { timeout: 15000 })
  }, 90000)
  afterAll(() => { if (container) docker('rm', '--force', container) })

  const get = async (path: string) => {
    const response = await fetch(base + path, { redirect: 'manual' })
    return [response.status, response.headers.get('location')]
  }

  test('redirects nicknames to the portal', async () => {
    expect(await get('/alex')).toEqual([302, 'https://app.21id.uz/@alex'])
    expect(await get('/Studenol/')).toEqual([302, 'https://app.21id.uz/@Studenol'])
    expect(await get('/ru')).toEqual([302, 'https://app.21id.uz/@ru'])
  })
  test('redirects the /about form printed in the card QR code', async () => {
    expect(await get('/studenol/about')).toEqual([302, 'https://app.21id.uz/@studenol'])
    expect(await get('/alex/about/')).toEqual([302, 'https://app.21id.uz/@alex'])
    expect((await get('/admin/about'))[0]).toBe(404)
  })
  test('never lets a missing asset be cached', async () => {
    for (const path of ['/assets/gone.js', '/card/gone.webp']) {
      const response = await fetch(base + path)
      expect([response.status, response.headers.get('cache-control')], path).toEqual([404, 'no-cache'])
    }
    expect((await fetch(`${base}/card/photo.webp`)).headers.get('cache-control')).toBe('public, max-age=86400')
  })
  test('keeps reserved names and files', async () => {
    for (const path of ['/admin', '/API', '/assets/', '/card']) expect((await get(path))[0], path).toBe(404)
    expect(await get('/docs')).toEqual([302, 'https://docs.21id.uz/'])
    expect((await get('/robots.txt'))[1]).toBeNull()
  })
  test('does not treat other paths as nicknames', async () => {
    for (const path of ['/toolongnick', '/abc1', '/alex/x']) expect((await get(path))[0], path).toBe(404)
  })
})
