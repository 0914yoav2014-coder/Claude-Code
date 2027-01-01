import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useToast } from './toast'
import { useUser } from './auth'
import { assertOnline, errorMessage, supabase, type FriendDay, type LeaderboardRow, type Profile, type Reminders, type Settings } from '@/lib/supabase'

/** Cached on the device so every screen opens offline with the last known data. */
export const queryClient = new QueryClient({
  defaultOptions: {
    // gcTime is infinite because anything over 24.8 days overflows setTimeout and would expire at once.
    queries: { staleTime: 30_000, gcTime: Infinity, networkMode: 'offlineFirst', retry: (n) => navigator.onLine && n < 2 },
    // Fail right away when offline, so a setting never looks saved when it isn't.
    mutations: { networkMode: 'always', retry: false },
  },
})
const CACHE_KEY = 'puc:cache'
export const persister = createSyncStoragePersister({ storage: window.localStorage, key: CACHE_KEY, throttleTime: 200 })

export const useProfile = () => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'profile'],
    queryFn: async () => (await supabase.from('profiles').select('*').eq('id', id).single().throwOnError()).data,
  })
}

export const useSettings = () => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'settings'],
    queryFn: async () => (await supabase.from('user_settings').select('*').eq('user_id', id).single().throwOnError()).data,
  })
}

export const useReminders = () => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'reminders'],
    queryFn: async () => (await supabase.from('notification_preferences').select('*').eq('user_id', id).single().throwOnError()).data,
  })
}

/** Shows the change immediately and puts the old value back if saving fails. */
function useOptimisticUpdate<T extends object>(part: string, save: (id: string, patch: Partial<T>) => PromiseLike<unknown>) {
  const { id } = useUser()
  const client = useQueryClient()
  const toast = useToast()
  const key = [id, part]
  return useMutation({
    mutationFn: async (patch: Partial<T>) => { assertOnline(); await save(id, patch) },
    onMutate: async (patch) => {
      await client.cancelQueries({ queryKey: key })
      const before = client.getQueryData<T>(key)
      if (before) client.setQueryData<T>(key, { ...before, ...patch })
      return { before }
    },
    onError: (error, _patch, context) => {
      client.setQueryData(key, context?.before)
      toast(errorMessage(error), { kind: 'error' })
    },
  })
}

export const useUpdateProfile = () =>
  useOptimisticUpdate<Profile>('profile', (id, patch) => supabase.from('profiles').update(patch).eq('id', id).throwOnError())
export const useUpdateSettings = () =>
  useOptimisticUpdate<Settings>('settings', (id, patch) => supabase.from('user_settings').update(patch).eq('user_id', id).throwOnError())
export const useUpdateReminders = () =>
  useOptimisticUpdate<Reminders>('reminders', (id, patch) => supabase.from('notification_preferences').update(patch).eq('user_id', id).throwOnError())

export const useAchievementList = () => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'achievements'],
    staleTime: 86_400_000,
    queryFn: async () => (await supabase.from('achievements').select('*').order('sort_order').throwOnError()).data,
  })
}

/** Unlock dates as stored by the database. */
export const useUnlocked = () => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'unlocked'],
    queryFn: async () => {
      const { data } = await supabase.from('user_achievements').select('achievement_id, unlocked_on').throwOnError()
      return Object.fromEntries(data.map((a) => [a.achievement_id, a.unlocked_on])) as Record<string, string>
    },
  })
}

export const useLeaderboard = () => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'leaderboard'],
    refetchInterval: 60_000,
    queryFn: async () => (await supabase.rpc('get_leaderboard').throwOnError()).data as LeaderboardRow[],
  })
}

export const useFriendDays = (friendId: string, enabled: boolean) => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'friend', friendId],
    enabled,
    queryFn: async () => (await supabase.rpc('get_friend_progress', { p_friend: friendId }).throwOnError()).data as FriendDay[],
  })
}

export const useInviteCode = () => {
  const { id } = useUser()
  return useQuery({
    queryKey: [id, 'invite'],
    staleTime: Infinity,
    queryFn: async () => (await supabase.rpc('get_invite_code').throwOnError()).data,
  })
}
