import { useState, useEffect } from 'react'
import { Task, Volunteer, Event } from '../../types'
import { getAllTasks, createTask, deleteTask } from '../../services/tasks'
import { getAllVolunteers } from '../../services/volunteers'
import { getAllEvents } from '../../services/events'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

const inputStyle = {
  background: 'transparent',
  border: '1px solid #30302E',
  color: '#F1EEE7',
  outline: 'none',
  width: '100%',
  padding: '8px 10px',
  fontSize: '13px',
}

const statusColor: Record<string, string> = {
  upcoming: '#A7A39C',
  in_progress: '#F05A28',
  completed: '#22c55e',
}

interface Props {
  profile: { id: string }
}

export default function TasksManagement({ profile }: Props) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [volunteers, setVolunteers] = useState<Volunteer[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    volunteer_id: '',
    event_id: '',
    task_name: '',
    task_date: '',
    start_time: '',
    end_time: '',
    venue: '',
    instructions: '',
  })

  async function load() {
    const [t, v, e] = await Promise.all([getAllTasks(), getAllVolunteers(), getAllEvents()])
    setTasks(t)
    setVolunteers(v)
    setEvents(e)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const channel = supabase
      .channel('teacher-tasks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => { load() })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await createTask({ ...form, assigned_by: profile.id })
    setForm({ volunteer_id: '', event_id: '', task_name: '', task_date: '', start_time: '', end_time: '', venue: '', instructions: '' })
    setShowForm(false)
    await load()
    setSaving(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    await deleteTask(deleteId)
    setDeleteId(null)
    await load()
  }

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  return (
    <div className="p-8">
      {deleteId && (
        <ConfirmDialog
          title="Delete task"
          message="This task will be permanently removed."
          confirmLabel="Delete"
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Tasks
          </h1>
          <p className="text-sm" style={{ color: '#A7A39C' }}>{tasks.length} total tasks</p>
        </div>
        <button
          onClick={() => setShowForm(s => !s)}
          className="px-5 py-2.5 text-sm border transition-opacity hover:opacity-80"
          style={{ borderColor: '#F05A28', color: '#F05A28' }}
        >
          {showForm ? 'Cancel' : 'Assign task'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 border" style={{ borderColor: '#30302E', background: '#171717' }}>
          <h2 className="text-lg mb-4" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Assign new task
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Volunteer</label>
              <select name="volunteer_id" value={form.volunteer_id} onChange={handleChange} required style={inputStyle}>
                <option value="" style={{ background: '#1D1D1B' }}>Select volunteer</option>
                {volunteers.map(v => (
                  <option key={v.id} value={v.id} style={{ background: '#1D1D1B' }}>
                    {v.student?.full_name} — {v.event?.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Event</label>
              <select name="event_id" value={form.event_id} onChange={handleChange} required style={inputStyle}>
                <option value="" style={{ background: '#1D1D1B' }}>Select event</option>
                {events.map(e => (
                  <option key={e.id} value={e.id} style={{ background: '#1D1D1B' }}>{e.title}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Task name</label>
              <input name="task_name" value={form.task_name} onChange={handleChange} required style={inputStyle} placeholder="Setup stage lighting" />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Date</label>
              <input type="date" name="task_date" value={form.task_date} onChange={handleChange} style={inputStyle} />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Venue</label>
              <input name="venue" value={form.venue} onChange={handleChange} style={inputStyle} placeholder="Main Stage" />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Start time</label>
              <input type="time" name="start_time" value={form.start_time} onChange={handleChange} style={inputStyle} />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>End time</label>
              <input type="time" name="end_time" value={form.end_time} onChange={handleChange} style={inputStyle} />
            </div>
            <div className="col-span-2">
              <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Instructions</label>
              <textarea
                name="instructions"
                value={form.instructions}
                onChange={handleChange}
                rows={3}
                style={{ ...inputStyle, resize: 'vertical' }}
                placeholder="Detailed task instructions..."
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-4 px-6 py-2.5 text-sm border transition-opacity hover:opacity-80 disabled:opacity-50"
            style={{ borderColor: '#F05A28', color: '#F05A28' }}
          >
            {saving ? 'Assigning...' : 'Assign task'}
          </button>
        </form>
      )}

      <div className="border-t" style={{ borderColor: '#30302E' }}>
        <div className="grid grid-cols-12 py-3 text-xs" style={{ color: '#A7A39C', borderBottom: '1px solid #30302E' }}>
          <span className="col-span-3">Task</span>
          <span className="col-span-2">Volunteer</span>
          <span className="col-span-2">Event</span>
          <span className="col-span-2">Date</span>
          <span className="col-span-1">Status</span>
          <span className="col-span-2">Action</span>
        </div>
        {tasks.length === 0 && (
          <p className="py-8 text-sm" style={{ color: '#A7A39C' }}>No tasks assigned yet.</p>
        )}
        {tasks.map(task => (
          <div key={task.id} className="grid grid-cols-12 py-4 border-b items-start text-sm" style={{ borderColor: '#30302E' }}>
            <div className="col-span-3">
              <p className="font-medium" style={{ color: '#F1EEE7' }}>{task.task_name}</p>
              {task.venue && <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>{task.venue}</p>}
            </div>
            <span className="col-span-2" style={{ color: '#A7A39C' }}>{task.volunteer?.student?.full_name}</span>
            <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>{task.event?.title}</span>
            <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>
              {task.task_date ? new Date(task.task_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
            </span>
            <span className="col-span-1 text-xs" style={{ color: statusColor[task.status] }}>
              {task.status.replace('_', ' ')}
            </span>
            <div className="col-span-2">
              <button
                onClick={() => setDeleteId(task.id)}
                className="text-xs hover:opacity-70"
                style={{ color: '#ef4444' }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
