import { createClient } from '@/lib/supabase/server'

/** Get active gifts catalog, optionally filtered by category */
export async function getGifts(category?: string) {
  const supabase = createClient()
  let query = supabase
    .from('gifts')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('coin_price', { ascending: true })

  if (category) {
    query = query.eq('category', category)
  }

  const { data, error } = await query
  return { data: data ?? [], error }
}

/** Send a gift: deduct coins, create gift transaction, create notification */
export async function sendGift(input: {
  recipientId: string
  giftId: string
  roomId?: string
  coinsSpent: number
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase.rpc('send_gift', {
    sender_id: user.id,
    recipient_id: input.recipientId,
    gift_id: input.giftId,
    room_id: input.roomId ?? null,
    coins_spent: input.coinsSpent,
  })

  return { data, error }
}
