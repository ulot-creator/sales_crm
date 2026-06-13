import { createClient } from '@/utils/supabase/server'
import { getUser } from '@/utils/supabase/user'
import { notFound } from 'next/navigation'
import LeadDetailClient from '@/components/leads/LeadDetailClient'
import { LeadStatus } from '@/types'

export default async function LeadPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params
  const user = await getUser()
  if (!user) return notFound()

  const supabase = await createClient()
  const isAdmin = user.dbUser?.role === 'admin'

  const { data: lead, error: leadError } = await supabase
    .from('leads')
    .select('*, assigned_user:users!leads_assigned_to_fkey(*)')
    .eq('id', params.id)
    .single()

  if (leadError || !lead) return notFound()

  // Authorization check for sales
  if (!isAdmin && lead.assigned_to !== user.id) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p>You do not have permission to view this lead.</p>
      </div>
    )
  }

  const { data: notes } = await supabase
    .from('notes')
    .select('*, author:users!notes_user_id_fkey(*)')
    .eq('lead_id', params.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <LeadDetailClient lead={lead} notes={notes || []} isAdmin={isAdmin} currentUserId={user.id} />
    </div>
  )
}
