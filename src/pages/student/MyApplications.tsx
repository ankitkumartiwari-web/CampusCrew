import { useState, useEffect } from 'react'
import { Profile, Application } from '../../types'
import { getMyApplications } from '../../services/applications'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

interface Props {
  profile: Profile
}

const statusColor: Record<string, string> = {
  pending: '#A7A39C',
  approved: '#22c55e',
  rejected: '#ef4444',
}

export default function MyApplications({ profile }: Props) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const data = await getMyApplications(profile.id)
      setApplications(data)
      setLoading(false)
    }
    load()

    const channel = supabase
      .channel('my-applications')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'applications',
        filter: `student_id=eq.${profile.id}`,
      }, () => {
        load()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [profile.id])

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          My Applications
        </h1>
        <p className="text-sm" style={{ color: '#A7A39C' }}>Track all your volunteer applications.</p>
      </div>

      {applications.length === 0 ? (
        <p className="text-sm" style={{ color: '#A7A39C' }}>{"You haven't applied to any events yet."}</p>
      ) : (
        <div className="border-t" style={{ borderColor: '#30302E' }}>
          <div className="grid grid-cols-12 py-3 text-xs" style={{ color: '#A7A39C', borderBottom: '1px solid #30302E' }}>
            <span className="col-span-4">Event</span>
            <span className="col-span-3">Role</span>
            <span className="col-span-2">Date applied</span>
            <span className="col-span-2">Event date</span>
            <span className="col-span-1">Status</span>
          </div>
          {applications.map(app => (
            <div
              key={app.id}
              className="grid grid-cols-12 py-4 border-b text-sm"
              style={{ borderColor: '#30302E' }}
            >
              <span className="col-span-4 font-medium" style={{ color: '#F1EEE7' }}>{app.event?.title}</span>
              <span className="col-span-3" style={{ color: '#A7A39C' }}>{app.event_role?.name}</span>
              <span className="col-span-2" style={{ color: '#A7A39C' }}>
                {new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
              <span className="col-span-2" style={{ color: '#A7A39C' }}>
                {app.event?.event_date
                  ? new Date(app.event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                  : '—'}
              </span>
              <span className="col-span-1 text-xs" style={{ color: statusColor[app.status] }}>
                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
