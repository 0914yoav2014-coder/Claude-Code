import { expect, test } from '@playwright/test'
import { admin, createUser, sql } from '../support/local'
import { clearMail, latestMail } from '../support/mail'
import { signInAs } from '../support/page'

const fresh = (name: string) => `${name}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}@example.com`

test('sign up, confirm by code, onboard, log out, log in', async ({ page }) => {
  const email = fresh('new')
  const username = `u_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
  await page.goto('/')
  await expect(page).toHaveURL(/welcome/)
  await page.getByRole('link', { name: 'Create account' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill('short')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('alert')).toContainText('at least 8')
  await page.getByLabel('Password', { exact: true }).fill('a-good-password')
  await page.getByRole('button', { name: 'Create account' }).click()

  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible()
  const mail = await latestMail(email)
  await page.getByLabel('Code from the email').fill('000000')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('alert')).toContainText('expired')
  await page.getByLabel('Code from the email').fill(mail.code)
  await page.getByRole('button', { name: 'Continue' }).click()

  await expect(page.getByRole('slider', { name: 'Day of the year' })).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  const more = page.getByRole('button', { name: 'One more' })
  for (let i = 0; i < 6; i++) await more.click()
  await expect(page.getByText("You're halfway there!")).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByLabel('Username').fill(username)
  await expect(page.getByText(`${username} is available`)).toBeVisible()
  await page.getByRole('button', { name: 'Save and continue' }).click()
  await page.getByRole('button', { name: 'Start the challenge' }).click()
  await expect(page.getByRole('progressbar', { name: "Today's push-ups" })).toBeVisible()

  await page.goto('/settings')
  await expect(page.getByText(username).last()).toBeVisible()
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL(/welcome/)
  // Nothing personal stays behind on a shared device.
  await page.waitForTimeout(500)
  const left = await page.evaluate(() => JSON.stringify({ ...localStorage }))
  expect(left).not.toContain(username)
  expect(left).not.toContain(email)

  await page.getByRole('link', { name: 'Sign in' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText("don't match")
  await page.getByLabel('Password', { exact: true }).fill('a-good-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('progressbar', { name: "Today's push-ups" })).toBeVisible()
})

test('password reset link works in a different browser than the one that asked', async ({ page, browser }) => {
  const user = await createUser('forgot')
  await page.goto('/login')
  await page.getByRole('link', { name: 'Forgot password?' }).click()
  await page.getByLabel('Email').fill(user.email)
  await page.getByRole('button', { name: 'Email me a link' }).click()
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible()

  const other = await (await browser.newContext()).newPage()
  const { link } = await latestMail(user.email)
  await other.goto(link)
  await other.getByLabel('New password').fill('brand-new-password')
  await other.getByRole('button', { name: 'Save password' }).click()
  await expect(other.getByRole('progressbar', { name: "Today's push-ups" })).toBeVisible()
  await other.goto(link) // a used link says so
  await expect(other.getByText(/expired or was already used/)).toBeVisible()

  // And the code path, for the Home Screen app.
  await clearMail(user.email)
  await page.getByRole('button', { name: 'Send it again' }).click()
  await page.getByLabel('Code from the email').fill((await latestMail(user.email)).code)
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByLabel('New password').fill('another-new-password')
  await page.getByRole('button', { name: 'Save password' }).click()
  await expect(page.getByRole('progressbar', { name: "Today's push-ups" })).toBeVisible()
})

test('profile: picture, username, colour', async ({ page, context }) => {
  const user = await createUser('pic')
  await signInAs(context, user)
  await page.goto('/settings/profile')
  await page.locator('input[type=file]').setInputFiles('public/icons/icon-512.png')
  await expect(page.getByText('Picture updated')).toBeVisible()
  const { data } = await admin.from('profiles').select('avatar_path').eq('id', user.id).single()
  expect(data!.avatar_path).toMatch(new RegExp(`^${user.id}/`))
  const loaded = () => page.locator('main img').first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)
  await expect.poll(loaded).toBe(384)
  await page.getByRole('button', { name: 'Violet' }).click()
  await expect(page.getByRole('button', { name: 'Violet' })).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Violet' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Remove' }).click()
  await expect(page.getByText('Add picture')).toBeVisible()
  await expect.poll(async () => (await admin.storage.from('avatars').list(user.id)).data).toEqual([])
})

test('delete account asks first, then removes everything', async ({ page, context }) => {
  const user = await createUser('bye')
  await signInAs(context, user)
  await page.goto('/settings/account')
  await page.getByRole('button', { name: 'Delete account' }).click()
  const confirm = page.getByRole('dialog').getByRole('button', { name: 'Delete account' })
  await expect(confirm).toBeDisabled()
  await page.getByLabel('Type DELETE to confirm').fill('delete')
  await confirm.click()
  await expect(page).toHaveURL(/welcome/)
  expect(await sql('select 1 from auth.users where id = $1', [user.id])).toEqual([])
})
