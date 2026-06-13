'use server'

import { createClient } from '@/utils/supabase/server'
import { getUser } from '@/utils/supabase/user'
import { revalidatePath } from 'next/cache'

export async function getUsers() {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') throw new Error('Not authorized')

  const supabase = await createClient()
  const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching users:', error)
    return []
  }
  return data
}

export async function createUser(formData: FormData) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') throw new Error('Not authorized')

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const full_name = formData.get('full_name') as string
  const role = formData.get('role') as 'admin' | 'sales'

  const supabase = await createClient()
  
  // Call the custom RPC we created to handle user creation securely
  const { data, error } = await supabase.rpc('admin_create_user', {
    p_email: email,
    p_password: password,
    p_full_name: full_name,
    p_role: role
  })

  if (error) {
    console.error('Create user error:', error)
    return { error: error.message }
  }

  revalidatePath('/users')
  return { success: true }
}

export async function toggleUserActive(userId: string, isActive: boolean) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') throw new Error('Not authorized')

  const supabase = await createClient()
  const { error } = await supabase.from('users').update({ is_active: isActive }).eq('id', userId)

  if (error) return { error: error.message }

  revalidatePath('/users')
  return { success: true }
}
