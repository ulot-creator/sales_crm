'use server'

import { createClient } from '@/utils/supabase/server'
import { getUser } from '@/utils/supabase/user'
import { revalidatePath } from 'next/cache'
import { LeadStatus } from '@/types'

export async function getLeads(search?: string, statusFilter?: string, assigneeFilter?: string) {
  const user = await getUser()
  if (!user) throw new Error('Not authenticated')
  const isAdmin = user.dbUser?.role === 'admin'

  const supabase = await createClient()
  let query = supabase.from('leads').select('*, assigned_user:users!leads_assigned_to_fkey(*)')

  if (!isAdmin) {
    query = query.eq('assigned_to', user.id)
  }

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('status', statusFilter)
  }

  if (assigneeFilter && assigneeFilter !== 'all' && isAdmin) {
    if (assigneeFilter === 'unassigned') {
      query = query.is('assigned_to', null)
    } else {
      query = query.eq('assigned_to', assigneeFilter)
    }
  }

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`)
  }

  query = query.order('created_at', { ascending: false })

  const { data, error } = await query

  if (error) {
    console.error('Error fetching leads:', error)
    return []
  }

  return data
}

export async function createLead(formData: FormData) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') throw new Error('Not authorized')

  const supabase = await createClient()
  
  const leadData = {
    full_name: formData.get('full_name') as string,
    email: formData.get('email') as string || null,
    phone: formData.get('phone') as string || null,
    status: (formData.get('status') as LeadStatus) || 'New',
    assigned_to: formData.get('assigned_to') as string || null,
    created_by: user.id
  }

  // If assigned to someone and status is New, update to Assigned automatically
  if (leadData.assigned_to && leadData.status === 'New') {
    leadData.status = 'Assigned'
  }

  const { error } = await supabase.from('leads').insert(leadData)
  
  if (error) return { error: error.message }
  
  revalidatePath('/leads')
  return { success: true }
}

export async function deleteLead(id: string) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') throw new Error('Not authorized')

  const supabase = await createClient()
  const { error } = await supabase.from('leads').delete().eq('id', id)
  
  if (error) return { error: error.message }
  
  revalidatePath('/leads')
  return { success: true }
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  const user = await getUser()
  if (!user) throw new Error('Not authenticated')

  const supabase = await createClient()
  const { error } = await supabase.from('leads').update({ status }).eq('id', id)
  
  if (error) return { error: error.message }
  
  revalidatePath('/leads')
  revalidatePath(`/leads/${id}`)
  return { success: true }
}

export async function assignLead(id: string, assignedTo: string | null) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') throw new Error('Not authorized')

  const supabase = await createClient()
  const updateData: any = { assigned_to: assignedTo }
  
  // If assigning and status is New, update to Assigned
  if (assignedTo) {
    const { data: lead } = await supabase.from('leads').select('status').eq('id', id).single()
    if (lead?.status === 'New') updateData.status = 'Assigned'
  }

  const { error } = await supabase.from('leads').update(updateData).eq('id', id)
  
  if (error) return { error: error.message }
  
  revalidatePath('/leads')
  revalidatePath(`/leads/${id}`)
  return { success: true }
}

export async function importLeads(leads: any[]) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') throw new Error('Not authorized')

  const supabase = await createClient()
  
  const formattedLeads = leads.map(lead => ({
    full_name: lead.full_name || lead.name || '',
    email: lead.email || null,
    phone: lead.phone || null,
    status: 'New' as LeadStatus,
    created_by: user.id
  })).filter(l => l.full_name) // Require at least a name

  if (formattedLeads.length === 0) return { error: 'No valid leads found in CSV' }

  const { error } = await supabase.from('leads').insert(formattedLeads)
  
  if (error) return { error: error.message }
  
  revalidatePath('/leads')
  return { success: true, count: formattedLeads.length }
}
