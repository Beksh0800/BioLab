-- Исправляем структуру таблицы labs
-- Сначала проверяем, существует ли таблица
DO $$
BEGIN
    -- Если таблица не существует, создаем её
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'labs' AND table_schema = 'public') THEN
        CREATE TABLE labs (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            photo_url TEXT,  -- Используем photo_url вместо image_url
            external_link TEXT,
            files JSONB DEFAULT '[]'::jsonb,
            theory TEXT,
            process TEXT,
            video_file JSONB,
            grade_level INTEGER CHECK (grade_level >= 7 AND grade_level <= 11),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        RAISE NOTICE 'Table labs created successfully';
    ELSE
        RAISE NOTICE 'Table labs already exists';
    END IF;
END $$;

-- Добавляем недостающие колонки, если они не существуют
ALTER TABLE labs ADD COLUMN IF NOT EXISTS photo_url TEXT;
ALTER TABLE labs ADD COLUMN IF NOT EXISTS theory TEXT;
ALTER TABLE labs ADD COLUMN IF NOT EXISTS process TEXT;
ALTER TABLE labs ADD COLUMN IF NOT EXISTS video_file JSONB;

-- Удаляем колонку image_url, если она существует (она не нужна)
ALTER TABLE labs DROP COLUMN IF EXISTS image_url;

-- Отключаем RLS для таблицы labs
ALTER TABLE labs DISABLE ROW LEVEL SECURITY;

-- Проверяем финальную структуру таблицы
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'labs' 
AND table_schema = 'public'
ORDER BY ordinal_position;
