'use client'

import { useState, useEffect, use, useCallback, useMemo } from 'react'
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
  params: Promise<{
    type: 'labs' | 'steam' | 'teachers'
    id: string
  }>
}

export default function EditMaterialPage({ params }: EditMaterialPageProps) {
  const resolvedParams = use(params)
  const { user, loading } = useAuth()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loadingMaterial, setLoadingMaterial] = useState(true)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    photo_url: '',
    external_link: '',
    theory: '',
    process: '',
    video_file: null as FileUpload | null,
    grade_level: ''
  })
  const [files, setFiles] = useState<FileUpload[]>([])

  const typeLabels = {
    labs: 'Зертханалық жұмыс',
    steam: 'STEAM материал',
    teachers: 'Мұғалімдерге арналған материал'
  }

  const tableNames = useMemo(() => ({
    labs: 'labs',
    steam: 'steam',
    teachers: 'teachers_materials'
  }), [])

  const loadMaterial = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from(tableNames[resolvedParams.type])
        .select('*')
        .eq('id', resolvedParams.id)
        .single()

      if (error) throw error

        setFormData({
          title: data.title || '',
          description: data.description || '',
          photo_url: data.photo_url || '',
          external_link: data.external_link || '',
          theory: data.theory || '',
          process: data.process || '',
          video_file: data.video_file || null,
          grade_level: data.grade_level?.toString() || ''
        })
      setFiles(data.files || [])
    } catch (error) {
      console.error('Error loading material:', error)
      alert('Материалды жүктеу кезінде қате орын алды')
    } finally {
      setLoadingMaterial(false)
    }
  }, [resolvedParams.type, resolvedParams.id, tableNames])

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadMaterial()
    }
  }, [user, resolvedParams.id, loadMaterial])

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
      // Функция для обрезки текста если он слишком длинный
      const truncateText = (text: string, maxLength: number = 1000000) => {
        if (text.length <= maxLength) return text
        console.log(`⚠️ Truncating text from ${text.length} to ${maxLength} characters`)
        return text.substring(0, maxLength) + '... [Текст обрезан]'
      }

      // Проверяем размер текстовых полей
      const textFieldsSize = 
        (formData.title?.length || 0) +
        (formData.description?.length || 0) +
        (formData.theory?.length || 0) +
        (formData.process?.length || 0)
      
      // Проверяем размер файлов
      const totalFileSize = files.reduce((total, file) => total + (file.size || 0), 0)
      const videoFileSize = formData.video_file?.size || 0
      const totalDataSize = textFieldsSize + totalFileSize + videoFileSize
      
      console.log('📝 Text fields size:', textFieldsSize, 'characters')
      console.log('📊 Total data size:', Math.round(totalDataSize / (1024 * 1024)), 'MB')
      
      // Проверяем лимиты для каждого поля отдельно
      if ((formData.title?.length || 0) > 5000) {
        throw new Error('Заголовок слишком длинный. Максимальный размер: 5000 символов.')
      }
      
      if ((formData.description?.length || 0) > 500000) {
        throw new Error('Описание слишком длинное. Максимальный размер: 500000 символов.')
      }
      
      if ((formData.theory?.length || 0) > 25000000) {
        throw new Error('Теория слишком длинная. Максимальный размер: 25MB (25,000,000 символов).')
      }
      
      if ((formData.process?.length || 0) > 25000000) {
        throw new Error('Жұмыс барысы слишком длинный. Максимальный размер: 25MB (25,000,000 символов).')
      }
      
      // Валидация URL для external_link
      if (formData.external_link && formData.external_link.trim()) {
        try {
          new URL(formData.external_link.trim())
        } catch {
          throw new Error('Некорректный URL в поле "Сыртқы сілтеме". Введите правильный URL (например: https://example.com)')
        }
      }
      
      if (totalFileSize + videoFileSize > 2 * 1024 * 1024 * 1024) { // 2GB для файлов
        throw new Error('Общий размер файлов слишком большой. Максимальный размер: 2GB')
      }

      const updateData: Record<string, unknown> = {
        title: truncateText(formData.title, 5000), // Ограничиваем заголовок до 5KB
        description: truncateText(formData.description, 500000), // Описание до 500KB
        photo_url: formData.photo_url || '',
        external_link: formData.external_link && formData.external_link.trim() ? formData.external_link.trim() : null,
        files: files,
        grade_level: formData.grade_level ? parseInt(formData.grade_level) : null,
        updated_at: new Date().toISOString()
      }

      // Add additional fields for labs (optional - won't cause errors if columns don't exist)
      if (resolvedParams.type === 'labs') {
        // Try to add these fields, but don't fail if they don't exist in database
        try {
          // Обрезаем большие тексты для theory и process
          updateData.theory = truncateText(formData.theory || '', 25000000) // Теория до 25MB
          updateData.process = truncateText(formData.process || '', 25000000) // Процесс до 25MB
          if (formData.video_file) {
            updateData.video_file = formData.video_file
          }
        } catch (error) {
          console.log('Additional fields not available in database yet:', error)
        }
      }

      const { error } = await supabase
        .from(tableNames[resolvedParams.type])
        .update(updateData)
        .eq('id', resolvedParams.id)

      if (error) throw error

      // Показываем сообщение об успехе
      alert('Материал сәтті жаңартылды!')
      
      // Отправляем событие об обновлении материалов с небольшой задержкой
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('materialsUpdated'))
      }, 100)
      
      // Перенаправляем на dashboard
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
        .from(tableNames[resolvedParams.type])
        .delete()
        .eq('id', resolvedParams.id)

      if (error) throw error

      // Показываем сообщение об успехе
      alert('Материал сәтті жаңартылды!')
      
      // Отправляем событие об обновлении материалов с небольшой задержкой
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('materialsUpdated'))
      }, 100)
      
      // Перенаправляем на dashboard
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
            <CardTitle className="text-2xl font-bold text-gray-800">{typeLabels[resolvedParams.type]} өзгерту</CardTitle>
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
                <Label htmlFor="photo_url" className="text-gray-700 font-medium">Фото сілтемесі</Label>
                <Input
                  id="photo_url"
                  type="url"
                  value={formData.photo_url}
                  onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Фото сілтемесін кірістіріңіз (мысалы: Google Drive, Imgur, т.б.)
                </p>
              </div>

              <div>
                <Label htmlFor="external_link" className="text-gray-700 font-medium">Сыртқы сілтеме</Label>
                <Input
                  id="external_link"
                  type="url"
                  value={formData.external_link || ''}
                  onChange={(e) => setFormData({ ...formData, external_link: e.target.value })}
                  placeholder="https://example.com"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Сыртқы сілтемені кірістіріңіз (мысалы: веб-сайт, ресурс, т.б.)
                </p>
              </div>

              {/* Additional fields for labs */}
              {resolvedParams.type === 'labs' && (
                <>
                  <div>
                    <Label htmlFor="theory" className="text-gray-700 font-medium">Теория</Label>
                    <Textarea
                      id="theory"
                      value={formData.theory}
                      onChange={(e) => setFormData({ ...formData, theory: e.target.value })}
                      placeholder="Теориялық бөлімді енгізіңіз (переносы строк және табуляция қолдауымен)"
                      rows={6}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <Label htmlFor="process" className="text-gray-700 font-medium">Жұмыс барысы</Label>
                    <Textarea
                      id="process"
                      value={formData.process}
                      onChange={(e) => setFormData({ ...formData, process: e.target.value })}
                      placeholder="Жұмыс барысын енгізіңіз (переносы строк және табуляция қолдауымен)"
                      rows={6}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-700 font-medium">Видео файлы</Label>
                    <FileUploadComponent
                      files={formData.video_file ? [formData.video_file] : []}
                      onFilesChange={(files) => setFormData({ ...formData, video_file: files[0] || null })}
                      folder="videos"
                      accept="video/*"
                      maxFiles={1}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Видео файлын жүктеңіз (MP4, AVI, MOV, т.б.)
                    </p>
                  </div>
                </>
              )}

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
                  folder={resolvedParams.type}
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
