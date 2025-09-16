import { supabase, supabaseAdmin } from './supabase'

export interface FileUpload {
  name: string
  url: string
  size: number
  type: string
}

export async function uploadFile(
  file: File,
  folder: 'labs' | 'steam' | 'teachers'
): Promise<FileUpload> {
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
  const filePath = `${folder}/${fileName}`

  const { data, error } = await supabaseAdmin.storage
    .from('files')
    .upload(filePath, file)

  if (error) {
    throw new Error(`Ошибка загрузки файла: ${error.message}`)
  }

  const { data: { publicUrl } } = supabaseAdmin.storage
    .from('files')
    .getPublicUrl(filePath)

  return {
    name: file.name,
    url: publicUrl,
    size: file.size,
    type: file.type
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

