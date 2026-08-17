import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Profile, Event, EventRole } from '../../types'
import { getEvent, createEvent, updateEvent, upsertEventRoles } from '../../services/events'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

interface Props {
  profile: Profile
}

const inputStyle = {
  background: 'transparent',
  border: '1px solid #30302E',
  color: '#F1EEE7',
  outline: 'none',
  width: '100%',
  padding: '10px 12px',
  fontSize: '14px',
}

const categories = ['Technical', 'Cultural', 'Sports', 'Academic', 'Social']
const statuses = ['draft', 'published', 'cancelled']

interface RoleForm {
  id?: string
  name: string
  description: string
  required_count: number
}

export default function CreateEditEvent({ profile }: Props) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = Boolean(id && id !== 'new')

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technical' as Event['category'],
    event_date: '',
    start_time: '',
    end_time: '',
    venue: '',
    application_deadline: '',
    status: 'published' as Event['status'],
  })
  const [roles, setRoles] = useState<RoleForm[]>([{ name: '', description: '', required_count: 1 }])

  useEffect(() => {
    if (!isEdit || !id) return
    getEvent(id).then(event => {
      setForm({
        title: event.title,
        description: event.description || '',
        category: event.category || 'Technical',
        event_date: event.event_date,
        start_time: event.start_time || '',
        end_time: event.end_time || '',
        venue: event.venue || '',
        application_deadline: event.application_deadline || '',
        status: event.status,
      })
      if (event.event_roles && event.event_roles.length > 0) {
        setRoles(event.event_roles.map(r => ({
          id: r.id,
          name: r.name,
          description: r.description || '',
          required_count: r.required_count,
        })))
      }
      setLoading(false)
    })
  }, [id, isEdit])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function handleRoleChange(index: number, field: keyof RoleForm, value: string | number) {
    setRoles(prev => prev.map((r, i) => i === index ? { ...r, [field]: value } : r))
  }

  function addRole() {
    setRoles(prev => [...prev, { name: '', description: '', required_count: 1 }])
  }

  function removeRole(index: number) {
    setRoles(prev => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const eventData = { ...form, organizer_id: profile.id }
      const validRoles = roles.filter(r => r.name.trim())
      if (isEdit && id) {
        await updateEvent(id, eventData)
        await upsertEventRoles(id, validRoles as Partial<EventRole>[])
      } else {
        await createEvent(eventData, validRoles as Partial<EventRole>[])
      }
      navigate('/teacher/events')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  return (
    <div className="p-8 max-w-2xl">
      <button onClick={() => navigate('/teacher/events')} className="text-xs mb-8 hover:opacity-70" style={{ color: '#A7A39C' }}>
        ← Back to events
      </button>
      <h1 className="text-3xl mb-8" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
        {isEdit ? 'Edit event' : 'Create event'}
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && (
          <div className="text-sm px-3 py-2 border" style={{ borderColor: '#ef4444', color: '#ef4444' }}>{error}</div>
        )}

        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Title</label>
          <input name="title" value={form.title} onChange={handleChange} required style={inputStyle} placeholder="Event title" />
        </div>

        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            style={{ ...inputStyle, resize: 'vertical' }}
            placeholder="Describe the event..."
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Category</label>
            <select name="category" value={form.category} onChange={handleChange} style={inputStyle}>
              {categories.map(c => <option key={c} value={c} style={{ background: '#1D1D1B' }}>{c}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Status</label>
            <select name="status" value={form.status} onChange={handleChange} style={inputStyle}>
              {statuses.map(s => <option key={s} value={s} style={{ background: '#1D1D1B' }}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Event date</label>
            <input type="date" name="event_date" value={form.event_date} onChange={handleChange} required style={inputStyle} />
          </div>
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Application deadline</label>
            <input type="date" name="application_deadline" value={form.application_deadline} onChange={handleChange} style={inputStyle} />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Start time</label>
            <input type="time" name="start_time" value={form.start_time} onChange={handleChange} style={inputStyle} />
          </div>
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>End time</label>
            <input type="time" name="end_time" value={form.end_time} onChange={handleChange} style={inputStyle} />
          </div>
        </div>

        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Venue</label>
          <input name="venue" value={form.venue} onChange={handleChange} style={inputStyle} placeholder="Main Auditorium, Block A" />
        </div>

        <div className="border-t pt-5" style={{ borderColor: '#30302E' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
              Volunteer roles
            </h2>
            <button type="button" onClick={addRole} className="text-xs" style={{ color: '#F05A28' }}>
              + Add role
            </button>
          </div>
          <div className="flex flex-col gap-4">
            {roles.map((role, i) => (
              <div key={i} className="p-4 border" style={{ borderColor: '#30302E' }}>
                <div className="flex gap-3 mb-3">
                  <div className="flex-1">
                    <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Role name</label>
                    <input
                      value={role.name}
                      onChange={e => handleRoleChange(i, 'name', e.target.value)}
                      style={inputStyle}
                      placeholder="Stage Manager"
                    />
                  </div>
                  <div className="w-24">
                    <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Count</label>
                    <input
                      type="number"
                      min={1}
                      value={role.required_count}
                      onChange={e => handleRoleChange(i, 'required_count', parseInt(e.target.value) || 1)}
                      style={inputStyle}
                    />
                  </div>
                </div>
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Description</label>
                    <input
                      value={role.description}
                      onChange={e => handleRoleChange(i, 'description', e.target.value)}
                      style={inputStyle}
                      placeholder="Role responsibilities..."
                    />
                  </div>
                  {roles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRole(i)}
                      className="px-3 py-2.5 text-xs border transition-opacity hover:opacity-70"
                      style={{ borderColor: '#30302E', color: '#ef4444' }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm border transition-opacity hover:opacity-80 disabled:opacity-50"
            style={{ borderColor: '#F05A28', color: '#F05A28' }}
          >
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/teacher/events')}
            className="px-4 py-2.5 text-sm border transition-opacity hover:opacity-70"
            style={{ borderColor: '#30302E', color: '#A7A39C' }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
