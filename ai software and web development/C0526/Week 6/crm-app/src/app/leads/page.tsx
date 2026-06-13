import { getLeads } from '@/app/actions/leads'
import { getUser } from '@/utils/supabase/user'
import LeadsClient from '@/components/leads/LeadsClient'
import { createClient } from '@/utils/supabase/server'

export default async function LeadsPage(props: {
  searchParams?: Promise<{
    query?: string
    status?: string
    assignee?: string
  }>
}) {
  const searchParams = await props.searchParams
  const query = searchParams?.query || ''
  const status = searchParams?.status || 'all'
  const assignee = searchParams?.assignee || 'all'

  const user = await getUser()
  const isAdmin = user?.dbUser?.role === 'admin'

  const leads = await getLeads(query, status, assignee)
  
  let users: any[] = []
  if (isAdmin) {
    const supabase = await createClient()
    const { data } = await supabase.from('users').select('*').eq('role', 'sales')
    users = data || []
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <LeadsClient 
        initialLeads={leads} 
        isAdmin={isAdmin} 
        salesUsers={users}
        searchParams={{ query, status, assignee }}
      />
    </div>
  )
}
