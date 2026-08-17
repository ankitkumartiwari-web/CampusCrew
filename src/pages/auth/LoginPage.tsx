import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layouts/AuthLayout'
import { signIn } from '../../services/auth'

const inputStyle = {
  background: 'transparent',
  border: '1px solid #30302E',
  color: '#F1EEE7',
  outline: 'none',
  width: '100%',
  padding: '10px 12px',
  fontSize: '14px',
}

export default function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    try {
      const { user } = await signIn(
        email.trim(),
        password
      )

      if (!user) {
        throw new Error('Login failed. Please try again.')
      }

      /*
       * The login itself is successful.
       *
       * Go to "/" and let RootRedirect determine
       * whether this is a student or teacher.
       *
       * Do NOT query profiles here.
       */
      navigate('/', { replace: true })

    } catch (err: unknown) {
      console.error('Login error:', err)

      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(
          'Unable to sign in. Please check your email and password.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Enter your credentials to continue."
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
      >
        {error && (
          <div
            className="text-sm px-3 py-2 border"
            style={{
              borderColor: '#ef4444',
              color: '#ef4444',
            }}
            role="alert"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-xs mb-1.5"
            style={{
              color: '#A7A39C',
            }}
          >
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
            disabled={loading}
            style={inputStyle}
            className="focus:border-orange-500 disabled:opacity-50"
            placeholder="you@university.edu"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs mb-1.5"
            style={{
              color: '#A7A39C',
            }}
          >
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={loading}
              style={inputStyle}
              className="pr-16 disabled:opacity-50"
              placeholder="••••••••"
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(current => !current)
              }
              disabled={loading}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs hover:opacity-70 disabled:opacity-50"
              style={{
                color: '#A7A39C',
              }}
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div
          className="flex items-center justify-between text-xs"
          style={{
            color: '#A7A39C',
          }}
        >
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="accent-orange-500"
              disabled={loading}
            />
            <span>Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="hover:opacity-70 transition-opacity"
            style={{
              color: '#F05A28',
            }}
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 py-2.5 text-sm font-medium border transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{
            borderColor: '#F05A28',
            color: '#F05A28',
            background: 'transparent',
          }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        <div
          className="border-t pt-4 mt-2 flex flex-col gap-2"
          style={{
            borderColor: '#30302E',
          }}
        >
          <p
            className="text-xs text-center"
            style={{
              color: '#A7A39C',
            }}
          >
            Don't have an account?
          </p>

          <div className="flex gap-2">
            <Link
              to="/signup/student"
              className="flex-1 py-2 text-xs text-center border transition-opacity hover:opacity-70"
              style={{
                borderColor: '#30302E',
                color: '#F1EEE7',
              }}
            >
              Student signup
            </Link>

            <Link
              to="/signup/teacher"
              className="flex-1 py-2 text-xs text-center border transition-opacity hover:opacity-70"
              style={{
                borderColor: '#30302E',
                color: '#F1EEE7',
              }}
            >
              Faculty signup
            </Link>
          </div>
        </div>
      </form>
    </AuthLayout>
  )
}