'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Upload, X, File } from 'lucide-react'
import { FileUpload } from '@/lib/storage'

interface FileUploadProps {
  files: FileUpload[]
  onFilesChange: (files: FileUpload[]) => void
  folder: 'labs' | 'steam' | 'teachers' | 'videos'
  accept?: string
  maxFiles?: number
}

export function FileUploadComponent({ files, onFilesChange, folder, accept, maxFiles }: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    // Проверяем размер файлов (максимум 100MB для видео, 10MB для остальных)
    const maxSize = accept?.includes('video') ? 100 * 1024 * 1024 : 10 * 1024 * 1024
    const oversizedFiles = Array.from(selectedFiles).filter(file => file.size > maxSize)
    
    if (oversizedFiles.length > 0) {
      const maxSizeMB = maxSize / 1024 / 1024
      alert(`Файл слишком большой. Максимальный размер: ${maxSizeMB}MB`)
      return
    }

    setUploading(true)
    try {
      const uploadPromises = Array.from(selectedFiles).map(async (file, index) => {
        console.log(`Загружаем файл ${index + 1}/${selectedFiles.length}: ${file.name}`)
        
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', folder)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Ошибка загрузки файла')
        }

        const { file: uploadedFile } = await response.json()
        console.log(`Файл загружен: ${uploadedFile.name}`)
        return uploadedFile
      })

      const uploadedFiles = await Promise.all(uploadPromises)
      onFilesChange([...files, ...uploadedFiles])
      console.log('Все файлы загружены успешно')
    } catch (error) {
      console.error('Error uploading files:', error)
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки файлов'
      alert(`Ошибка: ${errorMessage}`)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index)
    onFilesChange(newFiles)
  }

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase()
    switch (ext) {
      case 'pdf': return '📄'
      case 'doc':
      case 'docx': return '📝'
      case 'ppt':
      case 'pptx': return '📊'
      case 'xls':
      case 'xlsx': return '📈'
      case 'zip':
      case 'rar': return '📦'
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return '🖼️'
      case 'mp4':
      case 'avi':
      case 'mov':
      case 'wmv':
      case 'flv':
      case 'webm': return '🎥'
      default: return '📎'
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full"
        >
          <Upload className="h-4 w-4 mr-2" />
          {uploading ? 'Загрузка...' : 'Выбрать файлы'}
        </Button>
        {uploading && (
          <div className="mt-2 text-sm text-blue-600 text-center">
            Загружаем файлы, пожалуйста подождите...
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          multiple={!maxFiles || maxFiles > 1}
          onChange={handleFileSelect}
          className="hidden"
          accept={accept || ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar,.jpg,.jpeg,.png,.gif,.mp4,.avi,.mov,.wmv,.flv,.webm"}
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Загруженные файлы:</p>
          {files.map((file, index) => (
            <Card key={index}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getFileIcon(file.name)}</span>
                    <div>
                      <p className="text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

