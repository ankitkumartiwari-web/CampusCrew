import { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { signOut } from '../../services/auth'
import { Profile } from '../../types'

interface TeacherLayoutProps {
  children: ReactNode
  profile: Profile | null
}

const navItems = [
  { to: '/teacher', label: 'Dashboard', end: true },
  { to: '/teacher/events', label: 'Events' },
  { to: '/teacher/applications', label: 'Applications' },
  { to: '/teacher/volunteers', label: 'Volunteers' },
  { to: '/teacher/tasks', label: 'Tasks' },
  { to: '/teacher/profile', label: 'Profile' },
]

export default function TeacherLayout({ children, profile }: TeacherLayoutProps) {
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#111111' }}>
      <aside
        className="w-60 flex-shrink-0 flex flex-col"
        style={{ background: '#171717', borderRight: '1px solid #30302E', minHeight: '100vh' }}
      >
        <div className="px-6 py-6 border-b" style={{ borderColor: '#30302E' }}>
          <span className="text-lg font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
            CampusCrew
          </span>
          <p className="text-xs mt-0.5" style={{ color: '#A7A39C' }}>Faculty Portal</p>
        </div>
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className="px-3 py-2 text-sm transition-colors"
              style={({ isActive }) => ({
                color: isActive ? '#F05A28' : '#A7A39C',
                borderLeft: isActive ? '2px solid #F05A28' : '2px solid transparent',
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-6 border-t" style={{ borderColor: '#30302E' }}>
          <div className="mb-3 px-3">
            <p className="text-xs font-medium truncate" style={{ color: '#F1EEE7' }}>{profile?.full_name}</p>
            <p className="text-xs truncate" style={{ color: '#A7A39C' }}>{profile?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full text-left px-3 py-2 text-xs transition-opacity hover:opacity-70"
            style={{ color: '#A7A39C' }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
