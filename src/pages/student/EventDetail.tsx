import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Event, EventRole, Profile } from '../../types'
import { getEvent } from '../../services/events'
import { createApplication, getMyApplications } from '../../services/applications'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

interface Props {
  profile: Profile
}

export default function EventDetail({ profile }: Props) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedRole, setSelectedRole] = useState<EventRole | null>(null)
  const [motivation, setMotivation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [appliedRoleIds, setAppliedRoleIds] = useState<string[]>([])

  useEffect(() => {
    async function load() {
      if (!id) return
      const [ev, apps] = await Promise.all([
        getEvent(id),
        getMyApplications(profile.id),
      ])
      setEvent(ev)
      setAppliedRoleIds(apps.filter(a => a.event_id === id).map(a => a.event_role_id))
      setLoading(false)
    }
    load()
  }, [id, profile.id])

  async function handleApply(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedRole || !event) return
    setSubmitting(true)
    setError('')
    try {
      await createApplication({
        student_id: profile.id,
        event_id: event.id,
        event_role_id: selectedRole.id,
        motivation,
      })
      setSuccess(true)
      setAppliedRoleIds(prev => [...prev, selectedRole.id])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Application failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>
  if (!event) return <div className="p-8"><p style={{ color: '#A7A39C' }}>Event not found.</p></div>

  return (
    <div className="p-8 max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="text-xs mb-8 hover:opacity-70 transition-opacity"
        style={{ color: '#A7A39C' }}
      >
        ← Back
      </button>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs px-2 py-0.5 border" style={{ borderColor: '#30302E', color: '#A7A39C' }}>
            {event.category}
          </span>
          <span className="text-xs" style={{ color: '#A7A39C' }}>{event.status}</span>
        </div>
        <h1 className="text-4xl mb-4" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          {event.title}
        </h1>
        <div className="flex flex-wrap gap-6 text-sm" style={{ color: '#A7A39C' }}>
          <span>{new Date(event.event_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
          {event.start_time && <span>{event.start_time}{event.end_time ? ` – ${event.end_time}` : ''}</span>}
          {event.venue && <span>{event.venue}</span>}
        </div>
      </div>

      <div className="border-t mb-8" style={{ borderColor: '#30302E' }} />

      {event.description && (
        <div className="mb-8">
          <p className="text-sm leading-relaxed" style={{ color: '#A7A39C' }}>{event.description}</p>
        </div>
      )}

      {event.application_deadline && (
        <p className="text-xs mb-8" style={{ color: '#A7A39C' }}>
          Application deadline:{' '}
          <span style={{ color: '#F1EEE7' }}>
            {new Date(event.application_deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </p>
      )}

      <div className="mb-8">
        <h2 className="text-xl mb-4" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          Volunteer roles
        </h2>
        {(!event.event_roles || event.event_roles.length === 0) && (
          <p className="text-sm" style={{ color: '#A7A39C' }}>No roles listed yet.</p>
        )}
        <div className="flex flex-col gap-3">
          {event.event_roles?.map(role => {
            const applied = appliedRoleIds.includes(role.id)
            const full = role.filled_count >= role.required_count
            return (
              <div
                key={role.id}
                className="p-4 border cursor-pointer transition-colors"
                style={{
                  borderColor: selectedRole?.id === role.id ? '#F05A28' : '#30302E',
                  background: selectedRole?.id === role.id ? 'rgba(240,90,40,0.05)' : 'transparent',
                  opacity: applied || full ? 0.6 : 1,
                }}
                onClick={() => !applied && !full && setSelectedRole(role)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium mb-1" style={{ color: '#F1EEE7' }}>{role.name}</p>
                    {role.description && (
                      <p className="text-xs" style={{ color: '#A7A39C' }}>{role.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-xs" style={{ color: '#A7A39C' }}>
                      {role.filled_count}/{role.required_count} filled
                    </p>
                    {applied && <p className="text-xs mt-1" style={{ color: '#22c55e' }}>Applied</p>}
                    {full && !applied && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>Full</p>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {selectedRole && !success && (
        <form onSubmit={handleApply} className="border-t pt-8" style={{ borderColor: '#30302E' }}>
          <h2 className="text-xl mb-4" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Apply for: {selectedRole.name}
          </h2>
          {error && (
            <div className="text-sm px-3 py-2 border mb-4" style={{ borderColor: '#ef4444', color: '#ef4444' }}>{error}</div>
          )}
          <div className="mb-4">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>
              Motivation <span style={{ color: '#30302E' }}>(optional)</span>
            </label>
            <textarea
              value={motivation}
              onChange={e => setMotivation(e.target.value)}
              rows={4}
              placeholder="Why do you want to volunteer for this role?"
              className="w-full text-sm p-3"
              style={{
                background: 'transparent',
                border: '1px solid #30302E',
                color: '#F1EEE7',
                outline: 'none',
                resize: 'vertical',
              }}
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm border transition-opacity hover:opacity-80 disabled:opacity-50"
              style={{ borderColor: '#F05A28', color: '#F05A28' }}
            >
              {submitting ? 'Submitting...' : 'Submit application'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole(null)}
              className="px-4 py-2.5 text-sm border transition-opacity hover:opacity-70"
              style={{ borderColor: '#30302E', color: '#A7A39C' }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {success && (
        <div className="border-t pt-8" style={{ borderColor: '#30302E' }}>
          <p className="text-sm" style={{ color: '#22c55e' }}>
            Application submitted successfully. {"You'll"} be notified of the decision.
          </p>
        </div>
      )}
    </div>
  )
}
