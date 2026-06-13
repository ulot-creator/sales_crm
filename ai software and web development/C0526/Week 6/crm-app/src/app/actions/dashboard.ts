'use server'

import { createClient } from '@/utils/supabase/server'
import { getUser } from '@/utils/supabase/user'

export async function getDashboardStats() {
  const user = await getUser()
  if (!user) throw new Error('Not authenticated')

  const supabase = await createClient()
  const isAdmin = user.dbUser?.role === 'admin'

  let totalLeads = 0
  let assignedLeads = 0
  let convertedLeads = 0
  let myLeads = 0

  if (isAdmin) {
    const { count: totalCount } = await supabase.from('leads').select('*', { count: 'exact', head: true })
    const { count: assignedCount } = await supabase.from('leads').select('*', { count: 'exact', head: true }).not('assigned_to', 'is', null)
    const { count: convertedCount } = await supabase.from('leads').select('*', { count: 'exact', head: true }).eq('status', 'Converted')
    
    totalLeads = totalCount || 0
    assignedLeads = assignedCount || 0
    convertedLeads = convertedCount || 0
  } else {
    const { count: myCount } = await supabase.from('leads').select('*', { count: 'exact', head: true }).eq('assigned_to', user.id)
    const { count: convertedCount } = await supabase.from('leads').select('*', { count: 'exact', head: true }).eq('assigned_to', user.id).eq('status', 'Converted')
    
    myLeads = myCount || 0
    convertedLeads = convertedCount || 0
  }

  return {
    isAdmin,
    stats: {
      totalLeads,
      assignedLeads,
      convertedLeads,
      myLeads,
      conversionRate: myLeads > 0 ? Math.round((convertedLeads / myLeads) * 100) : 0
    }
  }
}
