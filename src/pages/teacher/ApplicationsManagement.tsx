import { useState, useEffect } from 'react'
import { Application } from '../../types'
import { getAllApplications, approveApplication, rejectApplication } from '../../services/applications'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const statusColor: Record<string, string> = {
  pending: '#A7A39C',
  approved: '#22c55e',
  rejected: '#ef4444',
}

export default function ApplicationsManagement() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

  async function load() {
    const data = await getAllApplications()
    setApplications(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const channel = supabase
      .channel('teacher-applications')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, () => {
        load()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function handleApprove(id: string) {
    setProcessing(id)
    try {
      await approveApplication(id)
      await load()
    } finally {
      setProcessing(null)
    }
  }

  async function handleReject(id: string) {
    setProcessing(id)
    try {
      await rejectApplication(id)
      await load()
    } finally {
      setProcessing(null)
    }
  }

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter)

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          Applications
        </h1>
        <p className="text-sm" style={{ color: '#A7A39C' }}>{applications.length} total applications</p>
      </div>

      <div className="flex gap-2 mb-6">
        {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-3 py-1.5 text-xs border transition-colors"
            style={{
              borderColor: filter === f ? '#F05A28' : '#30302E',
              color: filter === f ? '#F05A28' : '#A7A39C',
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="border-t" style={{ borderColor: '#30302E' }}>
        <div className="grid grid-cols-12 py-3 text-xs" style={{ color: '#A7A39C', borderBottom: '1px solid #30302E' }}>
          <span className="col-span-3">Student</span>
          <span className="col-span-3">Event</span>
          <span className="col-span-2">Role</span>
          <span className="col-span-2">Applied</span>
          <span className="col-span-1">Status</span>
          <span className="col-span-1">Actions</span>
        </div>
        {filtered.length === 0 && (
          <p className="py-8 text-sm" style={{ color: '#A7A39C' }}>No applications found.</p>
        )}
        {filtered.map(app => (
          <div key={app.id} className="grid grid-cols-12 py-4 border-b items-start text-sm" style={{ borderColor: '#30302E' }}>
            <div className="col-span-3">
              <p className="font-medium" style={{ color: '#F1EEE7' }}>{app.student?.full_name}</p>
              <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>{app.student?.email}</p>
            </div>
            <span className="col-span-3" style={{ color: '#A7A39C' }}>{app.event?.title}</span>
            <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>{app.event_role?.name}</span>
            <span className="col-span-2 text-xs" style={{ color: '#A7A39C' }}>
              {new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
            <span className="col-span-1 text-xs" style={{ color: statusColor[app.status] }}>
              {app.status}
            </span>
            <div className="col-span-1 flex flex-col gap-1">
              {app.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleApprove(app.id)}
                    disabled={processing === app.id}
                    className="text-xs hover:opacity-70 disabled:opacity-50"
                    style={{ color: '#22c55e' }}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(app.id)}
                    disabled={processing === app.id}
                    className="text-xs hover:opacity-70 disabled:opacity-50"
                    style={{ color: '#ef4444' }}
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
