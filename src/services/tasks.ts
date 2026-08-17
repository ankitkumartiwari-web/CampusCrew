import { supabase } from '../lib/supabase'
import { Task } from '../types'

export async function getMyTasks(studentId: string) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, event:events(*), volunteer:volunteers(*)')
    .order('task_date', { ascending: true })

  if (error) throw error

  const volunteers = await supabase
    .from('volunteers')
    .select('id')
    .eq('student_id', studentId)

  if (volunteers.error) throw volunteers.error
  const volunteerIds = volunteers.data.map((v: { id: string }) => v.id)

  return (data as Task[]).filter(t => volunteerIds.includes(t.volunteer_id))
}

export async function getAllTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, event:events(*), volunteer:volunteers(*, student:profiles(*)), assigner:profiles(*)')
    .order('task_date', { ascending: true })
  if (error) throw error
  return data as Task[]
}

export async function createTask(task: Partial<Task>) {
  const { data, error } = await supabase.from('tasks').insert(task).select().single()
  if (error) throw error
  return data as Task
}

export async function updateTaskStatus(taskId: string, status: Task['status']) {
  const { error } = await supabase
    .from('tasks')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', taskId)
  if (error) throw error
}

export async function deleteTask(taskId: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId)
  if (error) throw error
}
