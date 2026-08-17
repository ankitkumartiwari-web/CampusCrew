import { supabase } from '../lib/supabase'
import { Event, EventRole } from '../types'

export async function getEvents(filters?: { category?: string; search?: string }) {
  let query = supabase
    .from('events')
    .select('*, organizer:profiles(*), event_roles(*)')
    .eq('status', 'published')
    .order('event_date', { ascending: true })

  if (filters?.category) query = query.eq('category', filters.category)
  if (filters?.search) query = query.ilike('title', `%${filters.search}%`)

  const { data, error } = await query
  if (error) throw error
  return data as Event[]
}

export async function getAllEvents() {
  const { data, error } = await supabase
    .from('events')
    .select('*, organizer:profiles(*), event_roles(*)')
    .order('event_date', { ascending: false })
  if (error) throw error
  return data as Event[]
}

export async function getEvent(id: string) {
  const { data, error } = await supabase
    .from('events')
    .select('*, organizer:profiles(*), event_roles(*)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Event
}

export async function createEvent(event: Partial<Event>, roles: Partial<EventRole>[]) {
  const { data, error } = await supabase.from('events').insert(event).select().single()
  if (error) throw error
  if (roles.length > 0) {
    const rolesWithEvent = roles.map(r => ({ ...r, event_id: data.id }))
    const { error: roleError } = await supabase.from('event_roles').insert(rolesWithEvent)
    if (roleError) throw roleError
  }
  return data as Event
}

export async function updateEvent(id: string, event: Partial<Event>) {
  const { data, error } = await supabase.from('events').update(event).eq('id', id).select().single()
  if (error) throw error
  return data as Event
}

export async function deleteEvent(id: string) {
  const { error } = await supabase.from('events').delete().eq('id', id)
  if (error) throw error
}

export async function upsertEventRoles(eventId: string, roles: Partial<EventRole>[]) {
  await supabase.from('event_roles').delete().eq('event_id', eventId)
  if (roles.length > 0) {
    const rolesWithEvent = roles.map(r => ({ ...r, event_id: eventId }))
    const { error } = await supabase.from('event_roles').insert(rolesWithEvent)
    if (error) throw error
  }
}
