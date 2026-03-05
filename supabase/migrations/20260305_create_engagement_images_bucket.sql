-- Create storage bucket for engagement images
-- NOTE: This is a reference migration. The bucket must be created via
-- Supabase Dashboard or CLI: supabase storage create engagement-images --public
-- Storage policies should allow authenticated users to upload and read.

INSERT INTO storage.buckets (id, name, public)
VALUES ('engagement-images', 'engagement-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'engagement-images');

-- Allow authenticated users to read
CREATE POLICY "Authenticated users can read images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'engagement-images');

-- Allow authenticated users to delete images
CREATE POLICY "Authenticated users can delete images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'engagement-images');
