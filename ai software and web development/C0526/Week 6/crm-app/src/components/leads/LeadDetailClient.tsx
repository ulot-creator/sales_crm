'use client'

import { useState } from 'react'
import { Lead, Note, LeadStatus } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Phone, Mail, UserRound, Clock, MessageSquare, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { updateLeadStatus } from '@/app/actions/leads'
import { addNote } from '@/app/actions/notes'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'
import { useRouter } from 'next/navigation'

const STATUSES: LeadStatus[] = ['New', 'Assigned', 'Contacted', 'Interested', 'Not Interested', 'Payment Pending', 'Paid', 'Converted']

export default function LeadDetailClient({ lead, notes, isAdmin, currentUserId }: { lead: Lead, notes: Note[], isAdmin: boolean, currentUserId: string }) {
  const router = useRouter()
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isAddingNote, setIsAddingNote] = useState(false)

  const handleStatusChange = async (status: LeadStatus) => {
    setIsUpdatingStatus(true)
    const res = await updateLeadStatus(lead.id, status)
    setIsUpdatingStatus(false)
    if (res.error) {
      toast.error('Failed to update status')
    } else {
      toast.success(`Status updated to ${status}`)
    }
  }

  const handleAddNote = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsAddingNote(true)
    const formData = new FormData(e.currentTarget)
    formData.append('lead_id', lead.id)
    const res = await addNote(formData)
    setIsAddingNote(false)
    if (res.error) {
      toast.error('Failed to add note')
    } else {
      toast.success('Note added')
      ;(e.target as HTMLFormElement).reset()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.push('/leads')}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Lead Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl">{lead.full_name}</CardTitle>
                <CardDescription>Added {new Date(lead.created_at).toLocaleDateString()}</CardDescription>
              </div>
              <Badge variant="outline" className="text-sm py-1 px-3">
                {lead.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                  <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-full">
                    <Mail className="w-4 h-4 text-gray-500" />
                  </div>
                  <span>{lead.email || 'No email provided'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                  <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-full">
                    <Phone className="w-4 h-4 text-gray-500" />
                  </div>
                  <span>{lead.phone || 'No phone provided'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                  <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-full">
                    <UserRound className="w-4 h-4 text-gray-500" />
                  </div>
                  <span>Assigned to: {lead.assigned_user?.full_name || 'Unassigned'}</span>
                </div>
              </div>
              
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800">
                <h3 className="text-sm font-medium mb-3">Update Status</h3>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map(s => (
                    <Button 
                      key={s} 
                      variant={lead.status === s ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusChange(s)}
                      disabled={isUpdatingStatus || lead.status === s}
                      className={lead.status === s ? 'pointer-events-none' : ''}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-gray-500" /> Notes & Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddNote} className="mb-6 space-y-3">
                <Textarea 
                  name="content" 
                  placeholder="Add a note about this lead..." 
                  required
                  className="min-h-[100px] resize-none"
                />
                <Button type="submit" disabled={isAddingNote}>
                  {isAddingNote ? 'Adding...' : 'Add Note'}
                </Button>
              </form>

              <div className="space-y-4">
                {notes.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No notes yet.</p>
                ) : (
                  notes.map(note => (
                    <div key={note.id} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 text-sm border border-gray-100 dark:border-gray-800">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {note.author?.full_name}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatDistanceToNow(new Date(note.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{note.content}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-800/50">
            <CardHeader>
              <CardTitle className="text-lg text-indigo-900 dark:text-indigo-300">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = `mailto:${lead.email}`}>
                <Mail className="w-4 h-4 mr-2" /> Send Email
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = `tel:${lead.phone}`}>
                <Phone className="w-4 h-4 mr-2" /> Call Lead
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
