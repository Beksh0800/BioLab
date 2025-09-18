import { NextRequest, NextResponse } from 'next/server'
import { uploadFile } from '@/lib/storage'

export async function POST(request: NextRequest) {
  try {
    // Проверяем переменные окружения Supabase
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.error('❌ Отсутствуют переменные окружения Supabase')
      return NextResponse.json(
        { error: 'Конфигурация Supabase не настроена' }, 
        { status: 500 }
      )
    }

    console.log('🚀 Начинаем загрузку файла...')
    
    const formData = await request.formData()
    const file = formData.get('file') as File
    const folder = formData.get('folder') as 'labs' | 'steam' | 'teachers' | 'videos'

    console.log('📋 Данные запроса:', { 
      fileName: file?.name, 
      fileSize: file?.size, 
      fileType: file?.type, 
      folder 
    })

    if (!file) {
      console.error('❌ Файл не найден')
      return NextResponse.json({ error: 'Файл не найден' }, { status: 400 })
    }

    if (!folder || !['labs', 'steam', 'teachers', 'videos'].includes(folder)) {
      console.error('❌ Неверная папка:', folder)
      return NextResponse.json({ error: 'Неверная папка' }, { status: 400 })
    }

    console.log('📤 Вызываем uploadFile...')
    const uploadedFile = await uploadFile(file, folder)
    console.log('✅ Файл загружен успешно:', uploadedFile)

    return NextResponse.json({ file: uploadedFile })
  } catch (error: unknown) {
    console.error('❌ Upload error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки файла'
    
    // Убеждаемся, что возвращаем JSON, а не HTML
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    )
  }
}

