import type { BrowserContext } from '@playwright/test'
import { anonClient, PASSWORD, type TestUser } from './local'

/**
 * Moves the app's calendar to another moment without touching Date.now(), which the auth client
 * compares with real token expiry times. The app reads the calendar through `new Date()`.
 */
export async function travel(context: BrowserContext, iso: string) {
  await context.addInitScript((target) => {
    const Real = Date
    const shift = Real.parse(target) - Real.now()
    class Shifted extends Real {
      constructor(...args: []) { if (args.length) super(...args); else super(Real.now() + shift) }
    }
    globalThis.Date = Shifted as DateConstructor
  }, iso)
}

/** Starts the browser already signed in. */
export async function signInAs(context: BrowserContext, user: TestUser) {
  const { data, error } = await anonClient().auth.signInWithPassword({ email: user.email, password: PASSWORD })
  if (error) throw error
  await context.addInitScript((session) => {
    if (!localStorage.getItem('puc:test-signed-in')) {
      localStorage.setItem('puc:test-signed-in', '1')
      localStorage.setItem('puc:auth', session)
    }
  }, JSON.stringify(data.session))
}
