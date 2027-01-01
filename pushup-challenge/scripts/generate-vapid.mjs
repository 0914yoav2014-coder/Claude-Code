// Prints a new VAPID key pair for push notifications. Nothing is written to disk.
import webpush from 'web-push'
const { publicKey, privateKey } = webpush.generateVAPIDKeys()
console.log(`
Public key. Put it in .env.local and in your hosting provider's settings:
VITE_VAPID_PUBLIC_KEY=${publicKey}

Private key. Keep it secret; it belongs only in Supabase:
npx supabase secrets set VAPID_PUBLIC_KEY=${publicKey} VAPID_PRIVATE_KEY=${privateKey} VAPID_SUBJECT=mailto:YOUR_EMAIL
`)
