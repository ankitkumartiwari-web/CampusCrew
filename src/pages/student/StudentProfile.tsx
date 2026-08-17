import { useState } from 'react'
import { Profile } from '../../types'
import { supabase } from '../../lib/supabase'

interface Props {
  profile: Profile
  onProfileUpdate: (p: Profile) => void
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

const years = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate']

export default function StudentProfile({ profile, onProfileUpdate }: Props) {
  const [form, setForm] = useState({
    full_name: profile.full_name,
    department: profile.department || '',
    year: profile.year || '',
    college: profile.college || '',
  })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess(false)
    const { data, error: err } = await supabase
      .from('profiles')
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq('id', profile.id)
      .select()
      .single()
    if (err) {
      setError(err.message)
    } else {
      onProfileUpdate(data as Profile)
      setSuccess(true)
    }
    setSaving(false)
  }

  return (
    <div className="p-8 max-w-xl">
      <div className="mb-8">
        <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          Profile
        </h1>
        <p className="text-sm" style={{ color: '#A7A39C' }}>Manage your volunteer profile.</p>
      </div>

      <div className="mb-8 flex items-center gap-4">
        <div
          className="w-16 h-16 flex items-center justify-center text-xl font-semibold"
          style={{ background: '#30302E', color: '#F1EEE7', fontFamily: 'Playfair Display, serif' }}
        >
          {profile.full_name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-medium" style={{ color: '#F1EEE7' }}>{profile.full_name}</p>
          <p className="text-sm" style={{ color: '#A7A39C' }}>{profile.email}</p>
          <span className="text-xs px-2 py-0.5 mt-1 inline-block border" style={{ borderColor: '#30302E', color: '#A7A39C' }}>
            Student
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="text-sm px-3 py-2 border" style={{ borderColor: '#ef4444', color: '#ef4444' }}>{error}</div>
        )}
        {success && (
          <div className="text-sm px-3 py-2 border" style={{ borderColor: '#22c55e', color: '#22c55e' }}>Profile updated.</div>
        )}
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Full name</label>
          <input name="full_name" value={form.full_name} onChange={handleChange} required style={inputStyle} />
        </div>
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Department</label>
          <input name="department" value={form.department} onChange={handleChange} style={inputStyle} placeholder="Computer Science" />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Year</label>
            <select name="year" value={form.year} onChange={handleChange} style={inputStyle}>
              <option value="" style={{ background: '#1D1D1B' }}>Select year</option>
              {years.map(y => <option key={y} value={y} style={{ background: '#1D1D1B' }}>{y}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>College</label>
            <input name="college" value={form.college} onChange={handleChange} style={inputStyle} placeholder="State University" />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-2 py-2.5 text-sm font-medium border transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{ borderColor: '#F05A28', color: '#F05A28', background: 'transparent' }}
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
