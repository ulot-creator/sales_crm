'use client'

import { useState } from 'react'
import { Lead, User } from '@/types'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Search, Plus, Upload, Filter, UserRound } from 'lucide-react'
import CSVImporter from './CSVImporter'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { createLead, assignLead } from '@/app/actions/leads'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'

const STATUS_COLORS: Record<string, string> = {
  'New': 'bg-blue-100 text-blue-800',
  'Assigned': 'bg-purple-100 text-purple-800',
  'Contacted': 'bg-yellow-100 text-yellow-800',
  'Interested': 'bg-green-100 text-green-800',
  'Not Interested': 'bg-gray-100 text-gray-800',
  'Payment Pending': 'bg-orange-100 text-orange-800',
  'Paid': 'bg-emerald-100 text-emerald-800',
  'Converted': 'bg-indigo-100 text-indigo-800',
}

export default function LeadsClient({ 
  initialLeads, 
  isAdmin, 
  salesUsers,
  searchParams 
}: { 
  initialLeads: Lead[]
  isAdmin: boolean
  salesUsers: User[]
  searchParams: { query: string, status: string, assignee: string }
}) {
  const router = useRouter()
  const pathname = usePathname()
  const sp = useSearchParams()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  const handleSearch = (term: string) => {
    const params = new URLSearchParams(sp)
    if (term) {
      params.set('query', term)
    } else {
      params.delete('query')
    }
    router.replace(`${pathname}?${params.toString()}`)
  }

  const handleFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(sp)
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.replace(`${pathname}?${params.toString()}`)
  }

  const handleCreateLead = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsCreating(true)
    const formData = new FormData(e.currentTarget)
    const res = await createLead(formData)
    setIsCreating(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Lead created successfully')
      setIsCreateOpen(false)
    }
  }

  const handleAssign = async (leadId: string, assigneeId: string | null) => {
    const res = await assignLead(leadId, assigneeId === 'unassigned' || assigneeId === null ? null : assigneeId)
    if (res.error) {
      toast.error('Failed to assign lead: ' + res.error)
    } else {
      toast.success('Lead reassigned')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leads Management</h1>
        
        {isAdmin && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsImportOpen(true)}><Upload className="w-4 h-4 mr-2" /> Import CSV</Button>
            <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Import Leads</DialogTitle>
                </DialogHeader>
                <CSVImporter onComplete={() => setIsImportOpen(false)} />
              </DialogContent>
            </Dialog>

            <Button onClick={() => setIsCreateOpen(true)}><Plus className="w-4 h-4 mr-2" /> New Lead</Button>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Lead</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateLead} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Input id="full_name" name="full_name" required placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="john@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" placeholder="+1 234 567 890" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="assigned_to">Assign To</Label>
                    <Select name="assigned_to">
                      <SelectTrigger>
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Unassigned</SelectItem>
                        {salesUsers.map(u => (
                          <SelectItem key={u.id} value={u.id}>{u.full_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" disabled={isCreating} className="w-full">
                    {isCreating ? 'Creating...' : 'Create Lead'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800">
        <div className="relative flex-grow">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Search leads..."
            className="pl-9"
            defaultValue={searchParams.query}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select defaultValue={searchParams.status} onValueChange={(val) => handleFilter('status', val)}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {Object.keys(STATUS_COLORS).map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {isAdmin && (
            <Select defaultValue={searchParams.assignee} onValueChange={(val) => handleFilter('assignee', val)}>
              <SelectTrigger className="w-[180px]">
                <UserRound className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by assignee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sales</SelectItem>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {salesUsers.map(u => (
                  <SelectItem key={u.id} value={u.id}>{u.full_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow border border-gray-200 dark:border-gray-800 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              {isAdmin && <TableHead>Assignee</TableHead>}
              <TableHead>Added On</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isAdmin ? 6 : 5} className="text-center py-8 text-gray-500">
                  No leads found.
                </TableCell>
              </TableRow>
            ) : (
              initialLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="font-medium">{lead.full_name}</TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{lead.email || '—'}</div>
                    <div className="text-xs text-gray-500">{lead.phone || '—'}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`${STATUS_COLORS[lead.status]} border-0`}>
                      {lead.status}
                    </Badge>
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      <Select 
                        defaultValue={lead.assigned_to || 'unassigned'} 
                        onValueChange={(val) => handleAssign(lead.id, val)}
                      >
                        <SelectTrigger className="h-8 text-xs w-[140px]">
                          <SelectValue placeholder="Unassigned" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {salesUsers.map(u => (
                            <SelectItem key={u.id} value={u.id}>{u.full_name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  )}
                  <TableCell className="text-sm text-gray-500">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => router.push(`/leads/${lead.id}`)}>
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
