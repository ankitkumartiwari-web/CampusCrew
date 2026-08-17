import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Profile, Application, Event } from '../../types'
import { getMyApplications } from '../../services/applications'
import { getEvents } from '../../services/events'
import { getMyTasks } from '../../services/tasks'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

interface Props {
  profile: Profile
}

const statusColor: Record<string, string> = {
  pending: '#A7A39C',
  approved: '#22c55e',
  rejected: '#ef4444',
}

export default function StudentDashboard({ profile }: Props) {
  const [applications, setApplications] = useState<Application[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [taskCount, setTaskCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [apps, evs, tasks] = await Promise.all([
        getMyApplications(profile.id),
        getEvents(),
        getMyTasks(profile.id),
      ])
      setApplications(apps)
      setEvents(evs.slice(0, 5))
      setTaskCount(tasks.filter(t => t.status !== 'completed').length)
      setLoading(false)
    }
    load()
  }, [profile.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size={32} />
      </div>
    )
  }

  const approved = applications.filter(a => a.status === 'approved').length
  const pending = applications.filter(a => a.status === 'pending').length

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <p className="text-xs mb-1" style={{ color: '#A7A39C' }}>Welcome back</p>
        <h1 className="text-3xl" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          {profile.full_name}
        </h1>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-10">
        {[
          { label: 'Active roles', value: approved },
          { label: 'Pending applications', value: pending },
          { label: 'Open tasks', value: taskCount },
        ].map(stat => (
          <div key={stat.label} className="p-6 border" style={{ borderColor: '#30302E', background: '#171717' }}>
            <p className="text-3xl font-light mb-1" style={{ color: '#F1EEE7' }}>{stat.value}</p>
            <p className="text-xs" style={{ color: '#A7A39C' }}>{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Upcoming events
          </h2>
          <Link to="/student/events" className="text-xs" style={{ color: '#F05A28' }}>View all</Link>
        </div>
        <div className="border-t" style={{ borderColor: '#30302E' }}>
          {events.length === 0 && (
            <p className="py-6 text-sm" style={{ color: '#A7A39C' }}>No upcoming events found.</p>
          )}
          {events.map(event => (
            <Link
              key={event.id}
              to={`/student/events/${event.id}`}
              className="flex items-center justify-between py-4 border-b transition-opacity hover:opacity-70"
              style={{ borderColor: '#30302E' }}
            >
              <div>
                <p className="text-sm font-medium" style={{ color: '#F1EEE7' }}>{event.title}</p>
                <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>
                  {new Date(event.event_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  {event.venue && ` · ${event.venue}`}
                </p>
              </div>
              <span className="text-xs px-2 py-0.5" style={{ color: '#A7A39C', border: '1px solid #30302E' }}>
                {event.category}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Recent applications
          </h2>
          <Link to="/student/applications" className="text-xs" style={{ color: '#F05A28' }}>View all</Link>
        </div>
        <div className="border-t" style={{ borderColor: '#30302E' }}>
          {applications.slice(0, 4).map(app => (
            <div key={app.id} className="flex items-center justify-between py-4 border-b" style={{ borderColor: '#30302E' }}>
              <div>
                <p className="text-sm" style={{ color: '#F1EEE7' }}>{app.event?.title}</p>
                <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>{app.event_role?.name}</p>
              </div>
              <span className="text-xs" style={{ color: statusColor[app.status] }}>
                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
              </span>
            </div>
          ))}
          {applications.length === 0 && (
            <p className="py-6 text-sm" style={{ color: '#A7A39C' }}>{"You haven't applied to any events yet."}</p>
          )}
        </div>
      </div>
    </div>
  )
}
