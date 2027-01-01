import { Logo } from '@/components/Logo'

/** Shown instead of the app until Supabase credentials are set. */
export default function Setup() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6 py-12">
      <Logo size={56} />
      <h1 className="display mt-6 text-6xl">Connect Supabase</h1>
      <p className="mt-3 text-muted">The app is ready, but it doesn't know where its database is yet.</p>
      <ol className="mt-8 list-decimal space-y-4 pl-6 marker:font-bold">
        <li>Create a project at supabase.com.</li>
        <li>Apply the database: <code className="rounded bg-surface px-1.5">npx supabase link</code>, then <code className="rounded bg-surface px-1.5">npx supabase db push</code>.</li>
        <li>Copy <code className="rounded bg-surface px-1.5">.env.example</code> to <code className="rounded bg-surface px-1.5">.env.local</code> and fill in the project URL and publishable key.</li>
        <li>Restart the dev server, or rebuild the site.</li>
      </ol>
      <p className="mt-8 text-muted">README.md walks through every step, including Google sign-in and push notifications.</p>
    </main>
  )
}
