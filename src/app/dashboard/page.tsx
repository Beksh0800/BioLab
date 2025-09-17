'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Search, Microscope } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'

interface Material {
  id: string
  title: string
  description: string
  photo_url?: string
  external_link?: string
  files: { name: string; url: string }[]
  theory?: string
  process?: string
  video_file?: { name: string; url: string }
  grade_level?: number
  created_at: string
}

export default function Dashboard() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGrade, setSelectedGrade] = useState('')
  const [activeTab, setActiveTab] = useState<'labs' | 'steam' | 'teachers'>('labs')
  const [materials, setMaterials] = useState<Material[]>([])
  const [loadingMaterials, setLoadingMaterials] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadMaterials()
    }
  }, [user, activeTab])

  // Простая система обновления материалов
  useEffect(() => {
    const handleCustomEvent = () => {
      console.log('Custom event received, reloading materials...')
      // Проверяем, что пользователь все еще аутентифицирован
      if (user) {
        // Добавляем небольшую задержку для стабилизации состояния
        setTimeout(() => {
          loadMaterials()
        }, 50)
      } else {
        console.log('⚠️ User not authenticated, skipping materials reload')
      }
    }

    // Слушаем custom event для обновления в той же вкладке
    window.addEventListener('materialsUpdated', handleCustomEvent)

    return () => {
      window.removeEventListener('materialsUpdated', handleCustomEvent)
    }
  }, [user]) // Добавляем user в зависимости

  // Функция для обновления списка материалов (вызывается из дочерних компонентов)
  const refreshMaterials = () => {
    loadMaterials()
  }

  const loadMaterials = async () => {
    setLoadingMaterials(true)
    try {
      // Проверяем, что пользователь все еще аутентифицирован
      if (!user) {
        console.log('⚠️ No user found during loadMaterials, skipping...')
        return
      }
      
      let tableName = ''
      switch (activeTab) {
        case 'labs':
          tableName = 'labs'
          break
        case 'steam':
          tableName = 'steam'
          break
        case 'teachers':
          tableName = 'teachers_materials'
          break
      }

      console.log('📚 Loading materials from table:', tableName, 'for user:', user.id)

      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setMaterials(data || [])
      console.log('✅ Materials loaded successfully:', data?.length || 0, 'items')
    } catch (error) {
      console.error('❌ Error loading materials:', error)
    } finally {
      setLoadingMaterials(false)
    }
  }

  const filteredMaterials = materials.filter(material => {
    const matchesSearch = material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         material.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGrade = !selectedGrade || material.grade_level?.toString() === selectedGrade
    return matchesSearch && matchesGrade
  })

  const canAccessTeachersMaterials = useMemo(() => 
    user?.role === 'teacher' || user?.role === 'admin', 
    [user?.role]
  )
  
  const isAdmin = useMemo(() => 
    user?.role === 'admin', 
    [user?.role]
  )
  
  // Упрощенная отладка
  console.log('👤 Dashboard - User:', user?.email, 'Role:', user?.role, 'IsAdmin:', isAdmin)
  console.log('📊 Materials:', materials.length, 'Filtered:', filteredMaterials.length, 'Tab:', activeTab)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  // Если пользователь не аутентифицирован, показываем страницу входа
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Вход в систему</h1>
          <p className="text-gray-600 mb-6">Для доступа к материалам необходимо войти в систему</p>
          <div className="space-y-3">
            <a 
              href="/auth/login" 
              className="block bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
            >
              Войти
            </a>
            <a 
              href="/auth/register" 
              className="block bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Зарегистрироваться
            </a>
            <a 
              href="/debug-auth" 
              className="block bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Debug Auth
            </a>
          </div>
        </div>
      </div>
    )
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header 
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Биология виртуалды зертханасы
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Интерактивті материалдар, тәжірибелер және зерттеулер арқылы биологияны тереңірек түсініңіз
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Search Bar */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-500 h-5 w-5" />
                  <Input
                    placeholder="Материалдарды іздеу..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 pr-4 py-4 h-14 text-base border-0 bg-gradient-to-r from-blue-50 to-indigo-50 focus:from-blue-100 focus:to-indigo-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent rounded-2xl transition-all duration-300 shadow-inner"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Grade Filter */}
              <div className="lg:w-64">
                <div className="relative">
                  <Select 
                    value={selectedGrade} 
                    onChange={(e) => setSelectedGrade(e.target.value)} 
                    className="w-full h-14 text-base border-0 bg-gradient-to-r from-purple-50 to-pink-50 focus:from-purple-100 focus:to-pink-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent rounded-2xl transition-all duration-300 shadow-inner appearance-none cursor-pointer"
                  >
                    <option value="">Барлық сыныптар</option>
                    {[7, 8, 9, 10, 11].map(grade => (
                      <option key={grade} value={grade.toString()}>{grade} сынып</option>
                    ))}
                  </Select>
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Search Results Info */}
            {searchTerm && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700">
                  <span className="font-medium">{filteredMaterials.length}</span> материал табылды "{searchTerm}" сөзі бойынша
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">
                    Материалды басқару
                  </h3>
                  <p className="text-sm text-gray-600">
                    Жаңа материал қосу немесе бар материалдарды басқару
                  </p>
                </div>
                <Button asChild className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 shadow-lg hover:shadow-xl transition-all duration-200 px-6 py-3 h-12 text-base font-medium">
                  <Link href={`/admin/${activeTab}/new`}>
                    <Plus className="h-5 w-5 mr-2" />
                    Материал қосу
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Materials Grid */}
        {loadingMaterials ? (
          <div className="flex justify-center py-16">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 p-8">
              <div className="flex items-center space-x-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                <span className="text-gray-600 font-medium">Материалдар жүктелуде...</span>
              </div>
            </div>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 p-12 text-center">
            <div className="text-gray-400 mb-6">
              <Microscope className="h-20 w-20 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Материалдар табылмады
            </h3>
            <p className="text-gray-500 text-lg mb-6">
              {searchTerm || selectedGrade 
                ? 'Сіздің сүзгі шарттарыңыз бойынша материалдар табылмады'
                : 'Әлі материалдар қосылмаған'
              }
            </p>
            {isAdmin && (
              <Button asChild className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600">
                <Link href={`/admin/${activeTab}/new`}>
                  <Plus className="h-5 w-5 mr-2" />
                  Бірінші материалды қосу
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                isAdmin={isAdmin}
                type={activeTab}
                onDelete={loadMaterials}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Отдельный компонент для кнопок админа
function AdminButtons({ material, type, onDelete, isAdmin }: { material: Material, type: string, onDelete: () => void, isAdmin: boolean }) {
  const handleDelete = async (id: string) => {
    try {
      const tableNames = {
        labs: 'labs',
        steam: 'steam',
        teachers: 'teachers_materials'
      }

      const { error } = await supabase
        .from(tableNames[type as keyof typeof tableNames])
        .delete()
        .eq('id', id)

      if (error) throw error

      // Refresh the materials list
      onDelete()
    } catch (error) {
      console.error('Error deleting material:', error)
      alert('Материалды жою кезінде қате орын алды')
    }
  }

  // Показываем кнопки только для админов
  if (!isAdmin) {
    return null
  }

  return (
    <div className="absolute top-3 right-3 flex gap-2 z-10" onClick={(e) => e.stopPropagation()}>
      <Button 
        size="sm" 
        variant="outline" 
        asChild 
        className="h-8 w-8 p-0 border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 bg-white/90 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-200"
      >
        <Link href={`/admin/${type}/${material.id}/edit`}>
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </Link>
      </Button>
      <Button 
        size="sm" 
        variant="destructive" 
        className="h-8 w-8 p-0 bg-red-500/90 hover:bg-red-600 hover:shadow-xl transition-all duration-200 shadow-lg"
        onClick={(e) => {
          e.stopPropagation()
          if (confirm('Материалды жоюға сенімдісіз бе?')) {
            handleDelete(material.id)
          }
        }}
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </Button>
    </div>
  )
}

function MaterialCard({ 
  material, 
  isAdmin, 
  type,
  onDelete
}: { 
  material: Material
  isAdmin: boolean
  type: string
  onDelete: () => void
}) {
  const router = useRouter()
  
  // Упрощенная отладка
  console.log('🎴 MaterialCard - isAdmin:', isAdmin, 'material.id:', material.id, 'type:', type)
  
  const handleCardClick = () => {
    if (type === 'labs') {
      router.push(`/labs/${material.id}`)
    }
  }

  // handleDelete теперь в AdminButtons компоненте

  return (
    <Card 
      className={`relative hover:shadow-2xl transition-all duration-500 border-0 bg-white/90 backdrop-blur-sm group overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl ${
        type === 'labs' ? 'cursor-pointer hover:scale-[1.03] hover:border-blue-200 border-2 border-transparent hover:border-blue-200' : 'border-2 border-transparent hover:border-gray-200'
      }`}
      onClick={type === 'labs' ? handleCardClick : undefined}
    >
      <CardHeader>
        {material.photo_url && (
          <div className="aspect-video bg-gradient-to-br from-blue-100 via-purple-100 to-indigo-100 rounded-2xl mb-6 overflow-hidden group-hover:scale-105 transition-transform duration-500 shadow-xl">
            <img
              src={material.photo_url}
              alt={material.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <CardTitle className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 group-hover:from-blue-600 group-hover:to-purple-600 bg-clip-text text-transparent transition-all duration-300 break-words overflow-hidden mb-3">
          <div className="truncate" title={material.title}>
            {material.title}
          </div>
        </CardTitle>
        <CardDescription className="text-gray-600 break-words overflow-hidden leading-relaxed">
          <div className="line-clamp-3 text-sm" title={material.description}>
            {material.description}
          </div>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {material.grade_level && (
            <div className="text-sm text-green-700 bg-green-100 px-3 py-1 rounded-full w-fit font-medium">
              {material.grade_level} сынып
            </div>
          )}

          {/* Для labs показываем только фото, название и класс - остальное скрываем */}
          {type === 'labs' ? (
            // Для labs показываем только базовую информацию
            <div className="text-center py-6">
              <div className="inline-flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-4 py-2 rounded-full">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Толық ақпаратты көру үшін карточканы басыңыз
              </div>
            </div>
          ) : (
            // Для других типов показываем все данные
            <>
              {material.video_file && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Видео:</p>
                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                    <video
                      src={material.video_file.url}
                      controls
                      preload="metadata"
                      className="w-full h-full object-cover"
                      title={material.video_file.name}
                    >
                      Сіздің браузеріңіз видео тегін қолдамайды.
                    </video>
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    🎥 {material.video_file.name}
                  </div>
                </div>
              )}

              {material.files && material.files.length > 0 && (
                <div className="space-y-2">
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {material.files.map((file: { name: string; url: string }, index: number) => (
                      <a
                        key={index}
                        href={file.url}
                        download={file.name}
                        className="flex items-center text-sm bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 text-green-700 hover:text-green-800 px-4 py-3 rounded-xl transition-all duration-300 border border-green-200 hover:border-green-300 shadow-sm hover:shadow-md group"
                        title={file.name}
                      >
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-2 rounded-lg mr-3 group-hover:scale-110 transition-transform duration-300">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <span className="truncate min-w-0 font-medium">{file.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* External Link */}
              {material.external_link && (
                <div className="mt-4">
                  <a
                    href={material.external_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Сыртқы сілтеме
                  </a>
                </div>
              )}

            </>
          )}


          {/* Кнопки админа - используем отдельный компонент */}
          <AdminButtons material={material} type={type} onDelete={onDelete} isAdmin={isAdmin} />
        </div>
      </CardContent>
    </Card>
  )
}
