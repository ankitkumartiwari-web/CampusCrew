import { supabase } from '../lib/supabase'
import { Application } from '../types'

export async function createApplication(params: {
  student_id: string
  event_id: string
  event_role_id: string
  motivation?: string
}) {
  const { data, error } = await supabase.from('applications').insert(params).select().single()
  if (error) throw error
  return data as Application
}

export async function getMyApplications(studentId: string) {
  const { data, error } = await supabase
    .from('applications')
    .select('*, event:events(*), event_role:event_roles(*)')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Application[]
}

export async function getAllApplications() {
  const { data, error } = await supabase
    .from('applications')
    .select('*, student:profiles(*), event:events(*), event_role:event_roles(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Application[]
}

export async function getApplicationsByEvent(eventId: string) {
  const { data, error } = await supabase
    .from('applications')
    .select('*, student:profiles(*), event_role:event_roles(*)')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Application[]
}

export async function approveApplication(applicationId: string) {
  const { data: app, error: fetchError } = await supabase
    .from('applications')
    .select('*')
    .eq('id', applicationId)
    .single()
  if (fetchError) throw fetchError

  const { error: updateError } = await supabase
    .from('applications')
    .update({ status: 'approved', updated_at: new Date().toISOString() })
    .eq('id', applicationId)
  if (updateError) throw updateError

  const { error: volError } = await supabase.from('volunteers').insert({
    student_id: app.student_id,
    event_id: app.event_id,
    event_role_id: app.event_role_id,
  })
  if (volError && !volError.message.includes('duplicate')) throw volError

  await supabase.rpc('increment_filled_count', { role_id: app.event_role_id }).then(() => {})
  await supabase
    .from('event_roles')
    .update({ filled_count: supabase.rpc('get_filled_count', { role_id: app.event_role_id }) })
    .eq('id', app.event_role_id)
    .then(() => {})

  return app
}

export async function rejectApplication(applicationId: string) {
  const { error } = await supabase
    .from('applications')
    .update({ status: 'rejected', updated_at: new Date().toISOString() })
    .eq('id', applicationId)
  if (error) throw error
}
