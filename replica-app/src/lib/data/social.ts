import { createClient } from '@/lib/supabase/server'

/** Get current user's followers */
export async function getFollowers(limit = 50) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: [], error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('follows')
    .select(`
      *,
      follower:users(id, nickname, avatar_url, is_online)
    `)
    .eq('following_id', user.id)
    .eq('status', 'accepted')
    .order('created_at', { ascending: false })
    .limit(limit)

  return { data: data ?? [], error }
}

/** Get users current user is following */
export async function getFollowing(limit = 50) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: [], error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('follows')
    .select(`
      *,
      following:users(id, nickname, avatar_url, is_online)
    `)
    .eq('follower_id', user.id)
    .eq('status', 'accepted')
    .order('created_at', { ascending: false })
    .limit(limit)

  return { data: data ?? [], error }
}

/** Get current user's block list */
export async function getBlocks() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: [], error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('blocks')
    .select(`
      *,
      blocked:users(id, nickname, avatar_url)
    `)
    .eq('blocker_id', user.id)
    .order('created_at', { ascending: false })

  return { data: data ?? [], error }
}

/** Block a user */
export async function blockUser(blockedId: string, reason?: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('blocks')
    .insert({ blocker_id: user.id, blocked_id: blockedId, reason })
    .select()
    .single()

  return { data, error }
}

/** Unblock a user */
export async function unblockUser(blockedId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: new Error('Not authenticated') }

  const { error } = await supabase
    .from('blocks')
    .delete()
    .eq('blocker_id', user.id)
    .eq('blocked_id', blockedId)

  return { error }
}

/** Submit a report */
export async function submitReport(input: {
  reportedId: string
  roomId?: string | null
  reason: 'spam' | 'harassment' | 'inappropriate' | 'other'
  description?: string
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('reports')
    .insert({
      reporter_id: user.id,
      reported_id: input.reportedId,
      room_id: input.roomId ?? null,
      reason: input.reason,
      description: input.description ?? null,
    })
    .select()
    .single()

  return { data, error }
}
