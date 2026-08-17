import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Event } from '../../types'
import { getEvents } from '../../services/events'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const categories = ['All', 'Technical', 'Cultural', 'Sports', 'Academic', 'Social']

export default function BrowseEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  useEffect(() => {
    async function load() {
      setLoading(true)
      const data = await getEvents({
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
      })
      setEvents(data)
      setLoading(false)
    }
    load()
  }, [search, category])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          Browse Events
        </h1>
        <p className="text-sm" style={{ color: '#A7A39C' }}>Find volunteer opportunities across campus.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search events..."
          className="flex-1 px-4 py-2 text-sm"
          style={{
            background: 'transparent',
            border: '1px solid #30302E',
            color: '#F1EEE7',
            outline: 'none',
          }}
        />
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className="px-3 py-1.5 text-xs border transition-colors"
              style={{
                borderColor: category === cat ? '#F05A28' : '#30302E',
                color: category === cat ? '#F05A28' : '#A7A39C',
                background: 'transparent',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>
      ) : (
        <div className="border-t" style={{ borderColor: '#30302E' }}>
          {events.length === 0 && (
            <p className="py-12 text-sm" style={{ color: '#A7A39C' }}>No events found.</p>
          )}
          {events.map(event => (
            <Link
              key={event.id}
              to={`/student/events/${event.id}`}
              className="flex items-start justify-between py-6 border-b hover:opacity-70 transition-opacity"
              style={{ borderColor: '#30302E' }}
            >
              <div className="flex-1 mr-8">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs px-2 py-0.5 border" style={{ borderColor: '#30302E', color: '#A7A39C' }}>
                    {event.category}
                  </span>
                  {event.application_deadline && new Date(event.application_deadline) < new Date() && (
                    <span className="text-xs" style={{ color: '#ef4444' }}>Closed</span>
                  )}
                </div>
                <h3 className="text-lg mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
                  {event.title}
                </h3>
                <p className="text-sm leading-relaxed line-clamp-2" style={{ color: '#A7A39C' }}>
                  {event.description}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-medium" style={{ color: '#F1EEE7' }}>
                  {new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
                <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>{event.venue}</p>
                {event.event_roles && (
                  <p className="text-xs mt-1" style={{ color: '#A7A39C' }}>
                    {event.event_roles.length} role{event.event_roles.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
