import { expect, test, type Page } from '@playwright/test'
import { dateOfDay } from '../../src/lib/challenge'
import { createUser, seedDays, setServerTime, sql, type TestUser } from '../support/local'
import { signInAs, travel } from '../support/page'

// Day 40. The server clock is shared, so every project uses the same moment.
const NOW = '2027-02-09T10:00:00Z'
test.beforeAll(() => setServerTime(NOW))

const ring = (page: Page) => page.getByRole('progressbar', { name: "Today's push-ups" })
const count = (page: Page) => page.getByLabel('Push-ups completed')
const stored = async (u: TestUser, date = '2027-02-09') =>
  (await sql<{ completed_reps: number; is_rest_day: boolean }>('select completed_reps, is_rest_day from public.daily_progress where user_id = $1 and record_date = $2', [u.id, date]))[0]

test('record, edit, complete, celebrate, and see it on another device', async ({ page, context, browser }) => {
  const user = await createUser('track')
  await seedDays(user.id, Array.from({ length: 39 }, (_, i) => ({ date: dateOfDay(i + 1), reps: i + 1 })))
  await travel(context, NOW)
  await signInAs(context, user)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Tuesday, February 9' })).toBeVisible()
  await expect(page.getByText('Day 40 of 365')).toBeVisible()
  await expect(ring(page)).toHaveAttribute('aria-valuetext', '0 of 40')
  await expect(page.getByText("Let's get started!")).toBeVisible()

  await page.getByRole('button', { name: 'One more' }).click()
  await expect(ring(page)).toHaveAttribute('aria-valuetext', '1 of 40')
  await page.getByRole('button', { name: 'Add 10' }).click()
  await expect(page.getByText("You're making progress!")).toBeVisible()
  await count(page).fill('20')
  await expect(page.getByText("You're halfway there!")).toBeVisible()
  await expect(page.getByText('50%')).toBeVisible()
  await page.getByRole('button', { name: 'Add 10' }).click()
  await expect(page.getByText('Only 10 more to go!')).toBeVisible()
  await page.getByRole('button', { name: 'One less' }).click()
  await expect(count(page)).toHaveValue('29')
  await expect.poll(() => stored(user)).toMatchObject({ completed_reps: 29 })

  await page.getByRole('button', { name: 'All done' }).click()
  const party = page.getByRole('dialog', { name: 'GOAL COMPLETED!' })
  await expect(party).toBeVisible()
  await expect(party).toContainText('You did it. Another day conquered.')
  await expect(party.locator('dl')).toHaveText('push-ups today40day streak40days completed40push-ups in total820')
  await expect(party).toContainText('Tomorrow: 41 push-ups')
  await party.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(party).toBeHidden()
  await expect(page.getByText('Goal completed!')).toBeVisible()

  const other = await browser.newContext()
  await travel(other, NOW)
  await signInAs(other, user)
  const tablet = await other.newPage()
  await tablet.goto('/')
  await expect(ring(tablet)).toHaveAttribute('aria-valuetext', '40 of 40')
  await count(tablet).fill('45')
  await expect.poll(() => stored(user)).toMatchObject({ completed_reps: 45 })
  await page.reload()
  await expect(count(page)).toHaveValue('45')
})

test('unlocks achievements while celebrating, and hides them when turned off', async ({ page, context }) => {
  const user = await createUser('ach')
  await travel(context, NOW)
  await signInAs(context, user)
  await page.goto('/')
  await count(page).fill('120')
  await expect(page.getByRole('dialog')).toContainText('Achievements unlocked: First Step, 100 Club')
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await page.getByRole('link', { name: 'Achievements' }).click()
  await expect(page.getByText('2 of 12')).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: '500 Club' })).toContainText('120 of 500 push-ups')
  await expect(page.getByRole('listitem').filter({ hasText: 'First Step' })).toContainText('Unlocked Feb 9, 2027')
  await page.getByRole('link', { name: 'Turn achievements off' }).click()
  await page.getByRole('switch', { name: 'Show achievements' }).click()
  await expect(page.getByRole('link', { name: 'Achievements', exact: true })).toBeHidden()
  await page.goto('/achievements')
  await page.getByRole('button', { name: 'Turn on achievements' }).click()
  await expect(page.getByText('2 of 12')).toBeVisible()
})

