import { createClient } from '@/lib/supabase/server'
import CheckoutClient from './CheckoutClient'

export default async function CheckoutPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let savedAddress = null

  // Only fetch saved addresses for logged-in customers
  if (user) {
    // Fetch default address
    const { data: defaultAddress } = await supabase
      .from('addresses')
      .select(
        'id, full_name, phone, province, city, area, building, colony, full_address, label, is_default, user_id, created_at'
      )
      .eq('user_id', user.id)
      .eq('is_default', true)
      .single()

    // If no default address, get the most recent one
    const { data: fallbackAddress } = !defaultAddress
      ? await supabase
          .from('addresses')
          .select(
            'id, full_name, phone, province, city, area, building, colony, full_address, label, is_default, user_id, created_at'
          )
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()
      : { data: null }

    savedAddress = defaultAddress || fallbackAddress
  }

  return <CheckoutClient defaultAddress={savedAddress} />
}