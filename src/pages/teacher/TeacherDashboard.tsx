import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Profile, Application, Event } from '../../types'
import { getAllApplications } from '../../services/applications'
import { getAllEvents } from '../../services/events'
import { getAllVolunteers } from '../../services/volunteers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

interface Props {
  profile: Profile
}

const statusColor: Record<string, string> = {
  pending: '#A7A39C',
  approved: '#22c55e',
  rejected: '#ef4444',
}

export default function TeacherDashboard({ profile }: Props) {
  const [events, setEvents] = useState<Event[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [volunteerCount, setVolunteerCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [evs, apps, vols] = await Promise.all([
        getAllEvents(),
        getAllApplications(),
        getAllVolunteers(),
      ])
      setEvents(evs)
      setApplications(apps)
      setVolunteerCount(vols.length)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  const pendingApps = applications.filter(a => a.status === 'pending')
  const publishedEvents = events.filter(e => e.status === 'published')

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <p className="text-xs mb-1" style={{ color: '#A7A39C' }}>Faculty portal</p>
        <h1 className="text-3xl" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          {profile.full_name}
        </h1>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Total events', value: events.length },
          { label: 'Active events', value: publishedEvents.length },
          { label: 'Pending applications', value: pendingApps.length },
          { label: 'Total volunteers', value: volunteerCount },
        ].map(stat => (
          <div key={stat.label} className="p-5 border" style={{ borderColor: '#30302E', background: '#171717' }}>
            <p className="text-2xl font-light mb-1" style={{ color: '#F1EEE7' }}>{stat.value}</p>
            <p className="text-xs" style={{ color: '#A7A39C' }}>{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
              Recent events
            </h2>
            <Link to="/teacher/events" className="text-xs" style={{ color: '#F05A28' }}>Manage</Link>
          </div>
          <div className="border-t" style={{ borderColor: '#30302E' }}>
            {events.slice(0, 5).map(event => (
              <div key={event.id} className="py-4 border-b" style={{ borderColor: '#30302E' }}>
                <p className="text-sm font-medium" style={{ color: '#F1EEE7' }}>{event.title}</p>
                <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>
                  {new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  {' · '}{event.category}
                </p>
              </div>
            ))}
            {events.length === 0 && <p className="py-4 text-sm" style={{ color: '#A7A39C' }}>No events yet.</p>}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
              Pending applications
            </h2>
            <Link to="/teacher/applications" className="text-xs" style={{ color: '#F05A28' }}>Review</Link>
          </div>
          <div className="border-t" style={{ borderColor: '#30302E' }}>
            {pendingApps.slice(0, 5).map(app => (
              <div key={app.id} className="py-4 border-b" style={{ borderColor: '#30302E' }}>
                <p className="text-sm font-medium" style={{ color: '#F1EEE7' }}>{app.student?.full_name}</p>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-xs" style={{ color: '#A7A39C' }}>{app.event?.title} · {app.event_role?.name}</p>
                  <span className="text-xs" style={{ color: statusColor[app.status] }}>
                    {app.status}
                  </span>
                </div>
              </div>
            ))}
            {pendingApps.length === 0 && <p className="py-4 text-sm" style={{ color: '#A7A39C' }}>No pending applications.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
