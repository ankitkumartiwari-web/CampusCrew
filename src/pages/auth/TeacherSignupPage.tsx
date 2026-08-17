import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layouts/AuthLayout'
import { signUpTeacher } from '../../services/auth'

const inputStyle = {
  background: 'transparent',
  border: '1px solid #30302E',
  color: '#F1EEE7',
  outline: 'none',
  width: '100%',
  padding: '10px 12px',
  fontSize: '14px',
}

export default function TeacherSignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    department: '',
    college: '',
    password: '',
    confirm: '',
    access_code: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    setError('')
    setLoading(true)
    try {
      await signUpTeacher({
        email: form.email,
        password: form.password,
        full_name: form.full_name,
        department: form.department,
        college: form.college,
        access_code: form.access_code,
      })
      navigate('/teacher')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Faculty signup" subtitle="Register with your institutional credentials.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="text-sm px-3 py-2 border" style={{ borderColor: '#ef4444', color: '#ef4444' }}>{error}</div>
        )}
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Full name</label>
          <input name="full_name" value={form.full_name} onChange={handleChange} required style={inputStyle} placeholder="Prof. John Doe" />
        </div>
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Institutional email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} required style={inputStyle} placeholder="prof@university.edu" />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Department</label>
            <input name="department" value={form.department} onChange={handleChange} style={inputStyle} placeholder="Computer Science" />
          </div>
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>College</label>
            <input name="college" value={form.college} onChange={handleChange} style={inputStyle} placeholder="State University" />
          </div>
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} required style={inputStyle} placeholder="••••••••" />
          </div>
          <div className="flex-1">
            <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Confirm</label>
            <input type="password" name="confirm" value={form.confirm} onChange={handleChange} required style={inputStyle} placeholder="••••••••" />
          </div>
        </div>
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Faculty access code</label>
          <input name="access_code" value={form.access_code} onChange={handleChange} required style={inputStyle} placeholder="Provided by your institution" />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 py-2.5 text-sm font-medium border transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{ borderColor: '#F05A28', color: '#F05A28', background: 'transparent' }}
        >
          {loading ? 'Creating account...' : 'Create faculty account'}
        </button>
        <p className="text-xs text-center" style={{ color: '#A7A39C' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#F05A28' }}>Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  )
}
