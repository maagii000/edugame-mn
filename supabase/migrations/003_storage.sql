-- Create a bucket for storing PDFs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pdfs',
  'pdfs',
  true,
  52428800, -- 50MB
  ARRAY['application/pdf']::text[]
) ON CONFLICT (id) DO NOTHING;

-- Storage Policies
-- Allow authenticated users with 'teacher' or 'supervisor' role to upload
CREATE POLICY "Allow teachers to upload pdfs" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (
  bucket_id = 'pdfs' AND 
  (auth.uid() IN (SELECT id FROM public.users WHERE role IN ('teacher', 'supervisor')))
);

-- Allow everyone to read pdfs
CREATE POLICY "Allow public read access to pdfs" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'pdfs');

-- Allow teachers to delete their own uploaded pdfs
CREATE POLICY "Allow teachers to delete own pdfs" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (
  bucket_id = 'pdfs' AND 
  (auth.uid() = owner) AND
  (auth.uid() IN (SELECT id FROM public.users WHERE role IN ('teacher', 'supervisor')))
);
