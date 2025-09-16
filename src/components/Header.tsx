'use client'

import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Microscope, LogOut, User, Gamepad2, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'

interface HeaderProps {
  activeTab?: string
  onTabChange?: (tab: string) => void
}

export default function Header({ 
  activeTab, 
  onTabChange
}: HeaderProps) {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const canAccessTeachersMaterials = user?.role === 'teacher' || user?.role === 'admin'

  if (loading) {
    return (
      <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-xl mr-4">
                <Microscope className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Биология виртуалды зертханасы
              </h1>
            </div>
            <div className="animate-pulse bg-gray-200 h-10 w-32 rounded"></div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-green-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top row - Logo and User info */}
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <Link href={user ? '/dashboard' : '/'} className="flex items-center">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-xl mr-4">
                <Microscope className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Биология виртуалды зертханасы
              </h1>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="flex items-center space-x-2 text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">
                  <User className="h-4 w-4" />
                  <span>{user.name} ({user.role === 'student' ? 'Оқушы' : user.role === 'teacher' ? 'Мұғалім' : 'Админ'})</span>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    console.log('🚪 Logout button clicked')
                    signOut()
                  }} 
                  className="border-red-300 text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Шығу
                </Button>
              </>
            ) : (
              <div className="flex space-x-4">
                <Link href="/auth/login">
                  <Button variant="outline" className="border-green-300 text-green-700 hover:bg-green-50">
                    Кіру
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600">
                    Тіркелу
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Bottom row - Tabs (only for logged in users) */}
        {user && pathname === '/dashboard' && (
          <div className="border-t border-gray-200 pt-4 pb-4">
            <div className="flex justify-center">
              {/* Tabs */}
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => onTabChange?.('labs')}
                  className={`flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'labs'
                      ? 'bg-white text-green-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Microscope className="h-4 w-4 mr-2" />
                  Зертханалық жұмыстар
                </button>
                <button
                  onClick={() => onTabChange?.('steam')}
                  className={`flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'steam'
                      ? 'bg-white text-green-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Gamepad2 className="h-4 w-4 mr-2" />
                  STEAM
                </button>
                {canAccessTeachersMaterials && (
                  <button
                    onClick={() => onTabChange?.('teachers')}
                    className={`flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'teachers'
                        ? 'bg-white text-green-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Мұғалімдерге арналған материалдар
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
