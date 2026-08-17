import { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface AuthLayoutProps {
  children: ReactNode
  title: string
  subtitle?: string
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex" style={{ background: '#111111' }}>
      <div
        className="hidden lg:flex w-1/2 flex-col justify-between p-12"
        style={{ background: '#171717', borderRight: '1px solid #30302E' }}
      >
        <Link to="/" className="text-xl font-bold tracking-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          CampusCrew
        </Link>
        <div>
          <div className="mb-8 w-12 h-px" style={{ background: '#F05A28' }} />
          <h2 className="text-4xl leading-tight mb-4" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            Where campus<br />energy meets<br />organization.
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: '#A7A39C' }}>
            Volunteer for events. Build your campus legacy.
          </p>
        </div>
        <p className="text-xs" style={{ color: '#30302E' }}>
          &copy; {new Date().getFullYear()} CampusCrew
        </p>
      </div>

      <div className="flex-1 flex flex-col justify-center px-8 lg:px-16 py-12">
        <div className="max-w-md w-full mx-auto">
          <Link to="/" className="text-lg font-bold tracking-tight mb-10 block lg:hidden" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            CampusCrew
          </Link>
          <h1 className="text-3xl mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            {title}
          </h1>
          {subtitle && (
            <p className="mb-8 text-sm" style={{ color: '#A7A39C' }}>{subtitle}</p>
          )}
          {!subtitle && <div className="mb-8" />}
          {children}
        </div>
      </div>
    </div>
  )
}
