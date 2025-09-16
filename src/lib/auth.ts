import { supabase } from './supabase'

export type UserRole = 'student' | 'teacher' | 'admin'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  created_at: string
}

export async function getCurrentUser(): Promise<User | null> {
  console.log('🔍 Getting current user...')
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  console.log('🔐 Auth user:', user)
  console.log('❌ Auth error:', authError)
  
  if (!user) {
    console.log('❌ No auth user found')
    return null
  }

  console.log('📊 Looking for profile with ID:', user.id)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  console.log('👤 Profile data:', profile)
  console.log('❌ Profile error:', profileError)

  if (!profile) {
    console.log('❌ No profile found for user')
    return null
  }

  const userData = {
    id: user.id,
    email: user.email!,
    name: profile.name,
    role: profile.role as UserRole,
    created_at: profile.created_at
  }
  
  console.log('✅ Returning user data:', userData)
  return userData
}

export async function signUp(email: string, password: string, name: string, role: UserRole) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        role
      }
    }
  })

  if (error) throw error

  // Create profile
  if (data.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        name,
        role,
        email
      })

    if (profileError) throw profileError
  }

  return data
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
