'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileUploadComponent } from '@/components/FileUpload'
import { FileUpload } from '@/lib/storage'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import Link from 'next/link'

interface EditMaterialPageProps {
  params: {
    type: 'labs' | 'steam' | 'teachers'
    id: string
  }
}

export default function EditMaterialPage({ params }: EditMaterialPageProps) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loadingMaterial, setLoadingMaterial] = useState(true)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    external_link: '',
    grade_level: ''
  })
  const [files, setFiles] = useState<FileUpload[]>([])

  const typeLabels = {
    labs: 'Зертханалық жұмыс',
    steam: 'STEAM материал',
    teachers: 'Мұғалімдерге арналған материал'
  }

  const tableNames = {
    labs: 'labs',
    steam: 'steam',
    teachers: 'teachers_materials'
  }

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadMaterial()
    }
  }, [user, params.id])

  const loadMaterial = async () => {
    try {
      const { data, error } = await supabase
        .from(tableNames[params.type])
        .select('*')
        .eq('id', params.id)
        .single()

      if (error) throw error

      setFormData({
        title: data.title || '',
        description: data.description || '',
        image_url: data.image_url || '',
        external_link: data.external_link || '',
        grade_level: data.grade_level?.toString() || ''
      })
      setFiles(data.files || [])
    } catch (error) {
      console.error('Error loading material:', error)
      alert('Материалды жүктеу кезінде қате орын алды')
    } finally {
      setLoadingMaterial(false)
    }
  }

  if (loading || loadingMaterial) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    router.push('/dashboard')
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const { error } = await supabase
        .from(tableNames[params.type])
        .update({
          title: formData.title,
          description: formData.description,
          image_url: formData.image_url || null,
          external_link: formData.external_link || null,
          files: files,
          grade_level: formData.grade_level ? parseInt(formData.grade_level) : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', params.id)

      if (error) throw error

      router.push('/dashboard')
    } catch (error) {
      console.error('Error updating material:', error)
      alert('Материалды жаңарту кезінде қате орын алды')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Бұл материалды жойғыңыз келетініне сенімдісіз бе?')) {
      return
    }

    setDeleting(true)
    try {
      const { error } = await supabase
        .from(tableNames[params.type])
        .delete()
        .eq('id', params.id)

      if (error) throw error

      router.push('/dashboard')
    } catch (error) {
      console.error('Error deleting material:', error)
      alert('Материалды жою кезінде қате орын алды')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center text-green-600 hover:text-green-800 bg-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition-all">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Басқару панеліне оралу
          </Link>
        </div>

        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-800">{typeLabels[params.type]} өзгерту</CardTitle>
            <CardDescription className="text-gray-600">
              Материалда өзгерістер енгізіңіз
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title" className="text-gray-700 font-medium">Атауы *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Атауын енгізіңіз"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-gray-700 font-medium">Сипаттамасы</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Сипаттамасын енгізіңіз"
                  rows={4}
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <Label htmlFor="image_url" className="text-gray-700 font-medium">Сурет сілтемесі</Label>
                <Input
                  id="image_url"
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <Label htmlFor="external_link" className="text-gray-700 font-medium">Сыртқы сілтеме</Label>
                <Input
                  id="external_link"
                  type="url"
                  value={formData.external_link}
                  onChange={(e) => setFormData({ ...formData, external_link: e.target.value })}
                  placeholder="https://example.com"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <Label htmlFor="grade_level" className="text-gray-700 font-medium">Сынып</Label>
                <Select
                  id="grade_level"
                  value={formData.grade_level}
                  onChange={(e) => setFormData({ ...formData, grade_level: e.target.value })}
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                >
                  <option value="">Сыныпты таңдаңыз</option>
                  {[7, 8, 9, 10, 11].map(grade => (
                    <option key={grade} value={grade.toString()}>{grade} сынып</option>
                  ))}
                </Select>
              </div>

              <div>
                <Label className="text-gray-700 font-medium">Жүктеп алу файлдары</Label>
                <FileUploadComponent
                  files={files}
                  onFilesChange={setFiles}
                  folder={params.type}
                />
              </div>

              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="bg-red-500 hover:bg-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {deleting ? 'Жойылуда...' : 'Жою'}
                </Button>

                <div className="flex space-x-4">
                  <Button type="button" variant="outline" asChild className="border-gray-300 text-gray-700 hover:bg-gray-50">
                    <Link href="/dashboard">Болдырмау</Link>
                  </Button>
                  <Button type="submit" disabled={saving} className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600">
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? 'Сақталуда...' : 'Сақтау'}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
