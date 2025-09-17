'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signUp } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Microscope, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/Header'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'student' | 'teacher'>('student')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await signUp(email, password, name, role)
      console.log('📝 SignUp result:', result)
      
      // Check if user is automatically signed in
      if (result.user && result.session) {
        console.log('✅ User automatically signed in, redirecting...')
        setSuccess(true)
        setTimeout(() => {
          router.push('/dashboard')
        }, 1000)
      } else {
        console.log('📧 User needs email confirmation')
        setSuccess(true)
        setTimeout(() => {
          router.push('/dashboard')
        }, 2000)
      }
    } catch (err: unknown) {
      console.error('❌ Registration error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Тіркеу кезінде қате орын алды'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-r from-green-500 to-blue-500 mb-4">
                  <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Тіркеу сәтті аяқталды!</h3>
                <p className="text-sm text-gray-600">
                  Аккаунтыңыз жасалды және жүйеге кіру жасалды. Бірнеше секундтан кейін басты бетке бағытталасыз...
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <Header />
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto p-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl w-fit mb-4">
            <Microscope className="h-12 w-12 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Тіркелу
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Материалдарға қол жеткізу үшін аккаунт жасаңыз
          </p>
        </div>

        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800">Аккаунт жасау</CardTitle>
            <CardDescription className="text-gray-600">
              Жүйеде тіркелу үшін форманы толтырыңыз
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div>
                <Label htmlFor="name" className="text-gray-700 font-medium">Аты-жөні</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Атыңызды енгізіңіз"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="email@example.com"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-gray-700 font-medium">Құпия сөз</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Кемінде 6 таңба"
                  minLength={6}
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <Label htmlFor="role" className="text-gray-700 font-medium">Рөл</Label>
                <Select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'student' | 'teacher')}
                  required
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                >
                  <option value="student">👨‍🎓 Оқушы</option>
                  <option value="teacher">👨‍🏫 Мұғалім</option>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  Админ рөлі деректер базасында қолмен тағайындалады
                </p>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold py-3 rounded-lg shadow-lg" 
                disabled={loading}
              >
                {loading ? 'Тіркелуде...' : 'Тіркелу'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Аккаунтыңыз бар ма?{' '}
                <Link href="/auth/login" className="font-medium text-green-600 hover:text-green-700 hover:underline">
                  Кіру
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  )
}
