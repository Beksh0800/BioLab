-- Проверяем структуру таблицы labs
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'labs' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Проверяем, есть ли таблица labs вообще
SELECT table_name, table_schema
FROM information_schema.tables 
WHERE table_name = 'labs' 
AND table_schema = 'public';

-- Проверяем все таблицы в схеме public
SELECT table_name, table_schema
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
