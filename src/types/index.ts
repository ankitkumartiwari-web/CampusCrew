export interface Profile {
  id: string
  full_name: string
  email: string
  role: 'student' | 'teacher'
  department?: string
  year?: string
  college?: string
  avatar_url?: string
  skills?: string[]
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  title: string
  description?: string
  category?: 'Technical' | 'Cultural' | 'Sports' | 'Academic' | 'Social'
  event_date: string
  start_time?: string
  end_time?: string
  venue?: string
  organizer_id?: string
  application_deadline?: string
  cover_image?: string
  status: 'draft' | 'published' | 'cancelled'
  created_at: string
  updated_at: string
  organizer?: Profile
  event_roles?: EventRole[]
}

export interface EventRole {
  id: string
  event_id: string
  name: string
  description?: string
  required_count: number
  filled_count: number
  created_at: string
}

export interface Application {
  id: string
  student_id: string
  event_id: string
  event_role_id: string
  motivation?: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
  student?: Profile
  event?: Event
  event_role?: EventRole
}

export interface Volunteer {
  id: string
  student_id: string
  event_id: string
  event_role_id: string
  status: string
  hours: number
  created_at: string
  updated_at: string
  student?: Profile
  event?: Event
  event_role?: EventRole
}

export interface Task {
  id: string
  volunteer_id: string
  event_id: string
  assigned_by?: string
  task_name: string
  task_date?: string
  start_time?: string
  end_time?: string
  venue?: string
  instructions?: string
  status: 'upcoming' | 'in_progress' | 'completed'
  created_at: string
  updated_at: string
  volunteer?: Volunteer
  event?: Event
  assigner?: Profile
}

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}
