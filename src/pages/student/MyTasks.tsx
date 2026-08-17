import { useState, useEffect } from 'react'
import { Profile, Task } from '../../types'
import { getMyTasks, updateTaskStatus } from '../../services/tasks'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

interface Props {
  profile: Profile
}

const statusColor: Record<string, string> = {
  upcoming: '#A7A39C',
  in_progress: '#F05A28',
  completed: '#22c55e',
}

const nextStatus: Record<string, Task['status']> = {
  upcoming: 'in_progress',
  in_progress: 'completed',
  completed: 'completed',
}

export default function MyTasks({ profile }: Props) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  async function load() {
    const data = await getMyTasks(profile.id)
    setTasks(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const channel = supabase
      .channel('my-tasks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        load()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [profile.id])

  async function handleStatusUpdate(task: Task) {
    if (task.status === 'completed') return
    setUpdating(task.id)
    await updateTaskStatus(task.id, nextStatus[task.status])
    await load()
    setUpdating(null)
  }

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          My Tasks
        </h1>
        <p className="text-sm" style={{ color: '#A7A39C' }}>Tasks assigned to you across all events.</p>
      </div>

      {tasks.length === 0 ? (
        <p className="text-sm" style={{ color: '#A7A39C' }}>No tasks assigned yet.</p>
      ) : (
        <div className="border-t" style={{ borderColor: '#30302E' }}>
          <div className="grid grid-cols-12 py-3 text-xs" style={{ color: '#A7A39C', borderBottom: '1px solid #30302E' }}>
            <span className="col-span-3">Task</span>
            <span className="col-span-2">Event</span>
            <span className="col-span-2">Date</span>
            <span className="col-span-2">Venue</span>
            <span className="col-span-1">Status</span>
            <span className="col-span-2">Action</span>
          </div>
          {tasks.map(task => (
            <div
              key={task.id}
              className="grid grid-cols-12 py-4 border-b items-center text-sm"
              style={{ borderColor: '#30302E' }}
            >
              <div className="col-span-3">
                <p className="font-medium" style={{ color: '#F1EEE7' }}>{task.task_name}</p>
                {task.instructions && (
                  <p className="text-xs mt-0.5 line-clamp-1" style={{ color: '#A7A39C' }}>{task.instructions}</p>
                )}
              </div>
              <span className="col-span-2" style={{ color: '#A7A39C' }}>{task.event?.title}</span>
              <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>
                {task.task_date ? new Date(task.task_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
                {task.start_time && ` ${task.start_time}`}
              </span>
              <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>{task.venue || '—'}</span>
              <span className="col-span-1 text-xs" style={{ color: statusColor[task.status] }}>
                {task.status.replace('_', ' ')}
              </span>
              <div className="col-span-2">
                {task.status !== 'completed' && (
                  <button
                    onClick={() => handleStatusUpdate(task)}
                    disabled={updating === task.id}
                    className="text-xs px-3 py-1 border transition-opacity hover:opacity-70 disabled:opacity-50"
                    style={{ borderColor: '#F05A28', color: '#F05A28' }}
                  >
                    {task.status === 'upcoming' ? 'Start' : 'Complete'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
