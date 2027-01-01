import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { dateOfDay } from '../../src/lib/challenge'
import { befriend, createUser, seedDays, setServerTime, sql, type TestUser } from '../support/local'
import { signInAs, travel } from '../support/page'

const NOW = '2027-02-09T10:00:00Z'
let user: TestUser, friend: TestUser
test.beforeAll(async () => {
  await setServerTime(NOW)
  user = await createUser('ui'); friend = await createUser('pal')
  await befriend(user, friend)
  for (const u of [user, friend]) await seedDays(u.id, Array.from({ length: 35 }, (_, i) => ({ date: dateOfDay(i + 1), reps: i % 9 ? i + 1 : 0, rest: i % 9 === 0 })))
})
test.beforeEach(async ({ context }) => { await travel(context, NOW); await signInAs(context, user) })

const paths = () => ['/', '/progress', '/achievements', '/friends', `/friends/${friend.id}`, '/settings', '/settings/profile', '/settings/reminders', '/settings/privacy', '/settings/challenge', '/settings/account', '/onboarding', '/nowhere']

test('no sideways scrolling, touch-sized controls, no iOS input zoom', async ({ page }, info) => {
  const sizes = info.project.name.startsWith('desktop') ? [{ width: 320, height: 640 }, { width: 820, height: 1180 }, { width: 1440, height: 900 }] : [page.viewportSize()!]
  for (const size of sizes) {
    await page.setViewportSize(size)
    for (const path of paths()) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await page.waitForTimeout(250)
      const found = await page.evaluate(() => {
        const small = [...document.querySelectorAll<HTMLElement>('button, a[href], input, summary')].filter((el) => {
          const r = el.getBoundingClientRect()
          const label = el instanceof HTMLInputElement && el.type === 'file' ? el.closest('label')!.getBoundingClientRect() : r
          return r.width > 0 && !el.closest('.sr-only') && !el.classList.contains('sr-only') && (label.height < 36 || label.width < 36)
        }).map((el) => `${el.tagName} ${el.textContent || el.ariaLabel}`)
        const zoom = [...document.querySelectorAll('input')].filter((i) => parseFloat(getComputedStyle(i).fontSize) < 16).length
        return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, small, zoom }
      })
      expect(found, `${path} at ${size.width}px`).toEqual({ overflow: 0, small: [], zoom: 0 })
    }
  }
})

test('keeps clear of the Dynamic Island, notch and home indicator', async ({ page, isMobile }, info) => {
  test.skip(!isMobile, 'phones only')
  const landscape = info.project.name.includes('landscape')
  // What iOS reports for an iPhone 15 Pro opened from the Home Screen.
  const inset = landscape ? { top: 0, right: 59, bottom: 21, left: 59 } : { top: 59, right: 0, bottom: 34, left: 0 }
  await page.addInitScript((i) => document.addEventListener('DOMContentLoaded', () => {
    const s = document.documentElement.style
    s.setProperty('--sat', `${i.top}px`); s.setProperty('--sar', `${i.right}px`); s.setProperty('--sab', `${i.bottom}px`); s.setProperty('--sal', `${i.left}px`)
  }), inset)
  for (const path of ['/', '/progress', '/friends', `/friends/${friend.id}`, '/settings']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.waitForTimeout(250)
    const bad = await page.evaluate((i) => {
      const hits = [...document.querySelectorAll<HTMLElement>('h1, button, a[href], input')].filter((el) => {
        const r = el.getBoundingClientRect()
        if (!r.width || el.classList.contains('sr-only')) return false
        const fixed = !!el.closest('nav[aria-label=Main]')
        return r.left < i.left - 1 || r.right > innerWidth - i.right + 1 || (!fixed && r.top + scrollY < i.top) || (fixed && r.bottom > innerHeight - i.bottom + 1)
      })
      return hits.map((el) => `${el.tagName} ${el.textContent || el.ariaLabel}`)
    }, inset)
    expect(bad, path).toEqual([])
  }
})

test('themes switch at once, persist, and both pass contrast checks', async ({ page }) => {
  test.setTimeout(90_000)
  for (const theme of ['Light', 'Dark']) {
    await page.goto('/settings')
    await page.getByRole('radio', { name: theme }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme.toLowerCase())
    await expect.poll(async () => (await sql<{ theme: string }>('select theme from public.user_settings where user_id = $1', [user.id]))[0]!.theme).toBe(theme.toLowerCase())
    for (const path of paths().slice(0, -2)) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme.toLowerCase())
      await page.waitForTimeout(400)
      const { violations } = await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`), `${theme} ${path}`).toEqual([])
    }
  }
})

test('signed-out screens and onboarding pass the same checks', async ({ browser, page }) => {
  const check = async (p: typeof page, path: string) => {
    await p.goto(path)
    await expect(p.getByRole('heading', { level: 1 })).toBeVisible()
    await p.waitForTimeout(400)
    const { violations } = await new AxeBuilder({ page: p as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`), path).toEqual([])
    expect(await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBe(0)
  }
  const guest = await (await browser.newContext({ viewport: page.viewportSize() })).newPage()
  for (const path of ['/welcome', '/login', '/signup', '/forgot-password', '/invite/0000000000']) await check(guest, path)
  await check(page, '/onboarding')
  await check(page, '/nowhere')
})

test('reminder settings are saved per weekday', async ({ page }) => {
  const u = user
  await page.goto('/settings/reminders')
  await page.getByRole('switch', { name: 'Daily reminders' }).click()
  const monday = page.getByLabel('Monday reminder time')
  await expect(monday).toBeEnabled()
  await monday.fill('07:15'); await monday.blur()
  await page.getByRole('switch', { name: 'Saturday' }).click()
  await page.getByRole('switch', { name: 'Second reminder' }).click()
  const extra = page.getByLabel('Second reminder time')
  await extra.fill('21:45'); await extra.blur()
  const saved = async () => (await sql('select enabled, weekly_times::text[] as t, extra_enabled, extra_time::text as e from public.notification_preferences where user_id = $1', [u.id]))[0]
  await expect.poll(saved).toEqual({ enabled: true, t: ['18:00:00', '07:15:00', '18:00:00', '18:00:00', '18:00:00', '18:00:00', null], extra_enabled: true, e: '21:45:00' })
  await page.getByRole('switch', { name: 'Daily reminders' }).click()
  await page.getByRole('switch', { name: 'Saturday' }).isDisabled()
  await sql(`update public.notification_preferences set enabled = false, extra_enabled = false, weekly_times = array_fill('18:00'::time, array[7]) where user_id = $1`, [u.id])
})
