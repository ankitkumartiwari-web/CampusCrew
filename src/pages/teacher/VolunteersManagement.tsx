import { useState, useEffect } from 'react'
import { Volunteer } from '../../types'
import { getAllVolunteers, updateVolunteerHours } from '../../services/volunteers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

export default function VolunteersManagement() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editingHours, setEditingHours] = useState<{ id: string; hours: string } | null>(null)

  async function load() {
    const data = await getAllVolunteers()
    setVolunteers(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleHoursSave(volunteerId: string) {
    if (!editingHours) return
    await updateVolunteerHours(volunteerId, parseFloat(editingHours.hours) || 0)
    setEditingHours(null)
    await load()
  }

  const filtered = volunteers.filter(v =>
    !search ||
    v.student?.full_name.toLowerCase().includes(search.toLowerCase()) ||
    v.event?.title.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Volunteers
          </h1>
          <p className="text-sm" style={{ color: '#A7A39C' }}>{volunteers.length} active volunteers</p>
        </div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search volunteers..."
          className="px-4 py-2 text-sm"
          style={{
            background: 'transparent',
            border: '1px solid #30302E',
            color: '#F1EEE7',
            outline: 'none',
            width: '240px',
          }}
        />
      </div>

      <div className="border-t" style={{ borderColor: '#30302E' }}>
        <div className="grid grid-cols-12 py-3 text-xs" style={{ color: '#A7A39C', borderBottom: '1px solid #30302E' }}>
          <span className="col-span-3">Student</span>
          <span className="col-span-3">Event</span>
          <span className="col-span-2">Role</span>
          <span className="col-span-2">Since</span>
          <span className="col-span-1">Status</span>
          <span className="col-span-1">Hours</span>
        </div>
        {filtered.length === 0 && (
          <p className="py-8 text-sm" style={{ color: '#A7A39C' }}>No volunteers found.</p>
        )}
        {filtered.map(vol => (
          <div key={vol.id} className="grid grid-cols-12 py-4 border-b items-center text-sm" style={{ borderColor: '#30302E' }}>
            <div className="col-span-3">
              <p className="font-medium" style={{ color: '#F1EEE7' }}>{vol.student?.full_name}</p>
              <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>{vol.student?.department}</p>
            </div>
            <span className="col-span-3" style={{ color: '#A7A39C' }}>{vol.event?.title}</span>
            <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>{vol.event_role?.name}</span>
            <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>
              {new Date(vol.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span className="col-span-1 text-xs" style={{ color: '#22c55e' }}>{vol.status}</span>
            <div className="col-span-1">
              {editingHours?.id === vol.id ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={editingHours.hours}
                    onChange={e => setEditingHours({ id: vol.id, hours: e.target.value })}
                    className="w-12 text-xs px-1 py-0.5"
                    style={{ background: 'transparent', border: '1px solid #30302E', color: '#F1EEE7', outline: 'none' }}
                  />
                  <button onClick={() => handleHoursSave(vol.id)} className="text-xs" style={{ color: '#22c55e' }}>✓</button>
                  <button onClick={() => setEditingHours(null)} className="text-xs" style={{ color: '#A7A39C' }}>✕</button>
                </div>
              ) : (
                <button
                  onClick={() => setEditingHours({ id: vol.id, hours: String(vol.hours) })}
                  className="text-xs hover:opacity-70"
                  style={{ color: '#A7A39C' }}
                >
                  {vol.hours}h
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
