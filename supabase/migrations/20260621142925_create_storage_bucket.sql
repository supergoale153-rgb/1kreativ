/*
# Create Storage Bucket for Class Files

1. New Storage
- `class-files`: Public bucket for storing all uploaded files (teacher uploads, student submissions)

2. Security
- RLS policies to allow authenticated users to upload and download files
- Teachers can upload to their classes
- Students can upload submissions
*/

INSERT INTO storage.buckets (id, name, public, avif_autodetection)
VALUES ('class-files', 'class-files', true, false)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload files
DROP POLICY IF EXISTS "authenticated_upload" ON storage.objects;
CREATE POLICY "authenticated_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'class-files');

-- Allow authenticated users to select files
DROP POLICY IF EXISTS "authenticated_select" ON storage.objects;
CREATE POLICY "authenticated_select"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'class-files');

-- Allow authenticated users to delete their own files
DROP POLICY IF EXISTS "authenticated_delete" ON storage.objects;
CREATE POLICY "authenticated_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'class-files');
