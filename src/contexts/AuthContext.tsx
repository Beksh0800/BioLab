'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, getCurrentUser, signOut } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

interface AuthContextType {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const refreshUser = async () => {
    try {
      console.log('🔄 Refreshing user...')
      const currentUser = await getCurrentUser()
      console.log('👤 Current user:', currentUser)
      
      // Устанавливаем пользователя только если он действительно изменился
      setUser(prevUser => {
        if (JSON.stringify(prevUser) !== JSON.stringify(currentUser)) {
          console.log('👤 User state changed, updating...')
          return currentUser
        }
        console.log('👤 User state unchanged, keeping current state')
        return prevUser
      })
      
      if (!currentUser) {
        console.log('⚠️ No user found, checking auth state...')
        const { data: { session } } = await supabase.auth.getSession()
        console.log('🔐 Current session:', session)
        
        if (!session) {
          console.log('❌ No active session found')
        }
      }
    } catch (error) {
      console.error('❌ Error refreshing user:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    try {
      console.log('🚪 Signing out...')
      
      // Сначала очищаем состояние
      setUser(null)
      setLoading(true)
      
      // Затем выходим из Supabase
      await signOut()
      
      // Очищаем localStorage
      localStorage.clear()
      
      console.log('✅ Signed out successfully')
      
      // Используем router.push вместо window.location.href
      router.push('/')
      
      // Устанавливаем loading в false после перенаправления
      setTimeout(() => {
        setLoading(false)
      }, 100)
      
    } catch (error) {
      console.error('❌ Error signing out:', error)
      
      // Даже при ошибке очищаем состояние
      setUser(null)
      setLoading(false)
      localStorage.clear()
      
      // Перенаправляем на главную страницу
      router.push('/')
    }
  }

  useEffect(() => {
    refreshUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 Auth state change:', event, session?.user?.id)
        
        if (event === 'SIGNED_OUT') {
          console.log('🚪 User signed out, clearing state')
          setUser(null)
          setLoading(false)
          localStorage.clear()
        } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
          console.log('👤 User signed in or updated, refreshing user data')
          // Не обновляем пользователя сразу, чтобы избежать лишних перерендеров
          if (session?.user) {
            await refreshUser()
          }
        } else if (event === 'INITIAL_SESSION') {
          console.log('🔐 Initial session detected')
          // Для начальной сессии обновляем пользователя
          await refreshUser()
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, signOut: handleSignOut, refreshUser }}>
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
