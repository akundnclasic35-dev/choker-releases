import { createClient } from '@/lib/supabase/server'

/** Get active coin packages */
export async function getCoinPackages() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('coin_packages')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  return { data: data ?? [], error }
}

/** Get current user's coin transaction history */
export async function getCoinTransactions(limit = 50) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: [], error: new Error('Not authenticated') }

  const { data, error } = await supabase
    .from('coin_transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit)

  return { data: data ?? [], error }
}

/** Create a Stripe checkout session for a coin package purchase */
export async function createCheckoutSession(packageId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: null, error: new Error('Not authenticated') }

  const { data, error } = await supabase.functions.invoke('create-checkout-session', {
    body: { packageId, userId: user.id },
  })

  return { data, error }
}
