export type LeadStatus = 'New' | 'Assigned' | 'Contacted' | 'Interested' | 'Not Interested' | 'Payment Pending' | 'Paid' | 'Converted'

export type UserRole = 'admin' | 'sales'

export interface User {
  id: string
  full_name: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Lead {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  assigned_to: string | null
  status: LeadStatus
  created_by: string | null
  created_at: string
  updated_at: string
  assigned_user?: User | null
}

export interface Note {
  id: string
  lead_id: string
  user_id: string
  content: string
  created_at: string
  author?: User
}
