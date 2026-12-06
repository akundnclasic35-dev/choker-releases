import { createClient } from '@/lib/supabase/server'

/** Get live public rooms (for home/discover) */
export async function getLiveRooms() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('rooms')
    .select(`
      *,
      host:users(id, nickname, avatar_url, is_online)
    `)
    .eq('status', 'live')
    .eq('privacy', 'public')
    .order('created_at', { ascending: false })

  return { data: data ?? [], error }
}

/** Get a room by ID with host info */
export async function getRoomById(roomId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('rooms')
    .select(`
      *,
      host:users(id, nickname, avatar_url, is_online)
    `)
    .eq('id', roomId)
    .single()

  return { data, error }
}

/** Get rooms created by the current user (host) */
export async function getRoomsByHost(hostId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('host_id', hostId)
    .order('created_at', { ascending: false })

  return { data: data ?? [], error }
}

/** Create a new room */
export async function createRoom(input: {
  title: string
  tags: string[]
  privacy: 'public' | 'friends' | 'private'
  max_listeners: number
  cover_url?: string
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('rooms')
    .insert({
      host_id: user.id,
      title: input.title,
      tags: input.tags,
      privacy: input.privacy,
      max_listeners: input.max_listeners,
      cover_url: input.cover_url,
      status: 'scheduled',
    })
    .select()
    .single()

  return { data, error }
}

/** Join a room: create participant, increment listener counter */
export async function joinRoom(roomId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase.rpc('join_room', { room_id: roomId })
  return { data, error }
}

/** Leave a room */
export async function leaveRoom(roomId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: new Error('Not authenticated') }

  const { error } = await supabase.rpc('leave_room', { room_id: roomId })
  return { error }
}
