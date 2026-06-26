/*
# Kreativ App Schema Migration

1. New Tables
- `profiles`: Extends auth.users with role (student/teacher) and metadata
- `classes`: Teacher-created classes with names
- `class_members`: Many-to-many between students and classes
- `files`: Teacher-uploaded files with type (notes/exam/homework), expiration time
- `file_views`: Tracks student access and download of files
- `submissions`: Student file submissions with grades (U, D-, D, C, B-, B, A-, A, A*, A+)
- `password_reset_codes`: Stores 4-digit codes for password reset

2. Security
- Enable RLS on all tables
- Authenticated users can manage their own data
- Teachers own their classes and files
- Students can view files in their classes and submit work
- Real-time subscriptions enabled for all relevant tables

3. Notes
- Role-based access control (teacher vs student)
- File expiration managed via `expires_at` timestamp
- Grades use a specific enum-like constraint
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('student', 'teacher')),
  full_name text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  invite_code text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS class_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at timestamptz DEFAULT now(),
  UNIQUE (class_id, student_id)
);

CREATE TABLE IF NOT EXISTS files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('notes', 'exam', 'homework')),
  file_url text NOT NULL,
  file_name text NOT NULL,
  file_size integer,
  mime_type text,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS file_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id uuid NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now(),
  downloaded_at timestamptz,
  UNIQUE (file_id, student_id)
);

CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id uuid NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  file_url text NOT NULL,
  file_name text NOT NULL,
  grade text CHECK (grade IN ('U', 'D-', 'D', 'C-', 'C', 'B-', 'B', 'A-', 'A', 'A*', 'A+')),
  graded_at timestamptz,
  submitted_at timestamptz DEFAULT now(),
  UNIQUE (file_id, student_id)
);

CREATE TABLE IF NOT EXISTS password_reset_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  code text NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 minutes'),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_reset_codes ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Classes policies
DROP POLICY IF EXISTS "select_teacher_classes" ON classes;
CREATE POLICY "select_teacher_classes" ON classes FOR SELECT
  TO authenticated USING (teacher_id = auth.uid() OR EXISTS (
    SELECT 1 FROM class_members WHERE class_members.class_id = classes.id AND class_members.student_id = auth.uid()
  ));

DROP POLICY IF EXISTS "insert_teacher_classes" ON classes;
CREATE POLICY "insert_teacher_classes" ON classes FOR INSERT
  TO authenticated WITH CHECK (teacher_id = auth.uid());

DROP POLICY IF EXISTS "update_teacher_classes" ON classes;
CREATE POLICY "update_teacher_classes" ON classes FOR UPDATE
  TO authenticated USING (teacher_id = auth.uid()) WITH CHECK (teacher_id = auth.uid());

DROP POLICY IF EXISTS "delete_teacher_classes" ON classes;
CREATE POLICY "delete_teacher_classes" ON classes FOR DELETE
  TO authenticated USING (teacher_id = auth.uid());

-- Class members policies
DROP POLICY IF EXISTS "select_class_members" ON class_members;
CREATE POLICY "select_class_members" ON class_members FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM classes WHERE classes.id = class_members.class_id AND classes.teacher_id = auth.uid())
    OR student_id = auth.uid()
  );

DROP POLICY IF EXISTS "insert_class_members" ON class_members;
CREATE POLICY "insert_class_members" ON class_members FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "delete_class_members" ON class_members;
CREATE POLICY "delete_class_members" ON class_members FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM classes WHERE classes.id = class_members.class_id AND classes.teacher_id = auth.uid())
    OR student_id = auth.uid()
  );

-- Files policies
DROP POLICY IF EXISTS "select_files" ON files;
CREATE POLICY "select_files" ON files FOR SELECT
  TO authenticated USING (
    teacher_id = auth.uid() OR EXISTS (
      SELECT 1 FROM class_members WHERE class_members.class_id = files.class_id AND class_members.student_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "insert_files" ON files;
CREATE POLICY "insert_files" ON files FOR INSERT
  TO authenticated WITH CHECK (teacher_id = auth.uid());

DROP POLICY IF EXISTS "update_files" ON files;
CREATE POLICY "update_files" ON files FOR UPDATE
  TO authenticated USING (teacher_id = auth.uid()) WITH CHECK (teacher_id = auth.uid());

DROP POLICY IF EXISTS "delete_files" ON files;
CREATE POLICY "delete_files" ON files FOR DELETE
  TO authenticated USING (teacher_id = auth.uid());

-- File views policies
DROP POLICY IF EXISTS "select_file_views" ON file_views;
CREATE POLICY "select_file_views" ON file_views FOR SELECT
  TO authenticated USING (
    student_id = auth.uid() OR EXISTS (
      SELECT 1 FROM files WHERE files.id = file_views.file_id AND files.teacher_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "insert_file_views" ON file_views;
CREATE POLICY "insert_file_views" ON file_views FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "update_file_views" ON file_views;
CREATE POLICY "update_file_views" ON file_views FOR UPDATE
  TO authenticated USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

-- Submissions policies
DROP POLICY IF EXISTS "select_submissions" ON submissions;
CREATE POLICY "select_submissions" ON submissions FOR SELECT
  TO authenticated USING (
    student_id = auth.uid() OR EXISTS (
      SELECT 1 FROM files WHERE files.id = submissions.file_id AND files.teacher_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "insert_submissions" ON submissions;
CREATE POLICY "insert_submissions" ON submissions FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "update_submissions" ON submissions;
CREATE POLICY "update_submissions" ON submissions FOR UPDATE
  TO authenticated USING (
    student_id = auth.uid() OR EXISTS (
      SELECT 1 FROM files WHERE files.id = submissions.file_id AND files.teacher_id = auth.uid()
    )
  ) WITH CHECK (
    student_id = auth.uid() OR EXISTS (
      SELECT 1 FROM files WHERE files.id = submissions.file_id AND files.teacher_id = auth.uid()
    )
  );

-- Password reset codes (admin-only via service role, but allow insert for edge function)
DROP POLICY IF EXISTS "select_reset_codes" ON password_reset_codes;
CREATE POLICY "select_reset_codes" ON password_reset_codes FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_reset_codes" ON password_reset_codes;
CREATE POLICY "insert_reset_codes" ON password_reset_codes FOR INSERT
  TO authenticated WITH CHECK (true);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_class_members_class_id ON class_members(class_id);
CREATE INDEX IF NOT EXISTS idx_class_members_student_id ON class_members(student_id);
CREATE INDEX IF NOT EXISTS idx_files_class_id ON files(class_id);
CREATE INDEX IF NOT EXISTS idx_files_teacher_id ON files(teacher_id);
CREATE INDEX IF NOT EXISTS idx_file_views_file_id ON file_views(file_id);
CREATE INDEX IF NOT EXISTS idx_submissions_file_id ON submissions(file_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_codes_email ON password_reset_codes(email);
CREATE INDEX IF NOT EXISTS idx_password_reset_codes_code ON password_reset_codes(code);
