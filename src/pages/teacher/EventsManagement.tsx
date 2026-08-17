import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Event } from '../../types'
import { getAllEvents, deleteEvent, updateEvent } from '../../services/events'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

export default function EventsManagement() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function load() {
    const data = await getAllEvents()
    setEvents(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDelete() {
    if (!deleteId) return
    await deleteEvent(deleteId)
    setDeleteId(null)
    await load()
  }

  async function handleToggleStatus(event: Event) {
    const newStatus = event.status === 'published' ? 'draft' : 'published'
    await updateEvent(event.id, { status: newStatus })
    await load()
  }

  const statusColor: Record<string, string> = {
    published: '#22c55e',
    draft: '#A7A39C',
    cancelled: '#ef4444',
  }

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  return (
    <div className="p-8">
      {deleteId && (
        <ConfirmDialog
          title="Delete event"
          message="This will permanently delete the event and all associated data. This cannot be undone."
          confirmLabel="Delete"
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Events
          </h1>
          <p className="text-sm" style={{ color: '#A7A39C' }}>{events.length} total events</p>
        </div>
        <Link
          to="/teacher/events/new"
          className="px-5 py-2.5 text-sm border transition-opacity hover:opacity-80"
          style={{ borderColor: '#F05A28', color: '#F05A28' }}
        >
          Create event
        </Link>
      </div>

      <div className="border-t" style={{ borderColor: '#30302E' }}>
        <div className="grid grid-cols-12 py-3 text-xs" style={{ color: '#A7A39C', borderBottom: '1px solid #30302E' }}>
          <span className="col-span-4">Title</span>
          <span className="col-span-2">Category</span>
          <span className="col-span-2">Date</span>
          <span className="col-span-1">Roles</span>
          <span className="col-span-1">Status</span>
          <span className="col-span-2">Actions</span>
        </div>
        {events.length === 0 && (
          <p className="py-8 text-sm" style={{ color: '#A7A39C' }}>No events yet. Create your first event.</p>
        )}
        {events.map(event => (
          <div key={event.id} className="grid grid-cols-12 py-4 border-b items-center text-sm" style={{ borderColor: '#30302E' }}>
            <span className="col-span-4 font-medium" style={{ color: '#F1EEE7' }}>{event.title}</span>
            <span className="col-span-2" style={{ color: '#A7A39C' }}>{event.category || '—'}</span>
            <span className="col-span-2" style={{ color: '#A7A39C' }}>
              {new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span className="col-span-1" style={{ color: '#A7A39C' }}>{event.event_roles?.length ?? 0}</span>
            <span className="col-span-1 text-xs" style={{ color: statusColor[event.status] }}>
              {event.status}
            </span>
            <div className="col-span-2 flex gap-3">
              <Link
                to={`/teacher/events/${event.id}`}
                className="text-xs hover:opacity-70 transition-opacity"
                style={{ color: '#F05A28' }}
              >
                Edit
              </Link>
              <button
                onClick={() => handleToggleStatus(event)}
                className="text-xs hover:opacity-70 transition-opacity"
                style={{ color: '#A7A39C' }}
              >
                {event.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
              <button
                onClick={() => setDeleteId(event.id)}
                className="text-xs hover:opacity-70 transition-opacity"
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
