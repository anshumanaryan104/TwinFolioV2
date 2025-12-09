# Supabase Storage Buckets Setup Guide

## Overview
This guide explains how to set up Supabase Storage buckets for the BeyondCampus application to handle file uploads for avatars, documents, and portfolios.

## Storage Buckets Required

### 1. **avatars** Bucket
- **Purpose**: User profile pictures, twin avatars
- **Access**: Public read, authenticated write
- **Max File Size**: 5MB
- **Allowed Formats**: JPG, PNG, WEBP, GIF

### 2. **documents** Bucket
- **Purpose**: Application documents, transcripts, resumes, letters
- **Access**: Private (user-owned only)
- **Max File Size**: 10MB
- **Allowed Formats**: PDF, DOCX, DOC, JPG, PNG

### 3. **portfolios** Bucket
- **Purpose**: Portfolio files, project images, certificates
- **Access**: Public read (optional), authenticated write
- **Max File Size**: 20MB
- **Allowed Formats**: PDF, JPG, PNG, MP4, ZIP

---

## Setup Instructions

### Step 1: Create Buckets via Supabase Dashboard

1. Log in to your Supabase project dashboard
2. Navigate to **Storage** in the left sidebar
3. Click **"New bucket"** button
4. Create each bucket with the following settings:

#### Bucket 1: avatars
```
Name: avatars
Public bucket: YES ✓
File size limit: 5242880 (5MB)
Allowed MIME types: image/jpeg, image/png, image/webp, image/gif
```

#### Bucket 2: documents
```
Name: documents
Public bucket: NO ✗
File size limit: 10485760 (10MB)
Allowed MIME types: application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/msword, image/jpeg, image/png
```

#### Bucket 3: portfolios
```
Name: portfolios
Public bucket: YES ✓ (or NO based on privacy needs)
File size limit: 20971520 (20MB)
Allowed MIME types: application/pdf, image/jpeg, image/png, video/mp4, application/zip
```

---

### Step 2: Set Up Storage Policies via SQL

Run the following SQL in your Supabase SQL Editor:

```sql
-- ============================================================================
-- SUPABASE STORAGE POLICIES
-- ============================================================================

-- AVATARS BUCKET POLICIES
-- ============================================================================

-- Allow authenticated users to upload their own avatars
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow authenticated users to update their own avatars
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow authenticated users to delete their own avatars
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow anyone to view avatars (public bucket)
CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');


-- DOCUMENTS BUCKET POLICIES
-- ============================================================================

-- Allow authenticated users to upload their own documents
CREATE POLICY "Users can upload own documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'documents' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow authenticated users to view their own documents
CREATE POLICY "Users can view own documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'documents' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow authenticated users to update their own documents
CREATE POLICY "Users can update own documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'documents' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow authenticated users to delete their own documents
CREATE POLICY "Users can delete own documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'documents' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);


-- PORTFOLIOS BUCKET POLICIES
-- ============================================================================

-- Allow authenticated users to upload their own portfolio files
CREATE POLICY "Users can upload own portfolio files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'portfolios' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow anyone to view portfolio files (if public bucket)
CREATE POLICY "Anyone can view portfolio files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'portfolios');

-- Allow authenticated users to update their own portfolio files
CREATE POLICY "Users can update own portfolio files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'portfolios' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);

-- Allow authenticated users to delete their own portfolio files
CREATE POLICY "Users can delete own portfolio files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'portfolios' AND
  (auth.uid()::text = (storage.foldername(name))[1])
);
```

---

### Step 3: Update Environment Variables

