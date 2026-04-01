import { useContext, createContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { withTimeout } from '../lib/asyncUtils'
import type { Profile } from '../types'

interface AuthContextType {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: Error | null; profile: Profile | null }>
  signUp: (email: string, password: string, nome: string, tipo: 'nutricionista' | 'paciente') => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async (user: User) => {
    try {
      const { data, error } = await withTimeout(
        Promise.resolve(supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()) as Promise<any>,
        5000
      )

      if (!error && data) {
        setProfile(data)
        return data
      }
    } catch (err) {
      console.error('Timeout or error fetching profile:', err)
    }

    // Fallback to metadata if fetch fails or times out
    if (user.user_metadata) {
      const fallbackProfile: Profile = {
        id: user.id,
        email: user.email || '',
        name: user.user_metadata.name || user.user_metadata.nome || '',
        role: user.user_metadata.role || user.user_metadata.tipo || 'paciente',
        created_at: user.created_at || new Date().toISOString()
      }
      setProfile(fallbackProfile)
      return fallbackProfile
    } else {
      setProfile(null)
      return null
    }
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user)
    }
  }

  useEffect(() => {
    let mounted = true

    // Fail-safe timeout: se o Supabase não responder em 6 segundos, libera o loader
    const timeoutId = setTimeout(() => {
      if (mounted) {
        console.warn('Auth initialization timeout - forcing loading to false')
        setLoading(false)
      }
    }, 6000)

    const initAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()

        if (error) {
          console.error('Error fetching session:', error)
          throw error
        }

        if (!mounted) return

        setSession(session)
        setUser(session?.user ?? null)

        if (session?.user) {
          await fetchProfile(session.user)
        }
      } catch (error) {
        console.error('Critical error during auth initialization:', error)
      } finally {
        if (mounted) {
          clearTimeout(timeoutId)
          setLoading(false)
        }
      }
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return

        try {
          setSession(session)
          setUser(session?.user ?? null)

          if (session?.user) {
            await fetchProfile(session.user)
          } else {
            setProfile(null)
          }
        } catch (error) {
          console.error('Error in onAuthStateChange:', error)
        } finally {
          if (mounted) {
            setLoading(false)
          }
        }
      }
    )

    return () => {
      mounted = false
      clearTimeout(timeoutId)
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })

      if (error) {
        return { error: error as Error | null, profile: null }
      }

      if (data.user) {
        const userProfile = await fetchProfile(data.user)
        return { error: null, profile: userProfile }
      }

      return { error: null, profile: null }
    } catch (err) {
      console.error('Error during signIn:', err)
      return { error: err as Error, profile: null }
    }
  }

  const signUp = async (
    email: string,
    password: string,
    nome: string,
    tipo: 'nutricionista' | 'paciente'
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: nome,
          role: tipo,
          nome,
          tipo
        }
      }
    })

    if (error) {
      return { error }
    }

    if (data.user) {
      try {
        const { error: profileError } = await withTimeout(
          Promise.resolve(supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              email,
              name: nome,
              role: tipo,
              nutritionist_id: null
            })) as Promise<any>,
          5000
        )

        if (profileError) {
          console.error('Error creating profile during signUp:', profileError)
          return { error: profileError }
        }
      } catch (err) {
        console.error('Timeout or error creating profile during signUp:', err)
        // We don't return error here because the user is already created in Auth
      }
    }

    return { error: null }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      session,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
