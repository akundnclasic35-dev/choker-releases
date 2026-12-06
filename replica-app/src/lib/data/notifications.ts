import { createClient } from '@/lib/supabase/server'

/** Get notifications for current user, newest first */
export async function getNotifications(limit = 50) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: [], error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit)

  return { data: data ?? [], error }
}

/** Get unread notification count for current user */
export async function getUnreadNotificationCount() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: 0, error: new Error('Not authenticated') }

  const { count, error } = await supabase
    .from('notifications')
    .select('*', { head: true, count: 'exact' })
    .eq('user_id', user.id)
    .eq('is_read', false)

  return { data: count ?? 0, error }
}

/** Mark a notification as read */
export async function markNotificationRead(notificationId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: new Error('Not authenticated') }

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('user_id', user.id)

  return { error }
}

/** Mark all notifications as read */
export async function markAllNotificationsRead() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: new Error('Not authenticated') }

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', user.id)
    .eq('is_read', false)

  return { error }
}
