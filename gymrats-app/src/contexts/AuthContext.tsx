import { useContext, createContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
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
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!error && data) {
      setProfile(data)
    } else if (user.user_metadata) {
      setProfile({
        id: user.id,
        email: user.email || '',
        name: user.user_metadata.name || user.user_metadata.nome || '',
        role: user.user_metadata.role || user.user_metadata.tipo || 'paciente',
        created_at: user.created_at || new Date().toISOString()
      })
    } else {
      setProfile(null)
    }
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user)
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user).then(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user)
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    
    if (error) {
      return { error: error as Error | null, profile: null }
    }
    
    if (data.user) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single()
      
      let userProfile: Profile | null = null
      
      if (!profileError && profileData) {
        userProfile = profileData
        setProfile(profileData)
      } else if (data.user.user_metadata) {
        userProfile = {
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata.name || data.user.user_metadata.nome || '',
          role: data.user.user_metadata.role || data.user.user_metadata.tipo || 'paciente',
          created_at: data.user.created_at || new Date().toISOString()
        }
        setProfile(userProfile)
      }
      
      return { error: null, profile: userProfile }
    }
    
    return { error: null, profile: null }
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
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          email,
          name: nome,
          role: tipo,
          nutritionist_id: null
        })

      if (profileError) {
        return { error: profileError }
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
