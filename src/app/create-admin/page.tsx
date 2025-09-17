'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function CreateAdminPage() {
  const [email, setEmail] = useState('admin@test.com')
  const [password, setPassword] = useState('admin123')
  const [name, setName] = useState('Admin User')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')

  const createAdmin = async () => {
    setLoading(true)
    setResult('')
    
    try {
      // Создаем пользователя в Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role: 'admin'
          }
        }
      })

      if (authError) {
        setResult(`Auth Error: ${authError.message}`)
        return
      }

      if (!authData.user) {
        setResult('No user created')
        return
      }

      // Создаем профиль в таблице profiles
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: authData.user.email,
          name,
          role: 'admin'
        })
        .select()

      if (profileError) {
        setResult(`Profile Error: ${profileError.message}`)
        return
      }

      setResult(`Success! Admin created:
        - Auth ID: ${authData.user.id}
        - Email: ${authData.user.email}
        - Profile: ${JSON.stringify(profileData, null, 2)}`)
        
    } catch (error) {
      setResult(`Error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Create Admin User</h1>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <button
              onClick={createAdmin}
              disabled={loading}
              className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Admin'}
            </button>
          </div>
          
          {result && (
            <div className="mt-6 p-4 bg-gray-100 rounded-md">
              <h3 className="font-medium mb-2">Result:</h3>
              <pre className="text-sm whitespace-pre-wrap">{result}</pre>
            </div>
          )}
        </div>
        
        <div className="mt-6">
          <a 
            href="/debug-auth" 
            className="text-blue-500 hover:text-blue-700"
          >
            ← Back to Debug Auth
          </a>
        </div>
      </div>
    </div>
  )
}
