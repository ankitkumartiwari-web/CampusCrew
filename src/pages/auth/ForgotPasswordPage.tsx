import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/layouts/AuthLayout'
import { sendPasswordReset } from '../../services/auth'

const inputStyle = {
  background: 'transparent',
  border: '1px solid #30302E',
  color: '#F1EEE7',
  outline: 'none',
  width: '100%',
  padding: '10px 12px',
  fontSize: '14px',
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await sendPasswordReset(email)
      setSent(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="A password reset link has been sent.">
        <p className="text-sm mb-6" style={{ color: '#A7A39C' }}>
          {"We've sent a reset link to"} <span style={{ color: '#F1EEE7' }}>{email}</span>. Check your inbox.
        </p>
        <Link
          to="/login"
          className="block text-center py-2.5 text-sm border transition-opacity hover:opacity-70"
          style={{ borderColor: '#30302E', color: '#A7A39C' }}
        >
          Back to sign in
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Reset password" subtitle="Enter your email to receive a reset link.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="text-sm px-3 py-2 border" style={{ borderColor: '#ef4444', color: '#ef4444' }}>{error}</div>
        )}
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#A7A39C' }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={inputStyle}
            placeholder="you@university.edu"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 py-2.5 text-sm font-medium border transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{ borderColor: '#F05A28', color: '#F05A28', background: 'transparent' }}
        >
          {loading ? 'Sending...' : 'Send reset link'}
        </button>
        <Link
          to="/login"
          className="text-xs text-center"
          style={{ color: '#A7A39C' }}
        >
          Back to sign in
        </Link>
      </form>
    </AuthLayout>
  )
}
