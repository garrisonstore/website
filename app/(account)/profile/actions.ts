'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?returnTo=/profile')
  }

  const fullName = String(formData.get('full_name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()

  if (!fullName || !phone) {
    redirect('/profile?error=missing')
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      phone,
    })
    .eq('id', user.id)

  if (error) {
    console.error('Profile update error:', error)
    redirect('/profile?error=save')
  }

  revalidatePath('/dashboard')
  revalidatePath('/profile')
  redirect('/profile?updated=1')
}
