-- Полное отключение RLS для всех таблиц
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE labs DISABLE ROW LEVEL SECURITY;
ALTER TABLE steam DISABLE ROW LEVEL SECURITY;
ALTER TABLE teachers_materials DISABLE ROW LEVEL SECURITY;

-- Удаляем все политики RLS
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Everyone can read labs" ON labs;
DROP POLICY IF EXISTS "Only admins can insert labs" ON labs;
DROP POLICY IF EXISTS "Only admins can update labs" ON labs;
DROP POLICY IF EXISTS "Only admins can delete labs" ON labs;
DROP POLICY IF EXISTS "Everyone can read steam" ON steam;
DROP POLICY IF EXISTS "Only admins can insert steam" ON steam;
DROP POLICY IF EXISTS "Only admins can update steam" ON steam;
DROP POLICY IF EXISTS "Only admins can delete steam" ON steam;
DROP POLICY IF EXISTS "Everyone can read teachers_materials" ON teachers_materials;
DROP POLICY IF EXISTS "Only admins can insert teachers_materials" ON teachers_materials;
DROP POLICY IF EXISTS "Only admins can update teachers_materials" ON teachers_materials;
DROP POLICY IF EXISTS "Only admins can delete teachers_materials" ON teachers_materials;

-- Проверяем статус RLS
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('profiles', 'labs', 'steam', 'teachers_materials');
