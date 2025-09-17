'use client'

import { useState, use, useEffect } from 'react'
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
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

interface NewMaterialPageProps {
  params: Promise<{
    type: 'labs' | 'steam' | 'teachers'
  }>
}

export default function NewMaterialPage({ params }: NewMaterialPageProps) {
  const resolvedParams = use(params)
  const { user, loading } = useAuth()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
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

  // Сбрасываем состояние формы при загрузке страницы
  useEffect(() => {
    console.log('🔄 Page loaded, resetting form state...')
    setFormData({
      title: '',
      description: '',
      photo_url: '',
      external_link: '',
      theory: '',
      process: '',
      video_file: null,
      grade_level: ''
    })
    setFiles([])
    setSaving(false)
    console.log('✅ Form state reset on page load')
  }, [resolvedParams.type])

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

  if (loading) {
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
    console.log('🚀 Starting form submission...')
    console.log('📋 Form data before validation:', formData)
    console.log('📁 Files before validation:', files)
    setSaving(true)
    setUploadProgress(0)
    
    // Симуляция прогресса
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 95) return prev
        return prev + Math.random() * 5
      })
    }, 1000)

    // Добавляем таймаут для предотвращения бесконечной загрузки
    // Увеличиваем таймаут в зависимости от размера данных (текст + файлы)
    const textSize = (formData.title?.length || 0) + (formData.description?.length || 0) + 
                    (formData.theory?.length || 0) + (formData.process?.length || 0)
    const totalFileSize = files.reduce((total, file) => total + (file.size || 0), 0)
    const videoFileSize = formData.video_file?.size || 0
    const totalDataSize = textSize + totalFileSize + videoFileSize
    
        // Рассчитываем таймаут на основе общего размера данных
        let timeoutDuration = 1200000 // 20 минут по умолчанию
        
        if (totalDataSize > 1024 * 1024 * 1024) { // 1GB+
          timeoutDuration = 7200000 // 120 минут для огромных данных
        } else if (totalDataSize > 500 * 1024 * 1024) { // 500MB+
          timeoutDuration = 5400000 // 90 минут для очень больших данных
        } else if (totalDataSize > 100 * 1024 * 1024) { // 100MB+
          timeoutDuration = 3600000 // 60 минут для больших данных
        } else if (totalDataSize > 50 * 1024 * 1024) { // 50MB+
          timeoutDuration = 1800000 // 30 минут для средних данных
        } else if (totalDataSize > 10 * 1024 * 1024) { // 10MB+
          timeoutDuration = 1200000 // 20 минут для небольших данных
        }
    
    const timeoutId = setTimeout(() => {
      console.error('⏰ Form submission timeout!')
      setSaving(false)
      const totalSizeMB = Math.round(totalDataSize / (1024 * 1024))
      alert(`Операция заняла слишком много времени. Возможно, данные слишком большие (${totalSizeMB}MB общий размер). Попробуйте еще раз с меньшими файлами или текстом.`)
    }, timeoutDuration)
    
    console.log('⏰ Timeout set to:', timeoutDuration / 1000, 'seconds for total data size:', Math.round(totalDataSize / (1024 * 1024)), 'MB')
    console.log('📊 Total data breakdown:')
    console.log('  📝 Text size:', Math.round(textSize / 1024), 'KB')
    console.log('  📁 Files size:', Math.round(totalFileSize / (1024 * 1024)), 'MB')
    console.log('  🎥 Video size:', Math.round(videoFileSize / (1024 * 1024)), 'MB')
    console.log('  📊 Total size:', Math.round(totalDataSize / (1024 * 1024)), 'MB')
    console.log('🚀 Starting form submission process...')

    try {
      console.log('📋 Form data:', formData)
      console.log('📁 Files:', files)
      console.log('🏷️ Type:', resolvedParams.type)

      // Валидация обязательных полей
      console.log('🔍 Validating form data...')
      console.log('📝 Title:', formData.title, 'Empty:', !formData.title || formData.title.trim() === '')
      console.log('📝 Description:', formData.description, 'Empty:', !formData.description || formData.description.trim() === '')
      
      if (!formData.title || formData.title.trim() === '') {
        console.error('❌ Title validation failed')
        throw new Error('Атауы толтырылуы керек')
      }
      if (!formData.description || formData.description.trim() === '') {
        console.error('❌ Description validation failed')
        throw new Error('Сипаттамасы толтырылуы керек')
      }
      
      console.log('✅ Validation passed')

      // Проверяем размер файлов
      const totalFileSize = files.reduce((total, file) => total + (file.size || 0), 0)
      const videoFileSize = formData.video_file?.size || 0
      const totalSize = totalFileSize + videoFileSize
      
      console.log('📊 File size check:')
      console.log('📁 Files size:', totalFileSize, 'bytes')
      console.log('🎥 Video size:', videoFileSize, 'bytes')
      console.log('📊 Total size:', totalSize, 'bytes')
      
      // Проверяем размер текстовых полей
      const textFieldsSize = 
        (formData.title?.length || 0) +
        (formData.description?.length || 0) +
        (formData.theory?.length || 0) +
        (formData.process?.length || 0)
      
      console.log('📝 Text fields size:', textFieldsSize, 'characters')
      console.log('📝 Theory length:', formData.theory?.length || 0, 'characters')
      console.log('📝 Process length:', formData.process?.length || 0, 'characters')
      console.log('📝 Title length:', formData.title?.length || 0, 'characters')
      console.log('📝 Description length:', formData.description?.length || 0, 'characters')
      
        // Предупреждаем пользователя о больших данных (текст + файлы)
        const totalDataSizeMB = Math.round(totalDataSize / (1024 * 1024))
        
        if (totalDataSizeMB > 1000) { // 1GB+
          console.log('⚠️ Enormous data detected, this will take significantly longer to process')
          setUploadProgress(2) // Показываем, что началась обработка
        } else if (totalDataSizeMB > 500) { // 500MB+
          console.log('⚠️ Huge data detected, this will take significantly longer to process')
          setUploadProgress(3) // Показываем, что началась обработка
        } else if (totalDataSizeMB > 100) { // 100MB+
          console.log('⚠️ Very large data detected, this may take much longer to process')
          setUploadProgress(5) // Показываем, что началась обработка
        } else if (totalDataSizeMB > 50) { // 50MB+
          console.log('⚠️ Large data detected, this may take longer to process')
          setUploadProgress(10) // Показываем, что началась обработка
        } else if (totalDataSizeMB > 10) { // 10MB+
          console.log('⚠️ Medium data detected, this may take a bit longer to process')
          setUploadProgress(15) // Показываем, что началась обработка
        }
      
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
      
      if (totalSize > 2 * 1024 * 1024 * 1024) { // 2GB для файлов
        throw new Error('Общий размер файлов слишком большой. Максимальный размер: 2GB')
      }

      // Функция для обрезки текста если он слишком длинный
      const truncateText = (text: string, maxLength: number = 1000000) => {
        if (text.length <= maxLength) return text
        console.log(`⚠️ Truncating text from ${text.length} to ${maxLength} characters`)
        return text.substring(0, maxLength) + '... [Текст обрезан]'
      }

      const insertData: Record<string, unknown> = {
        title: truncateText(formData.title.trim(), 5000), // Ограничиваем заголовок до 5KB
        description: truncateText(formData.description.trim(), 500000), // Описание до 500KB
        photo_url: formData.photo_url && formData.photo_url.trim() ? formData.photo_url.trim() : '',
        external_link: formData.external_link && formData.external_link.trim() ? formData.external_link.trim() : null,
        files: files,
        grade_level: formData.grade_level ? parseInt(formData.grade_level) : null
      }


      console.log('📊 Base insert data:', insertData)

      // Add additional fields for labs (optional - won't cause errors if columns don't exist)
      if (resolvedParams.type === 'labs') {
        console.log('🔬 Adding labs fields...')
        console.log('📝 Theory:', formData.theory)
        console.log('📝 Process:', formData.process)
        console.log('🎥 Video file:', formData.video_file)
        
        // Try to add these fields, but don't fail if they don't exist in database
        try {
          // Добавляем поля даже если они пустые, но не null
          // Обрезаем большие тексты для theory и process
          insertData.theory = truncateText(formData.theory || '', 25000000) // Теория до 25MB
          insertData.process = truncateText(formData.process || '', 25000000) // Процесс до 25MB
          
          if (formData.video_file) {
            insertData.video_file = formData.video_file
            console.log('✅ Added video_file field:', formData.video_file)
          } else {
            insertData.video_file = null
          }
          
          console.log('✅ Added theory field:', insertData.theory)
          console.log('✅ Added process field:', insertData.process)
        } catch (error) {
          console.log('⚠️ Additional fields not available in database yet:', error)
        }
      }

      console.log('📊 Final insert data:', insertData)
      console.log('🗄️ Inserting into table:', tableNames[resolvedParams.type])
      console.log('📊 Insert data size:', JSON.stringify(insertData).length, 'characters')
      console.log('📊 Theory field size:', insertData.theory?.length || 0, 'characters')
      console.log('📊 Process field size:', insertData.process?.length || 0, 'characters')
      console.log('📤 Supabase insert data size:', JSON.stringify(insertData).length, 'characters')
      console.log('📤 Theory field size in JSON:', JSON.stringify(insertData.theory || '').length, 'characters')
      console.log('📤 Process field size in JSON:', JSON.stringify(insertData.process || '').length, 'characters')
      console.log('📤 Video file size in JSON:', JSON.stringify(insertData.video_file || '').length, 'characters')

      console.log('🚀 Starting Supabase insert...')
      setUploadProgress(85) // Показываем, что началась вставка в БД
      const startTime = Date.now()
      
      // Простая вставка всех данных за один раз
      console.log('🚀 Inserting material into database...')
      setUploadProgress(90)
      
      const { data, error } = await supabase
        .from(tableNames[resolvedParams.type])
        .insert([insertData])
        .select()
        .single()
      
      const endTime = Date.now()
      console.log('⏱️ Total Supabase operation took:', endTime - startTime, 'ms')

      if (error) {
        console.error('❌ Supabase error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        })
        console.error('❌ Full error object:', error)
        
        // Если ошибка связана с размером данных, предлагаем решение
        if (error.message?.includes('too large') || error.message?.includes('size') || error.message?.includes('limit')) {
          throw new Error(`Данные слишком большие для загрузки. Попробуйте уменьшить размер текста или файлов. Ошибка: ${error.message}`)
        }
        
        throw error
      }

      console.log('✅ Material created successfully:', data)
      
      // Устанавливаем прогресс в 100%
      setUploadProgress(100)
      
      // Небольшая задержка чтобы показать 100%
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Показываем сообщение об успехе
      alert('Материал сәтті жасалды!')
      
      // Сбрасываем состояние формы
      console.log('🔄 Resetting form state...')
      setFormData({
        title: '',
        description: '',
        theory: '',
        process: '',
        video_file: null,
        grade_level: ''
      })
      setFiles([])
      console.log('✅ Form state reset complete')
      
      // Отправляем событие об обновлении материалов с небольшой задержкой
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('materialsUpdated'))
      }, 100)
      
      // Перенаправляем на dashboard
      router.push('/dashboard')
    } catch (error) {
      console.error('❌ Error creating material:', error)
      const errorMessage = error instanceof Error ? error.message : 'Материал жасау кезінде қате орын алды'
      alert(`Қате: ${errorMessage}`)
    } finally {
      console.log('🏁 Form submission finished, setting saving to false')
      clearTimeout(timeoutId)
      clearInterval(progressInterval)
      setSaving(false)
      setUploadProgress(0)
      
      // Дополнительная проверка - если форма не была успешно отправлена, сбрасываем состояние
      if (saving) {
        console.log('🔄 Additional form state reset in finally block')
        setFormData({
          title: '',
          description: '',
          photo_url: '',
          external_link: '',
          theory: '',
          process: '',
          video_file: null,
          grade_level: ''
        })
        setFiles([])
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-blue-600 hover:text-blue-800 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-blue-200 hover:border-blue-300">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Басқару панеліне оралу
          </Link>
        </div>

        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              {typeLabels[resolvedParams.type]} жасау
            </CardTitle>
            <CardDescription className="text-lg text-gray-600">
              Жаңа материал жасау үшін форманы толтырыңыз
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title" className="text-gray-700 font-semibold text-lg mb-3 block">📝 Атауы *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Атауын енгізіңіз"
                  className="h-12 border-0 bg-gradient-to-r from-blue-50 to-indigo-50 focus:from-blue-100 focus:to-indigo-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent rounded-2xl transition-all duration-300 shadow-inner"
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-gray-700 font-semibold text-lg mb-3 block">📄 Сипаттамасы</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Сипаттамасын енгізіңіз"
                  rows={4}
                  className="border-0 bg-gradient-to-r from-purple-50 to-pink-50 focus:from-purple-100 focus:to-pink-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent rounded-2xl transition-all duration-300 shadow-inner"
                />
              </div>

              <div>
                <Label htmlFor="photo_url" className="text-gray-700 font-semibold text-lg mb-3 block">🖼️ Фото сілтемесі</Label>
                <Input
                  id="photo_url"
                  type="url"
                  value={formData.photo_url}
                  onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                  className="h-12 border-0 bg-gradient-to-r from-green-50 to-emerald-50 focus:from-green-100 focus:to-emerald-100 focus:ring-2 focus:ring-green-500 focus:border-transparent rounded-2xl transition-all duration-300 shadow-inner"
                />
                <p className="text-sm text-gray-500 mt-2 ml-1">
                  Фото сілтемесін кірістіріңіз (мысалы: Google Drive, Imgur, т.б.)
                </p>
              </div>

              <div>
                <Label htmlFor="external_link" className="text-gray-700 font-semibold text-lg mb-3 block">🔗 Сыртқы сілтеме</Label>
                <Input
                  id="external_link"
                  type="url"
                  value={formData.external_link || ''}
                  onChange={(e) => setFormData({ ...formData, external_link: e.target.value })}
                  placeholder="https://example.com"
                  className="h-12 border-0 bg-gradient-to-r from-orange-50 to-red-50 focus:from-orange-100 focus:to-red-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent rounded-2xl transition-all duration-300 shadow-inner"
                />
                <p className="text-sm text-gray-500 mt-2 ml-1">
                  Сыртқы сілтемені кірістіріңіз (мысалы: веб-сайт, ресурс, т.б.)
                </p>
              </div>


              {/* Additional fields for labs */}
              {resolvedParams.type === 'labs' && (
                <>
                  <div>
                    <Label htmlFor="theory" className="text-gray-700 font-medium">
                      Теория 
                      <span className="text-sm text-gray-500 ml-2">
                        ({formData.theory?.length || 0} символов)
                      </span>
                    </Label>
                    <Textarea
                      id="theory"
                      value={formData.theory}
                      onChange={(e) => setFormData({ ...formData, theory: e.target.value })}
                      placeholder="Теориялық бөлімді енгізіңіз (переносы строк және табуляция қолдауымен)"
                      rows={6}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                    {(formData.theory?.length || 0) > 5000000 && (
                      <p className="text-sm text-orange-600 mt-1">
                        ⚠️ Текст будет обрезан до 5MB ({(formData.theory?.length || 0).toLocaleString()} символов)
                      </p>
                    )}
                    {(formData.theory?.length || 0) > 2000000 && (formData.theory?.length || 0) <= 5000000 && (
                      <p className="text-sm text-yellow-600 mt-1">
                        ℹ️ Очень большой текст - обработка может занять значительно больше времени
                      </p>
                    )}
                    {(formData.theory?.length || 0) > 1000000 && (formData.theory?.length || 0) <= 2000000 && (
                      <p className="text-sm text-blue-600 mt-1">
                        ℹ️ Большой текст - обработка может занять больше времени
                      </p>
                    )}
                    {(formData.theory?.length || 0) > 500000 && (formData.theory?.length || 0) <= 1000000 && (
                      <p className="text-sm text-green-600 mt-1">
                        ℹ️ Средний текст - обработка займет немного больше времени
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="process" className="text-gray-700 font-medium">
                      Жұмыс барысы 
                      <span className="text-sm text-gray-500 ml-2">
                        ({formData.process?.length || 0} символов)
                      </span>
                    </Label>
                    <Textarea
                      id="process"
                      value={formData.process}
                      onChange={(e) => setFormData({ ...formData, process: e.target.value })}
                      placeholder="Жұмыс барысын енгізіңіз (переносы строк және табуляция қолдауымен)"
                      rows={6}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                    {(formData.process?.length || 0) > 5000000 && (
                      <p className="text-sm text-orange-600 mt-1">
                        ⚠️ Текст будет обрезан до 5MB ({(formData.process?.length || 0).toLocaleString()} символов)
                      </p>
                    )}
                    {(formData.process?.length || 0) > 2000000 && (formData.process?.length || 0) <= 5000000 && (
                      <p className="text-sm text-yellow-600 mt-1">
                        ℹ️ Очень большой текст - обработка может занять значительно больше времени
                      </p>
                    )}
                    {(formData.process?.length || 0) > 1000000 && (formData.process?.length || 0) <= 2000000 && (
                      <p className="text-sm text-blue-600 mt-1">
                        ℹ️ Большой текст - обработка может занять больше времени
                      </p>
                    )}
                    {(formData.process?.length || 0) > 500000 && (formData.process?.length || 0) <= 1000000 && (
                      <p className="text-sm text-green-600 mt-1">
                        ℹ️ Средний текст - обработка займет немного больше времени
                      </p>
                    )}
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

              <div className="flex justify-end space-x-4 pt-6">
                <Button type="button" variant="outline" asChild className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl px-8 py-3">
                  <Link href="/dashboard">Болдырмау</Link>
                </Button>
                <Button 
                  type="submit" 
                  disabled={saving} 
                  className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 hover:from-blue-600 hover:via-purple-600 hover:to-indigo-600 text-white shadow-xl hover:shadow-2xl transition-all duration-300 rounded-2xl px-8 py-3 font-semibold"
                  onClick={() => console.log('🔘 Submit button clicked')}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Сақталуда...' : 'Жасау'}
                </Button>
                
                {saving && (
                  <div className="w-full mt-2">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {uploadProgress < 100 ? `Загрузка: ${uploadProgress}%` : 'Обработка данных...'}
                    </p>
                  </div>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
