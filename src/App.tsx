import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

import ToastContainer from './components/ui/ToastContainer'
import LoadingSpinner from './components/ui/LoadingSpinner'
import { useToast } from './hooks/useToast'

import StudentLayout from './components/layouts/StudentLayout'
import TeacherLayout from './components/layouts/TeacherLayout'

import LoginPage from './pages/auth/LoginPage'
import StudentSignupPage from './pages/auth/StudentSignupPage'
import TeacherSignupPage from './pages/auth/TeacherSignupPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

import StudentDashboard from './pages/student/StudentDashboard'
import BrowseEvents from './pages/student/BrowseEvents'
import EventDetail from './pages/student/EventDetail'
import MyApplications from './pages/student/MyApplications'
import MyTasks from './pages/student/MyTasks'
import StudentProfile from './pages/student/StudentProfile'

import TeacherDashboard from './pages/teacher/TeacherDashboard'
import EventsManagement from './pages/teacher/EventsManagement'
import CreateEditEvent from './pages/teacher/CreateEditEvent'
import ApplicationsManagement from './pages/teacher/ApplicationsManagement'
import VolunteersManagement from './pages/teacher/VolunteersManagement'
import TasksManagement from './pages/teacher/TasksManagement'
import TeacherProfile from './pages/teacher/TeacherProfile'

function FullScreenLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#111111]">
      <LoadingSpinner size={32} />
    </div>
  )
}

/*
|--------------------------------------------------------------------------
| ROOT REDIRECT
|--------------------------------------------------------------------------
|
| "/" is the single place where we decide where an authenticated
| user should go.
|
| Student -> /student
| Teacher -> /teacher
| Not authenticated -> /login
|
*/

function RootRedirect() {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return <FullScreenLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  /*
   * The user is authenticated but the profile hasn't loaded.
   *
   * IMPORTANT:
   * Do NOT send them back to /login.
   *
   * If this appears, there is a problem with the profile
   * query / RLS / profile trigger that should be fixed.
   */
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#111111] px-6 text-center">
        <div className="max-w-md">
          <h1
            className="text-2xl mb-3"
            style={{ color: '#F1EEE7' }}
          >
            Profile unavailable
          </h1>

          <p
            className="text-sm leading-6"
            style={{ color: '#A7A39C' }}
          >
            Your account is authenticated, but your CampusCrew
            profile could not be loaded.
          </p>

          <p
            className="text-xs mt-3"
            style={{ color: '#77736D' }}
          >
            Check the profiles table and Row Level Security
            policies in Supabase.
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 px-5 py-2.5 border text-sm transition-opacity hover:opacity-70"
            style={{
              borderColor: '#F05A28',
              color: '#F05A28',
            }}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (profile.role === 'teacher') {
    return <Navigate to="/teacher" replace />
  }

  return <Navigate to="/student" replace />
}

/*
|--------------------------------------------------------------------------
| STUDENT ROUTES
|--------------------------------------------------------------------------
*/

function StudentRoutes() {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return <FullScreenLoader />
  }

  /*
   * Not authenticated.
   */
  if (!user) {
    return <Navigate to="/login" replace />
  }

  /*
   * Authenticated but profile missing.
   *
   * DO NOT redirect to login.
   * The user is already authenticated.
   */
  if (!profile) {
    return <Navigate to="/" replace />
  }

  /*
   * Teacher trying to access student routes.
   */
  if (profile.role !== 'student') {
    return <Navigate to="/teacher" replace />
  }

  return (
    <StudentLayout profile={profile}>
      <Routes>
        <Route
          path="/"
          element={
            <StudentDashboard profile={profile} />
          }
        />

        <Route
          path="/events"
          element={<BrowseEvents />}
        />

        <Route
          path="/events/:id"
          element={
            <EventDetail profile={profile} />
          }
        />

        <Route
          path="/applications"
          element={
            <MyApplications profile={profile} />
          }
        />

        <Route
          path="/tasks"
          element={
            <MyTasks profile={profile} />
          }
        />

        <Route
          path="/profile"
          element={
            <StudentProfile
              profile={profile}
              onProfileUpdate={() => {
                /*
                 * Profile changes are handled by useAuth
                 * / Supabase state. No local duplicate profile
                 * state is necessary here.
                 */
              }}
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/student" replace />}
        />
      </Routes>
    </StudentLayout>
  )
}

/*
|--------------------------------------------------------------------------
| TEACHER ROUTES
|--------------------------------------------------------------------------
*/

function TeacherRoutes() {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return <FullScreenLoader />
  }

  /*
   * Not authenticated.
   */
  if (!user) {
    return <Navigate to="/login" replace />
  }

  /*
   * Authenticated but profile missing.
   */
  if (!profile) {
    return <Navigate to="/" replace />
  }

  /*
   * Student trying to access teacher routes.
   */
  if (profile.role !== 'teacher') {
    return <Navigate to="/student" replace />
  }

  return (
    <TeacherLayout profile={profile}>
      <Routes>
        <Route
          path="/"
          element={
            <TeacherDashboard profile={profile} />
          }
        />

        <Route
          path="/events"
          element={<EventsManagement />}
        />

        <Route
          path="/events/new"
          element={
            <CreateEditEvent profile={profile} />
          }
        />

        <Route
          path="/events/:id"
          element={
            <CreateEditEvent profile={profile} />
          }
        />

        <Route
          path="/applications"
          element={<ApplicationsManagement />}
        />

        <Route
          path="/volunteers"
          element={<VolunteersManagement />}
        />

        <Route
          path="/tasks"
          element={
            <TasksManagement profile={profile} />
          }
        />

        <Route
          path="/profile"
          element={
            <TeacherProfile
              profile={profile}
              onProfileUpdate={() => {
                /*
                 * Profile changes are handled by useAuth
                 * / Supabase state.
                 */
              }}
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/teacher" replace />}
        />
      </Routes>
    </TeacherLayout>
  )
}

/*
|--------------------------------------------------------------------------
| TOAST
|--------------------------------------------------------------------------
*/

function ToastWrapper() {
  const { toasts, removeToast } = useToast()

  return (
    <ToastContainer
      toasts={toasts}
      removeToast={removeToast}
    />
  )
}

/*
|--------------------------------------------------------------------------
| APP
|--------------------------------------------------------------------------
*/

export default function App() {
  return (
    <BrowserRouter>
      <ToastWrapper />

      <Routes>
        {/* Public routes */}

        <Route
          path="/"
          element={<RootRedirect />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/signup/student"
          element={<StudentSignupPage />}
        />

        <Route
          path="/signup/teacher"
          element={<TeacherSignupPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />

        {/* Protected student routes */}

        <Route
          path="/student/*"
          element={<StudentRoutes />}
        />

        {/* Protected teacher routes */}

        <Route
          path="/teacher/*"
          element={<TeacherRoutes />}
        />

        {/* Unknown route */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}