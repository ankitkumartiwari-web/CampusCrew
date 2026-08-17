import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layouts/AuthLayout'
import { updatePassword } from '../../services/auth'

const inputStyle = {
  background: 'transparent',
  border: '1px solid #30302E',
  color: '#F1EEE7',
  outline: 'none',
  width: '100%',
  padding: '10px 12px',
  fontSize: '14px',
}

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError('')
    try {
      await updatePassword(password)
      navigate('/login')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="New password" subtitle="Choose a strong password.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="text-sm px-3 py-2 border" style={{ borderColor: '#ef4444', color: '#ef4444' }}>{error}</div>
        )}
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>New password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={inputStyle}
            placeholder="••••••••"
          />
        </div>
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Confirm password</label>
          <input
            type="password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            required
            style={inputStyle}
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 py-2.5 text-sm font-medium border transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{ borderColor: '#F05A28', color: '#F05A28', background: 'transparent' }}
        >
          {loading ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </AuthLayout>
  )
}