Add the following to your `.env.local` file:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Storage Buckets
NEXT_PUBLIC_AVATARS_BUCKET=avatars
NEXT_PUBLIC_DOCUMENTS_BUCKET=documents
NEXT_PUBLIC_PORTFOLIOS_BUCKET=portfolios
```

---

## File Upload Implementation

### Example: Upload Avatar

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function uploadAvatar(
  userId: string,
  file: File
): Promise<{ url: string; error?: string }> {
  try {
    // Generate unique filename
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}/avatar-${Date.now()}.${fileExt}`

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      })

    if (error) throw error

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    return { url: publicUrl }
  } catch (error) {
    return { url: '', error: (error as Error).message }
  }
}
```

### Example: Upload Document

```typescript
export async function uploadDocument(
  userId: string,
  file: File,
  documentType: string
): Promise<{ url: string; path: string; error?: string }> {
  try {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}/${documentType}/${Date.now()}-${file.name}`

    const { data, error } = await supabase.storage
      .from('documents')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false // Don't overwrite existing
      })

    if (error) throw error

    // Get signed URL (valid for 1 hour)
    const { data: { signedUrl }, error: urlError } = await supabase.storage
      .from('documents')
      .createSignedUrl(fileName, 3600)

    if (urlError) throw urlError

    return {
      url: signedUrl!,
      path: fileName
    }
  } catch (error) {
    return { url: '', path: '', error: (error as Error).message }
  }
}
```

### Example: Delete File

```typescript
export async function deleteFile(
  bucket: string,
  filePath: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath])

    if (error) throw error

    return { success: true }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
}
```

---

## Storage Helper Utility

Create a storage utility file at `src/lib/storage.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const storage = {
  // Upload file to bucket
  async upload(
    bucket: string,
    path: string,
    file: File,
    options?: { upsert?: boolean; cacheControl?: string }
  ) {
    return await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: options?.cacheControl || '3600',
        upsert: options?.upsert || false
      })
  },

  // Get public URL for file
  getPublicUrl(bucket: string, path: string) {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)

    return data.publicUrl
  },

  // Get signed URL for private files
  async getSignedUrl(bucket: string, path: string, expiresIn = 3600) {
    return await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn)
  },

  // Delete file
  async delete(bucket: string, paths: string[]) {
    return await supabase.storage
      .from(bucket)
      .remove(paths)
  },

  // List files in folder
  async list(bucket: string, folder: string) {
    return await supabase.storage
      .from(bucket)
      .list(folder)
  }
}
```

---

## File Naming Convention

Use consistent naming patterns for organization:

### Avatars
```
avatars/
  {user_id}/
    avatar-{timestamp}.{ext}

Example: avatars/550e8400-e29b/avatar-1705334400000.jpg
```

### Documents
```
documents/
  {user_id}/
    {document_type}/
      {timestamp}-{filename}.{ext}

Example: documents/550e8400-e29b/sop/1705334400000-statement-of-purpose.pdf
```

### Portfolios
```
portfolios/
  {user_id}/
    {category}/
      {filename}.{ext}

Example: portfolios/550e8400-e29b/projects/web-app-screenshot.png
```

---

## File Size Limits & Validation

### Client-Side Validation

```typescript
export function validateFile(
  file: File,
  options: {
    maxSize: number // in bytes
    allowedTypes: string[]
  }
): { valid: boolean; error?: string } {
  // Check file size
  if (file.size > options.maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${options.maxSize / 1024 / 1024}MB limit`
    }
  }

  // Check file type
  if (!options.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed`
    }
  }

  return { valid: true }
}

// Usage
const validation = validateFile(file, {
  maxSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp']
})

if (!validation.valid) {
  console.error(validation.error)
}
```

---

## Security Best Practices

1. **Always use user-specific folders**: Store files in `{user_id}/` folders to prevent unauthorized access
2. **Use signed URLs for private documents**: Never expose direct URLs for sensitive documents
3. **Validate file types on server**: Don't trust client-side validation alone
4. **Set appropriate cache headers**: Use cache-control to optimize performance
5. **Implement file size limits**: Prevent storage abuse with strict size limits
6. **Scan uploaded files**: Consider virus scanning for production environments
7. **Use expiring URLs**: Set expiration times for signed URLs (default: 1 hour)

---

## Monitoring & Maintenance

### Check Storage Usage

```sql
-- Get total storage used per bucket
SELECT bucket_id,
       COUNT(*) as file_count,
       SUM(metadata->>'size')::bigint as total_bytes,
       ROUND(SUM(metadata->>'size')::bigint / 1024.0 / 1024.0, 2) as total_mb
FROM storage.objects
GROUP BY bucket_id;
```

### Clean Up Old Files

```typescript
// Example: Delete files older than 90 days
export async function cleanupOldFiles(bucket: string, days: number) {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)

  // This is a simplified example - implement based on your metadata
  const { data: files } = await supabase.storage
    .from(bucket)
    .list()

  const oldFiles = files?.filter(file =>
    new Date(file.created_at) < cutoffDate
  ) || []

  if (oldFiles.length > 0) {
    const paths = oldFiles.map(f => f.name)
    await supabase.storage.from(bucket).remove(paths)
  }

  return { deletedCount: oldFiles.length }
}
```

---

## Troubleshooting

### Issue: "Failed to upload file"
**Solution**: Check bucket policies and ensure user is authenticated

### Issue: "File size exceeds limit"
**Solution**: Verify bucket settings in Supabase dashboard match your requirements

### Issue: "403 Forbidden when accessing file"
**Solution**: Use signed URLs for private buckets instead of direct URLs

### Issue: "Slow upload speeds"
**Solution**: Implement client-side compression before upload

---

## Additional Resources

- [Supabase Storage Documentation](https://supabase.com/docs/guides/storage)
- [Storage Policies Guide](https://supabase.com/docs/guides/storage/security/access-control)
- [File Upload Best Practices](https://supabase.com/docs/guides/storage/uploads)

---

## Next Steps

After setting up storage buckets:

1. ✅ Create buckets in Supabase dashboard
2. ✅ Apply storage policies via SQL
3. ✅ Update environment variables
4. ✅ Implement upload functions in your application
5. ✅ Test file uploads for each bucket
6. ✅ Implement file deletion and cleanup
7. ✅ Add progress indicators for large uploads
8. ✅ Set up monitoring and alerts

Your storage infrastructure is now ready for production use!
