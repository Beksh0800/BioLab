'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Download, Play, FileText, Wrench } from 'lucide-react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'

interface LabWork {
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
  updated_at: string
}

export default function LabWorkDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [labWork, setLabWork] = useState<LabWork | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchLabWork = async () => {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('labs')
          .select('*')
          .eq('id', params.id)
          .single()

        if (error) {
          console.error('Error fetching lab work:', error)
          setError('Лабораторлық жұмысты жүктеу кезінде қате орын алды')
          return
        }

        if (!data) {
          setError('Лабораторлық жұмыс табылмады')
          return
        }

        setLabWork(data as LabWork)
      } catch (err) {
        console.error('Error:', err)
        setError('Қате орын алды')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchLabWork()
    }
  }, [params.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
        </div>
      </div>
    )
  }

  if (error || !labWork) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Қате</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={() => router.push('/dashboard')} className="bg-green-600 hover:bg-green-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Артқа оралу
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-8">
          <Button
            onClick={() => router.push('/dashboard')}
            variant="outline"
            className="border-2 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl px-6 py-3"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Артқа оралу
          </Button>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Header Card */}
          <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
            <CardHeader>
              {labWork.photo_url && (
                <div className="aspect-video bg-gradient-to-br from-blue-100 via-purple-100 to-indigo-100 rounded-2xl mb-8 overflow-hidden shadow-xl">
                  <Image
                    src={labWork.photo_url}
                    alt={labWork.title}
                    width={800}
                    height={450}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                    {labWork.title}
                  </CardTitle>
                  <CardDescription className="text-lg text-gray-600 mb-4">
                    {labWork.description}
                  </CardDescription>
                  {labWork.grade_level && (
                    <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full w-fit">
                      Сынып: {labWork.grade_level}
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Theory Section */}
          {labWork.theory && (
            <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-green-600" />
                  Теория
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-gray max-w-none">
                  <div
                    className="whitespace-pre-wrap text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{
                      __html: labWork.theory.replace(/\n/g, '<br>').replace(/\t/g, '&nbsp;&nbsp;&nbsp;&nbsp;')
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Process Section */}
          {labWork.process && (
            <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center">
                  <Wrench className="h-5 w-5 mr-2 text-blue-600" />
                  Жұмыс барысы
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-gray max-w-none">
                  <div
                    className="whitespace-pre-wrap text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{
                      __html: labWork.process.replace(/\n/g, '<br>').replace(/\t/g, '&nbsp;&nbsp;&nbsp;&nbsp;')
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Video Section */}
          {labWork.video_file && (
            <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center">
                  <Play className="h-5 w-5 mr-2 text-red-600" />
                  Видео
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden relative">
                  <video
                    src={labWork.video_file.url}
                    controls
                    preload="metadata"
                    className="w-full h-full object-contain"
                    title={labWork.video_file.name}
                    onError={(e) => {
                      console.error('Video load error:', e)
                      const target = e.target as HTMLVideoElement
                      target.style.display = 'none'
                      const errorDiv = target.nextElementSibling as HTMLElement
                      if (errorDiv) errorDiv.style.display = 'block'
                    }}
                    onLoadStart={() => console.log('Video loading started')}
                    onCanPlay={() => console.log('Video can play')}
                  >
                    Сіздің браузеріңіз видео тегін қолдамайды.
                  </video>
                  <div 
                    className="absolute inset-0 bg-gray-800 flex items-center justify-center text-white hidden"
                    style={{ display: 'none' }}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-4">⚠️</div>
                      <p className="text-lg font-semibold mb-2">Видео жүктелмейді</p>
                      <p className="text-sm text-gray-300 mb-4">
                        Видео файлын жүктеу кезінде қате орын алды
                      </p>
                      <Button
                        onClick={() => window.open(labWork.video_file!.url, '_blank')}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Видеоны ашу
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Файл атауы:</span> {labWork.video_file.name}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(labWork.video_file!.url, '_blank')}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl px-4 py-2"
                    >
                      <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Жаңа терезеді ашу
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* External Link Section */}
          {labWork.external_link && (
            <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
              <CardContent className="p-6">
                <a
                  href={labWork.external_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Сыртқы сілтемені ашу
                </a>
              </CardContent>
            </Card>
          )}

          {/* Files Section */}
          {labWork.files && labWork.files.length > 0 && (
            <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center">
                  <Download className="h-5 w-5 mr-2 text-purple-600" />
                  Жүктеп алу файлдары
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {labWork.files.map((file: { name: string; url: string }, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <span className="mr-3 text-2xl">📎</span>
                        <span className="text-gray-700 font-medium">{file.name}</span>
                      </div>
                      <Button
                        asChild
                        size="sm"
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                      >
                        <a
                          href={file.url}
                          download={file.name}
                          className="flex items-center"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Жүктеп алу
                        </a>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}