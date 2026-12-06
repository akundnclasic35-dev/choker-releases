import { createClient } from '@/lib/supabase/server'

/** Get room chat messages, newest last, paginated */
export async function getMessagesByRoom(roomId: string, limit = 50) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .select(`
      *,
      sender:users(id, nickname, avatar_url)
    `)
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })
    .limit(limit)

  return { data: data ?? [], error }
}

/** Send a message to a room */
export async function sendRoomMessage(roomId: string, input: {
  type: 'text' | 'voice' | 'gift' | 'system'
  content: string
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('messages')
    .insert({
      room_id: roomId,
      sender_id: user.id,
      type: input.type,
      content: input.content,
    })
    .select(`
      *,
      sender:users(id, nickname, avatar_url)
    `)
    .single()

  return { data, error }
}

/** Get 1-on-1 direct messages between two users */
export async function getDirectMessages(userId1: string, userId2: string, limit = 50) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .select(`
      *,
      sender:users(id, nickname, avatar_url)
    `)
    .is('room_id', null)
    .or(`and(sender_id.eq.${userId1},recipient_id.eq.${userId2}),and(sender_id.eq.${userId2},recipient_id.eq.${userId1})`)
    .order('created_at', { ascending: true })
    .limit(limit)

  return { data: data ?? [], error }
}

/** Send a 1-on-1 message */
export async function sendDirectMessage(recipientId: string, input: {
  type: 'text' | 'voice' | 'system'
  content: string
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: user.id,
      recipient_id: recipientId,
      type: input.type,
      content: input.content,
    })
    .select(`
      *,
      sender:users(id, nickname, avatar_url)
    `)
    .single()

  return { data, error }
}

/** Mark messages as read (for DM conversations) */
export async function markMessagesRead(otherUserId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: new Error('Not authenticated') }

  const { error } = await supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .is('room_id', null)
    .eq('recipient_id', user.id)
    .eq('sender_id', otherUserId)
    .is('read_at', null)

  return { error }
}
