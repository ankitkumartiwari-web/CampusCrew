import { useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Profile } from '../types'

interface AuthState {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    console.error('Profile fetch failed:', error)
    return null
  }

  return data as Profile | null
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    loading: true,
  })

  useEffect(() => {
    let mounted = true

    async function initialize() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()

      if (error) {
        console.error('Session initialization failed:', error)

        if (mounted) {
          setState({
            user: null,
            session: null,
            profile: null,
            loading: false,
          })
        }

        return
      }

      if (!session?.user) {
        if (mounted) {
          setState({
            user: null,
            session: null,
            profile: null,
            loading: false,
          })
        }

        return
      }

      const profile = await fetchProfile(session.user.id)

      if (mounted) {
        setState({
          user: session.user,
          session,
          profile,
          loading: false,
        })
      }
    }

    initialize()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // IMPORTANT:
      // Do NOT make a Supabase database request directly
      // inside this callback.

      if (event === 'SIGNED_OUT' || !session) {
        if (mounted) {
          setState({
            user: null,
            session: null,
            profile: null,
            loading: false,
          })
        }

        return
      }

      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        // Defer the database request outside the auth callback.
        setTimeout(async () => {
          if (!mounted || !session?.user) return

          const profile = await fetchProfile(session.user.id)

          if (mounted) {
            setState({
              user: session.user,
              session,
              profile,
              loading: false,
            })
          }
        }, 0)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return state
}