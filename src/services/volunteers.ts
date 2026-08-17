import { supabase } from '../lib/supabase'
import { Volunteer } from '../types'

export async function getAllVolunteers() {
  const { data, error } = await supabase
    .from('volunteers')
    .select('*, student:profiles(*), event:events(*), event_role:event_roles(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Volunteer[]
}

export async function getMyVolunteerRecords(studentId: string) {
  const { data, error } = await supabase
    .from('volunteers')
    .select('*, event:events(*), event_role:event_roles(*)')
    .eq('student_id', studentId)
  if (error) throw error
  return data as Volunteer[]
}

export async function updateVolunteerHours(volunteerId: string, hours: number) {
  const { error } = await supabase
    .from('volunteers')
    .update({ hours, updated_at: new Date().toISOString() })
    .eq('id', volunteerId)
  if (error) throw error
}
