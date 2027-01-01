import { local } from './local'

/** Reads the newest message to an address from the local mail catcher. */
export async function latestMail(to: string): Promise<{ subject: string; link: string; code: string }> {
  for (let i = 0; i < 40; i++) {
    const found = await (await fetch(`${local.MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`)).json() as { messages: { ID: string }[] }
    if (found.messages.length) {
      const mail = await (await fetch(`${local.MAILPIT_URL}/api/v1/message/${found.messages[0]!.ID}`)).json() as { Subject: string; HTML: string }
      return {
        subject: mail.Subject,
        link: mail.HTML.match(/href="([^"]+)"/)![1]!.replaceAll('&amp;', '&'),
        code: mail.HTML.match(/>(\d{6})</)![1]!,
      }
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`No mail for ${to}`)
}
export const clearMail = (to: string) => fetch(`${local.MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`, { method: 'DELETE' })
