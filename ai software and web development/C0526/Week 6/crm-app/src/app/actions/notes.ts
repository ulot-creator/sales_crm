'use server'

import { createClient } from '@/utils/supabase/server'
import { getUser } from '@/utils/supabase/user'
import { revalidatePath } from 'next/cache'

export async function addNote(formData: FormData) {
  const user = await getUser()
  if (!user) throw new Error('Not authenticated')

  const supabase = await createClient()
  
  const lead_id = formData.get('lead_id') as string
  const content = formData.get('content') as string
  
  const { error } = await supabase.from('notes').insert({
    lead_id,
    user_id: user.id,
    content
  })
  
  if (error) return { error: error.message }
  
  revalidatePath(`/leads/${lead_id}`)
  return { success: true }
}
