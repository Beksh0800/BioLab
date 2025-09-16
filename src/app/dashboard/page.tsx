'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Search } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'

interface Material {
  id: string
  title: string
  description: string
  image_url?: string
  external_link?: string
  files: any[]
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

  const loadMaterials = async () => {
    setLoadingMaterials(true)
    try {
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

      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setMaterials(data || [])
    } catch (error) {
      console.error('Error loading materials:', error)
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

  const canAccessTeachersMaterials = user?.role === 'teacher' || user?.role === 'admin'
  const isAdmin = user?.role === 'admin'

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <Header 
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Материалдарды іздеу..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>
            </div>
            <Select value={selectedGrade} onChange={(e) => setSelectedGrade(e.target.value)} className="border-gray-300 focus:border-green-500 focus:ring-green-500">
              <option value="">Барлық сыныптар</option>
              {[7, 8, 9, 10, 11].map(grade => (
                <option key={grade} value={grade.toString()}>{grade} сынып</option>
              ))}
            </Select>
          </div>
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="mb-6">
            <Button asChild className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600">
              <Link href={`/admin/${activeTab}/new`}>
                <Plus className="h-4 w-4 mr-2" />
                Материал қосу
              </Link>
            </Button>
          </div>
        )}

        {/* Materials Grid */}
        {loadingMaterials ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                isAdmin={isAdmin}
                type={activeTab}
              />
            ))}
          </div>
        )}

        {filteredMaterials.length === 0 && !loadingMaterials && (
          <div className="text-center py-12">
            <p className="text-gray-500">Материалдар табылмады</p>
          </div>
        )}
      </div>
    </div>
  )
}

function MaterialCard({ 
  material, 
  isAdmin, 
  type 
}: { 
  material: Material
  isAdmin: boolean
  type: string
}) {
  return (
    <Card className="hover:shadow-xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm group">
      <CardHeader>
        {material.image_url && (
          <div className="aspect-video bg-gray-100 rounded-lg mb-4 overflow-hidden group-hover:scale-105 transition-transform duration-300">
            <img
              src={material.image_url}
              alt={material.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <CardTitle className="text-lg font-bold text-gray-800 group-hover:text-green-600 transition-colors break-words">
          {material.title}
        </CardTitle>
        <CardDescription className="line-clamp-3 text-gray-600 break-words">
          {material.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {material.grade_level && (
            <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full w-fit">
              Сынып: {material.grade_level}
            </div>
          )}

          {material.files && material.files.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Жүктеп алу файлдары:</p>
              <div className="space-y-1">
                {material.files.map((file: any, index: number) => (
                  <a
                    key={index}
                    href={file.url}
                    download={file.name}
                    className="flex items-center text-sm text-green-600 hover:text-green-800 hover:bg-green-50 px-2 py-1 rounded transition-colors"
                  >
                    <span className="mr-2 flex-shrink-0">📎</span>
                    <span className="truncate">{file.name}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {material.external_link && (
            <a
              href={material.external_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm text-green-600 hover:text-green-800 hover:bg-green-50 px-2 py-1 rounded transition-colors"
            >
              Сыртқы сілтеме →
            </a>
          )}

          {isAdmin && (
            <div className="flex space-x-2 pt-2">
              <Button size="sm" variant="outline" asChild className="border-gray-300 text-gray-700 hover:bg-gray-50">
                <Link href={`/admin/${type}/${material.id}/edit`}>
                  Өзгерту
                </Link>
              </Button>
              <Button size="sm" variant="destructive" className="bg-red-500 hover:bg-red-600">
                Жою
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
