'use client'

import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { Microscope, LogOut, User, Gamepad2, BookOpen, Loader2, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'

interface HeaderProps {
  activeTab?: 'labs' | 'steam' | 'teachers'
  onTabChange?: (tab: 'labs' | 'steam' | 'teachers') => void
}

export default function Header({ 
  activeTab, 
  onTabChange
}: HeaderProps) {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)

  const canAccessTeachersMaterials = user?.role === 'teacher' || user?.role === 'admin'

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSignOut = async () => {
    try {
      setIsLoggingOut(true)
      console.log('🚪 Logout button clicked')
      await signOut()
    } catch (error) {
      console.error('❌ Error during logout:', error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  if (loading) {
    return (
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-xl mr-3">
                  <Microscope className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-800">
                  BioLab
                </h1>
              </div>
              <div className="animate-pulse bg-gray-200 h-8 w-48 rounded"></div>
            </div>
            <div className="animate-pulse bg-gray-200 h-10 w-32 rounded"></div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="bg-gradient-to-r from-white/95 via-blue-50/95 to-indigo-50/95 backdrop-blur-md shadow-xl border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main header row - Logo, Navigation, and User menu */}
        <div className="flex justify-between items-center py-6">
          {/* Left side - Logo */}
          <div className="flex items-center">
            <Link href={user ? '/dashboard' : '/'} className="flex items-center group">
              <div className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 p-3 rounded-2xl mr-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Microscope className="h-7 w-7 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                BioLab
              </h1>
            </Link>
          </div>

          {/* Center - Navigation tabs (only for logged in users) */}
          {user && pathname === '/dashboard' && (
            <div className="flex space-x-2 bg-white/80 backdrop-blur-sm p-2 rounded-2xl shadow-lg border border-white/30">
              <button
                onClick={() => onTabChange?.('labs')}
                className={`flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  activeTab === 'labs'
                    ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg transform scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Microscope className="h-4 w-4 mr-2" />
                Зертханалық жұмыстар
              </button>
              <button
                onClick={() => onTabChange?.('steam')}
                className={`flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  activeTab === 'steam'
                    ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg transform scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Gamepad2 className="h-4 w-4 mr-2" />
                STEAM
              </button>
              {canAccessTeachersMaterials && (
                <button
                  onClick={() => onTabChange?.('teachers')}
                  className={`flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                    activeTab === 'teachers'
                      ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Мұғалімдерге арналған материалдар
                </button>
              )}
            </div>
          )}

          {/* Right side - User menu */}
          <div className="flex items-center">
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-3 text-sm text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-white px-6 py-3 rounded-2xl transition-all duration-300 shadow-lg border border-white/30 hover:shadow-xl"
                >
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-2 rounded-xl">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <span className="font-semibold">{user.name} ({user.role === 'student' ? 'Оқушы' : user.role === 'teacher' ? 'Мұғалім' : 'Админ'})</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/30 py-2 z-50">
                    <button
                      onClick={handleSignOut}
                      disabled={isLoggingOut}
                      className="w-full flex items-center px-6 py-3 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 transition-all duration-300 font-semibold"
                    >
                      {isLoggingOut ? (
                        <Loader2 className="h-4 w-4 mr-3 animate-spin" />
                      ) : (
                        <LogOut className="h-4 w-4 mr-3" />
                      )}
                      {isLoggingOut ? 'Шығуда...' : 'Шығу'}
                    </button>
                  </div>
                )}
              </div>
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
      </div>
    </header>
  )
}
