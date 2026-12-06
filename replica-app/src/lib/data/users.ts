import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database'

/** Get a user by ID (public profile fields only) */
export async function getUserById(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('users')
    .select('id, nickname, avatar_url, gender, date_of_birth, bio, followers_count, following_count, rooms_hosted_count, gifts_received_count, coins_balance, is_private, is_online, last_active_at, created_at')
    .eq('id', id)
    .single()

  if (error) return { data: null, error }
  return { data, error: null }
}

/** Get current user's own profile (all fields) */
export async function getMyProfile() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  return { data, error }
}

/** Update current user's profile */
export async function updateMyProfile(updates: {
  nickname?: string
  bio?: string
  gender?: 'male' | 'female' | 'other'
  date_of_birth?: string
  avatar_url?: string
  is_private?: boolean
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('users')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', user.id)
    .select()
    .single()

  return { data, error }
}

/** Get current user's coin balance */
export async function getCoinBalance() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('users')
    .select('coins_balance')
    .eq('id', user.id)
    .single()

  return { data, error }
}

/** Check if current user follows another user */
export async function isFollowing(followingId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: false, error: null }

  const { data } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', user.id)
    .eq('following_id', followingId)
    .maybeSingle()

  return { data: !!data, error: null }
}

/** Follow a user */
export async function followUser(followingId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('follows')
    .insert({ follower_id: user.id, following_id: followingId })
    .select()
    .single()

  return { data, error }
}

/** Unfollow a user */
export async function unfollowUser(followingId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', user.id)
    .eq('following_id', followingId)

  return { error }
}
