-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create labs table
CREATE TABLE labs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  external_link TEXT,
  files JSONB DEFAULT '[]'::jsonb, -- Array of file objects with name and url
  theory TEXT, -- Theory section with formatting support
  process TEXT, -- Process section with formatting support
  video_file JSONB, -- Video file object with name and url
  grade_level INTEGER CHECK (grade_level >= 7 AND grade_level <= 11),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create steam table
CREATE TABLE steam (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  external_link TEXT,
  files JSONB DEFAULT '[]'::jsonb,
  grade_level INTEGER CHECK (grade_level >= 7 AND grade_level <= 11),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create teachers_materials table
CREATE TABLE teachers_materials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  external_link TEXT,
  files JSONB DEFAULT '[]'::jsonb,
  grade_level INTEGER CHECK (grade_level >= 7 AND grade_level <= 11),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Добавить новые колонки в таблицу labs
ALTER TABLE labs ADD COLUMN IF NOT EXISTS theory TEXT;
ALTER TABLE labs ADD COLUMN IF NOT EXISTS process TEXT;
ALTER TABLE labs ADD COLUMN IF NOT EXISTS video_file JSONB;

-- Отключите RLS для всех таблиц (временно для упрощения)
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE labs DISABLE ROW LEVEL SECURITY;
ALTER TABLE steam DISABLE ROW LEVEL SECURITY;
ALTER TABLE teachers_materials DISABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for labs (students and teachers can read, admins can do everything)
CREATE POLICY "Everyone can read labs" ON labs
  FOR SELECT USING (true);

CREATE POLICY "Only admins can insert labs" ON labs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can update labs" ON labs
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete labs" ON labs
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for steam (students and teachers can read, admins can do everything)
CREATE POLICY "Everyone can read steam" ON steam
  FOR SELECT USING (true);

CREATE POLICY "Only admins can insert steam" ON steam
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can update steam" ON steam
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete steam" ON steam
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for teachers_materials (only teachers and admins can read, admins can do everything)
CREATE POLICY "Teachers and admins can read teachers materials" ON teachers_materials
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role IN ('teacher', 'admin')
    )
  );

CREATE POLICY "Only admins can insert teachers materials" ON teachers_materials
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can update teachers materials" ON teachers_materials
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete teachers materials" ON teachers_materials
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create storage bucket for files
INSERT INTO storage.buckets (id, name, public) VALUES ('files', 'files', true);

-- Storage policies
CREATE POLICY "Anyone can view files" ON storage.objects
  FOR SELECT USING (bucket_id = 'files');

CREATE POLICY "Only admins can upload files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'files' AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can update files" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'files' AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'files' AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

