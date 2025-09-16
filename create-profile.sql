-- Создайте профиль для существующего пользователя uljalgas@gmail.com
-- Замените 'user-uuid-here' на реальный UUID пользователя из auth.users

-- Сначала найдите UUID пользователя:
-- SELECT id, email FROM auth.users WHERE email = 'uljalgas@gmail.com';

-- Затем создайте профиль (замените 'user-uuid-here' на найденный UUID):
INSERT INTO profiles (id, name, email, role, created_at)
SELECT 
  id,
  COALESCE(raw_user_meta_data->>'name', 'Пользователь') as name,
  email,
  COALESCE(raw_user_meta_data->>'role', 'student') as role,
  created_at
FROM auth.users 
WHERE email = 'uljalgas@gmail.com'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  role = EXCLUDED.role;

