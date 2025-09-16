import { NextRequest, NextResponse } from 'next/server'
import { uploadFile } from '@/lib/storage'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const folder = formData.get('folder') as 'labs' | 'steam' | 'teachers'

    if (!file) {
      return NextResponse.json({ error: 'Файл не найден' }, { status: 400 })
    }

    if (!folder || !['labs', 'steam', 'teachers'].includes(folder)) {
      return NextResponse.json({ error: 'Неверная папка' }, { status: 400 })
    }

    const uploadedFile = await uploadFile(file, folder)

    return NextResponse.json({ file: uploadedFile })
  } catch (error: any) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: error.message || 'Ошибка загрузки файла' },
      { status: 500 }
    )
  }
}

