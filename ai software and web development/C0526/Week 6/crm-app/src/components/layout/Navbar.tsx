import Link from 'next/link'
import { logout } from '@/app/actions/auth'
import { getUser } from '@/utils/supabase/user'
import { LogOut, LayoutDashboard, Users, UserRound, FileText } from 'lucide-react'

export async function Navbar() {
  const user = await getUser()
  if (!user) return null

  const isAdmin = user.dbUser?.role === 'admin'

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">CRM Pro</span>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link href="/dashboard" className="border-transparent text-gray-500 dark:text-gray-300 hover:border-gray-300 hover:text-gray-700 dark:hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Dashboard
              </Link>
              <Link href="/leads" className="border-transparent text-gray-500 dark:text-gray-300 hover:border-gray-300 hover:text-gray-700 dark:hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                <FileText className="w-4 h-4 mr-2" />
                Leads
              </Link>
              {isAdmin && (
                <Link href="/users" className="border-transparent text-gray-500 dark:text-gray-300 hover:border-gray-300 hover:text-gray-700 dark:hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  <Users className="w-4 h-4 mr-2" />
                  Personnel
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                <UserRound className="w-4 h-4 mr-1" />
                {user.dbUser?.full_name} ({user.dbUser?.role})
              </span>
              <form action={logout}>
                <button type="submit" className="text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 p-2 rounded-md transition-colors" title="Log out">
                  <LogOut className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
