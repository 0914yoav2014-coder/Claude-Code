import { expect, test } from '@playwright/test'
import { dateOfDay } from '../../src/lib/challenge'
import { createUser, seedDays, setServerTime } from '../support/local'
import { signInAs, travel } from '../support/page'

const NOW = '2027-02-09T10:00:00Z'
test.beforeAll(() => setServerTime(NOW))

test('invite, join, compare, cheer, remove', async ({ page, context, browser }) => {
  const ann = await createUser('ann'), bob = await createUser('bob')
  await seedDays(ann.id, Array.from({ length: 40 }, (_, i) => ({ date: dateOfDay(i + 1), reps: i + 1 })))
  await seedDays(bob.id, [{ date: dateOfDay(1), reps: 1 }, { date: dateOfDay(40), reps: 12 }])
  await travel(context, NOW)
  await signInAs(context, ann)
  await page.goto('/friends')
  await expect(page.getByText("It's just you so far")).toBeVisible()
  const link = (await page.getByLabel('Your invite link').filter({ hasText: '/invite/' }).textContent())!

  // Bob opens the link signed out, signs in, and lands back on the invitation.
  const phone = await browser.newContext()
  await travel(phone, NOW)
  const bobs = await phone.newPage()
  await bobs.goto(link)
  await expect(bobs.getByRole('heading', { name: `${ann.username} wants you in` })).toBeVisible()
  await bobs.getByRole('link', { name: 'I already have one' }).click()
  await bobs.getByLabel('Email').fill(bob.email)
  await bobs.getByLabel('Password', { exact: true }).fill('correct-horse-9')
  await bobs.getByRole('button', { name: 'Sign in' }).click()
  await bobs.getByRole('button', { name: `Add ${ann.username} as a friend` }).click()
  await expect(bobs).toHaveURL(/friends$/)
  const rows = bobs.getByRole('listitem').filter({ hasText: /Rank/ })
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(0)).toContainText(ann.username)
  await expect(rows.nth(0)).toContainText('Done with 40')
  await expect(rows.nth(0)).toContainText('820 push-ups')
  await expect(rows.nth(1)).toContainText('12 of 40 today')

  await bobs.getByRole('link', { name: new RegExp(ann.username) }).click()
  await expect(bobs.getByRole('row', { name: /days completed/ })).toHaveText('days completed140')
  await expect(bobs.locator('.recharts-line-curve')).toHaveCount(2)
  await bobs.getByRole('button', { name: 'Impressive!' }).click()
  await expect(bobs.getByRole('button', { name: /Impressive!.*sent/ })).toBeDisabled()

  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Cheers from friends' })).toContainText(`${bob.username} Impressive!`)
  await page.getByRole('button', { name: 'Dismiss cheers' }).click()

  // Ann hides her counts; Bob stops seeing them.
  await page.goto('/settings/privacy')
  const counts = page.getByRole('switch', { name: 'Share my push-up counts' })
  await counts.click()
  await expect(counts).toHaveAttribute('aria-checked', 'false')
  await page.waitForTimeout(500)
  await bobs.goto('/friends')
  await expect(rows.nth(0)).toContainText('Push-ups private')
  await expect(rows.nth(0)).not.toContainText('with 40')

  await rows.nth(0).getByRole('link').click()
  await bobs.getByRole('button', { name: 'Remove friend' }).click()
  await bobs.getByRole('dialog').getByRole('button', { name: 'Remove friend' }).click()
  await expect(bobs.getByText("It's just you so far")).toBeVisible()

  // Joining again by typing the code.
  await bobs.getByLabel('Got an invite?').fill('nope')
  await bobs.getByRole('button', { name: 'Open' }).click()
  await expect(bobs.getByRole('alert')).toContainText('10-character code')
  await bobs.getByLabel('Got an invite?').fill(link)
  await bobs.getByRole('button', { name: 'Open' }).click()
  await expect(bobs.getByRole('button', { name: `Add ${ann.username} as a friend` })).toBeVisible()
  await page.goto('/friends')
  await page.getByRole('button', { name: 'New link' }).click()
  await page.getByRole('button', { name: 'Create new link' }).click()
  await expect(page.getByText('New invite link created')).toBeVisible()
  await bobs.reload()
  await expect(bobs.getByRole('heading', { name: "This invite isn't active" })).toBeVisible()
})
