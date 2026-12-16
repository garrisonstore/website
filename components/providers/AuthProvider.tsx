'use client'

import { createContext, useContext, useEffect, useState, useMemo } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface AuthContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
})

export const useAuth = () => useContext(AuthContext)

export default function AuthProvider({ 
  children,
  initialSession = null
}: { 
  children: React.ReactNode
  initialSession?: Session | null
}) {
  const [user, setUser] = useState<User | null>(initialSession?.user ?? null)
  const [session, setSession] = useState<Session | null>(initialSession)
  const [isLoading, setIsLoading] = useState(!initialSession)
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  useEffect(() => {
    let mounted = true

    const syncSession = (next: Session | null) => {
      if (!mounted) return
      setSession(next)
      setUser(next?.user ?? null)
      setIsLoading(false)
    }

    // Safety: never leave the app in a loading state indefinitely
    const loadingTimeout = setTimeout(() => {
      if (mounted) setIsLoading(false)
    }, 1000)

    // When user returns to tab after idle — force token refresh
    // This prevents the "exp claim" error on upload after tab idle
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible') {
        try {
          const { data: { session: refreshedSession } } = await supabase.auth.getSession()
          if (mounted && refreshedSession) {
            setSession(refreshedSession)
            setUser(refreshedSession.user ?? null)
          }
        } catch (error) {
          console.error('Error refreshing session on visibility change:', error)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)


    // Single auth listener for the entire app
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        // If client storage says null on init but the server passed a valid session,
        // trust the server. This fixes the bug where opening View Store multiple times
        // would drop the session because the browser client failed to read the cookie instantly.
        if (event === 'INITIAL_SESSION' && !currentSession && initialSession) {
          syncSession(initialSession)
        } else {
          syncSession(currentSession)
        }
        clearTimeout(loadingTimeout)
      }
    )

    return () => {
      mounted = false
      clearTimeout(loadingTimeout)
      subscription.unsubscribe()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [supabase, initialSession])

  return (
    <AuthContext.Provider value={{ user, session, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}
