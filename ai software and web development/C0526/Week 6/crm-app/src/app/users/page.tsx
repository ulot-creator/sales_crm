import { getUsers } from '@/app/actions/users'
import { getUser } from '@/utils/supabase/user'
import { notFound } from 'next/navigation'
import UsersClient from '@/components/users/UsersClient'

export default async function UsersPage() {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'admin') {
    return notFound()
  }

  const usersList = await getUsers()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <UsersClient initialUsers={usersList} />
    </div>
  )
}
