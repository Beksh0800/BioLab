import { supabase, supabaseAdmin } from './supabase'

export interface FileUpload {
  name: string
  url: string
  size: number
  type: string
}

export async function uploadFile(
  file: File,
  folder: 'labs' | 'steam' | 'teachers' | 'videos'
): Promise<FileUpload> {
  try {
    console.log(`📤 Загружаем файл: ${file.name} (${file.size} bytes) в папку: ${folder}`)
    
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${folder}/${fileName}`

    console.log(`📁 Путь файла: ${filePath}`)

    // Проверяем доступность storage
    const { data: buckets, error: bucketsError } = await supabaseAdmin.storage.listBuckets()
    if (bucketsError) {
      console.error('❌ Ошибка получения списка bucket\'ов:', bucketsError)
      throw new Error(`Ошибка подключения к Supabase Storage: ${bucketsError.message}`)
    }

    console.log('📦 Доступные bucket\'ы:', buckets?.map(b => b.name))

    // Проверяем существование bucket 'files'
    const filesBucket = buckets?.find(b => b.name === 'files')
    if (!filesBucket) {
      console.error('❌ Bucket "files" не найден')
      throw new Error('Bucket "files" не найден в Supabase Storage. Создайте bucket "files" в настройках Supabase.')
    }

    console.log('✅ Bucket "files" найден')

    const { data, error } = await supabaseAdmin.storage
      .from('files')
      .upload(filePath, file)

    if (error) {
      console.error('❌ Ошибка загрузки файла:', error)
      throw new Error(`Ошибка загрузки файла: ${error.message}`)
    }

    console.log('✅ Файл загружен успешно:', data)

    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('files')
      .getPublicUrl(filePath)

    console.log('🔗 Публичный URL:', publicUrl)

    return {
      name: file.name,
      url: publicUrl,
      size: file.size,
      type: file.type
    }
  } catch (error) {
    console.error('❌ Ошибка в uploadFile:', error)
    throw error
  }
}

export async function deleteFile(filePath: string): Promise<void> {
  const { error } = await supabaseAdmin.storage
    .from('files')
    .remove([filePath])

  if (error) {
    throw new Error(`Ошибка удаления файла: ${error.message}`)
  }
}

export function getFileExtension(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() || ''
}

export function getFileIcon(fileName: string): string {
  const ext = getFileExtension(fileName)
  
  switch (ext) {
    case 'pdf':
      return '📄'
    case 'doc':
    case 'docx':
      return '📝'
    case 'ppt':
    case 'pptx':
      return '📊'
    case 'xls':
    case 'xlsx':
      return '📈'
    case 'zip':
    case 'rar':
      return '📦'
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
      return '🖼️'
    default:
      return '📎'
  }
}

