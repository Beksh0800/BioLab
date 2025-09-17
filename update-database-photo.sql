-- Обновление базы данных для добавления поля photo_url
-- Удаляем старые проблемные поля и добавляем новое поле для фото

-- 1. Удаляем старые поля из всех таблиц
ALTER TABLE labs DROP COLUMN IF EXISTS image_url;
ALTER TABLE labs DROP COLUMN IF EXISTS external_link;

ALTER TABLE steam DROP COLUMN IF EXISTS image_url;
ALTER TABLE steam DROP COLUMN IF EXISTS external_link;

ALTER TABLE teachers_materials DROP COLUMN IF EXISTS image_url;
ALTER TABLE teachers_materials DROP COLUMN IF EXISTS external_link;

-- 2. Добавляем новое поле photo_url для загрузки изображений
ALTER TABLE labs ADD COLUMN photo_url TEXT;
ALTER TABLE steam ADD COLUMN photo_url TEXT;
ALTER TABLE teachers_materials ADD COLUMN photo_url TEXT;

-- 3. Добавляем комментарии для ясности
COMMENT ON COLUMN labs.photo_url IS 'URL загруженного изображения для отображения в карточке';
COMMENT ON COLUMN steam.photo_url IS 'URL загруженного изображения для отображения в карточке';
COMMENT ON COLUMN teachers_materials.photo_url IS 'URL загруженного изображения для отображения в карточке';

-- 4. Проверяем структуру таблиц
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name IN ('labs', 'steam', 'teachers_materials')
  AND column_name IN ('photo_url', 'image_url', 'external_link')
ORDER BY table_name, column_name;
