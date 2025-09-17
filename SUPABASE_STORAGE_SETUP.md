# Настройка Supabase Storage

## Проблема
При загрузке видео файлов возникает ошибка `500 Internal Server Error` с сообщением `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`. Это означает, что Supabase возвращает HTML страницу с ошибкой вместо JSON.

## Решение

### 1. Создайте bucket 'files' в Supabase Storage

1. Откройте [Supabase Dashboard](https://supabase.com/dashboard)
2. Выберите ваш проект
3. Перейдите в раздел **Storage** в левом меню
4. Нажмите **"New bucket"**
5. Введите имя: `files`
6. Выберите **Public** (публичный доступ)
7. Нажмите **"Create bucket"**

### 2. Настройте политики безопасности

1. В разделе Storage нажмите на bucket `files`
2. Перейдите на вкладку **"Policies"**
3. Нажмите **"New Policy"**
4. Выберите **"For full customization"**
5. Введите следующие политики:

#### Политика для загрузки файлов:
```sql
CREATE POLICY "Allow authenticated users to upload files" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'files');
```

#### Политика для просмотра файлов:
```sql
CREATE POLICY "Allow public access to view files" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'files');
```

#### Политика для удаления файлов:
```sql
CREATE POLICY "Allow authenticated users to delete files" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'files');
```

### 3. Проверьте переменные окружения

Убедитесь, что в файле `.env.local` есть все необходимые переменные:

```env
NEXT_PUBLIC_SUPABASE_URL=https://ваш-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ваш_anon_ключ
SUPABASE_SERVICE_ROLE_KEY=ваш_service_role_ключ
```

### 4. Перезапустите приложение

```bash
npm run dev
```

## Проверка

После настройки попробуйте загрузить видео файл. В консоли браузера и терминале должны появиться подробные логи процесса загрузки.

Если проблема сохраняется, проверьте:
1. Правильность URL и ключей Supabase
2. Существование bucket 'files'
3. Настройки политик безопасности
4. Логи в консоли браузера и терминале