test('rest days keep the streak; the calendar edits past days', async ({ page, context }) => {
  const user = await createUser('rest')
  await seedDays(user.id, Array.from({ length: 38 }, (_, i) => ({ date: dateOfDay(i + 1), reps: i + 1 })))
  await travel(context, NOW)
  await signInAs(context, user)
  await page.goto('/')
  const streak = page.locator('dl', { hasText: 'day streak' }).locator('div', { hasText: 'day streak' }).locator('dd')
  await expect(streak).toHaveText('0') // yesterday, day 39, is missing
  await page.getByRole('button', { name: 'Mark as rest day' }).click()
  await expect(page.getByText('Rest day. Your streak is safe.')).toBeVisible()
  await expect.poll(() => stored(user)).toMatchObject({ is_rest_day: true })

  await page.goto('/progress')
  await expect(page.getByRole('button', { name: /February 10, goal 41, upcoming/ })).toBeDisabled()
  await page.getByRole('button', { name: /February 8, goal 39, incomplete/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Monday, February 8' })
  await sheet.getByRole('button', { name: 'Set to 39' }).click()
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Feb 8 completed')).toBeVisible()
  await expect(page.getByRole('button', { name: /February 8, goal 39, completed/ })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Overall statistics' })).toHaveText(/780.*39current streak|current streak39/)
  await page.goto('/')
  await expect(streak).toHaveText('39')
})

test('progress page: months, comparison, charts', async ({ page, context }) => {
  const user = await createUser('prog')
  await seedDays(user.id, Array.from({ length: 40 }, (_, i) => ({ date: dateOfDay(i + 1), reps: i === 4 ? 0 : i + 1 })))
  await travel(context, NOW)
  await signInAs(context, user)
  await page.goto('/progress')
  const heading = page.getByRole('heading', { name: 'February and January' })
  await expect(heading).toBeVisible()
  // First 9 days: February 32…40 = 324, January 1…9 without day 5 = 40.
  await expect(page.locator('section', { has: heading }).locator('dl')).toContainText('284')
  await expect(page.locator('.recharts-line-curve')).toHaveCount(2)
  await expect(page.locator('.recharts-bar-rectangle path').first()).toBeVisible()
  await page.getByRole('radio', { name: 'Completed' }).click()
  await page.getByText('Show as table').click()
  await expect(page.getByRole('row', { name: /January/ })).toHaveText(/January491300?97%/)
  await page.getByRole('button', { name: 'Previous month' }).click()
  await expect(page.getByRole('heading', { name: 'January 2027' })).toBeVisible()
  await expect(page.getByText('January is the first month')).toBeVisible()
})

test('offline: opens, records, survives a restart, syncs later', async ({ page, context, browserName }) => {
  // Playwright's WebKit build can't load a page through a service worker while offline.
  const reloads = browserName === 'chromium'
  const user = await createUser('off')
  await travel(context, NOW)
  await signInAs(context, user)
  await page.goto('/')
  await expect(ring(page)).toBeVisible()
  if (reloads) await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await count(page).fill('17')
  await expect(page.getByText(/You're offline/)).toBeVisible()
  if (reloads) {
    // A day later the sign-in token has expired and can't be renewed without a connection.
    await page.evaluate(() => {
      const session = JSON.parse(localStorage.getItem('puc:auth')!)
      localStorage.setItem('puc:auth', JSON.stringify({ ...session, expires_at: 1_700_000_000 }))
    })
    await page.reload()
    await expect(count(page)).toHaveValue('17')
    await page.getByRole('link', { name: 'Progress' }).click()
    await expect(page.getByRole('heading', { name: 'Progress' })).toBeVisible()
  }
  expect(await stored(user)).toBeUndefined()
  await context.setOffline(false)
  await expect.poll(() => stored(user), { timeout: 15_000 }).toMatchObject({ completed_reps: 17 })
  await expect(page.getByText(/You're offline/)).toBeHidden()
})

test('reset needs a typed confirmation and clears everything', async ({ page, context }) => {
  const user = await createUser('reset')
  await seedDays(user.id, [{ date: dateOfDay(1), reps: 500 }])
  await travel(context, NOW)
  await signInAs(context, user)
  await page.goto('/settings/challenge')
  await page.getByRole('button', { name: 'Reset Challenge' }).click()
  const go = page.getByRole('button', { name: 'Delete everything' })
  await expect(go).toBeDisabled()
  await page.getByLabel('Type RESET to confirm').fill('RESET')
  await go.click()
  await expect(page.getByText('Challenge reset')).toBeVisible()
  expect(await sql('select 1 from public.daily_progress where user_id = $1', [user.id])).toEqual([])
  await page.getByRole('link', { name: 'Home' }).click()
  await expect(ring(page)).toHaveAttribute('aria-valuetext', '0 of 40')
})
