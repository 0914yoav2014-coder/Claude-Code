import { expect, test } from '@playwright/test'

test('installs as a full-screen app called PushUp Challenge', async ({ page, request }) => {
  await page.goto('/')
  const manifest = await (await request.get((await page.locator('link[rel=manifest]').getAttribute('href'))!)).json()
  expect(manifest).toMatchObject({ name: 'PushUp Challenge', display: 'standalone', start_url: '/', theme_color: '#000000', background_color: '#000000' })
  for (const icon of manifest.icons) expect((await request.get(icon.src)).headers()['content-type']).toBe('image/png')

  const head = (selector: string, attribute: string) => page.locator(`head ${selector}`).getAttribute(attribute)
  expect(await head('meta[name=apple-mobile-web-app-capable]', 'content')).toBe('yes')
  expect(await head('meta[name=apple-mobile-web-app-status-bar-style]', 'content')).toBe('black-translucent')
  expect(await head('meta[name=viewport]', 'content')).toContain('viewport-fit=cover')
  const splash = await page.locator('link[rel=apple-touch-startup-image]').evaluateAll((links: HTMLLinkElement[]) => links.map((l) => ({ url: l.getAttribute('href')!, media: l.media })))
  expect(splash.length).toBeGreaterThan(30)
  for (const { url, media } of splash) {
    const png = await (await request.get(url)).body()
    const [w, h, ratio] = media.match(/\d+/g)!.map(Number) as [number, number, number]
    const landscape = media.includes('landscape')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], url).toEqual((landscape ? [h, w] : [w, h]).map((n) => n * ratio))
  }
})

test('shows a push that arrives while the app is closed', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'needs the Chrome DevTools Protocol')
  await context.grantPermissions(['notifications'])
  const cdp = await context.newCDPSession(page)
  const registered = new Promise<string>((resolve) => cdp.on('ServiceWorker.workerRegistrationUpdated', ({ registrations }) => { if (registrations[0]) resolve(registrations[0].registrationId) }))
  await cdp.send('ServiceWorker.enable')
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await cdp.send('ServiceWorker.deliverPushMessage', {
    origin: 'http://127.0.0.1:4173', registrationId: await registered,
    data: JSON.stringify({ title: '28 push-ups to go', body: 'Finish it off.', tag: 'reminder-2027-02-09-main', url: '/' }),
  })
  const shown = () => page.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map((n) => [n.title, n.body, n.tag]))
  await expect.poll(shown).toEqual([['28 push-ups to go', 'Finish it off.', 'reminder-2027-02-09-main']])
})
