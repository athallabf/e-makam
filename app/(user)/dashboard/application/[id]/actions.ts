'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export type RevisionState = {
  message?: string;
  error?: string;
};

export async function submitRevision(
  applicationId: string,
  prevState: RevisionState,
  formData: FormData
): Promise<RevisionState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  // 1. Check ownership
  const { data: app } = await supabase
    .from('applications')
    .select('id')
    .eq('id', applicationId)
    .eq('user_id', user.id)
    .single();

  if (!app) return { error: 'Application not found or unauthorized' };

  // 2. Handle File Uploads (Only upload what was selected)
  const files = {
    doc_ktp_deceased: formData.get('doc_ktp_deceased') as File,
    doc_ktp_heir: formData.get('doc_ktp_heir') as File,
    doc_death_cert: formData.get('doc_death_cert') as File,
    doc_rtrw: formData.get('doc_rtrw') as File,
  };

  const updates: Record<string, string> = {};

  try {
    for (const [key, file] of Object.entries(files)) {
      if (!file || file.size === 0) continue;

      const fileExt = file.name.split('.').pop();
      // Add 'rev' prefix or timestamp to avoid cache issues
      const fileName = `${Date.now()}-rev-${key}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw new Error(uploadError.message);

      updates[key] = filePath;
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Upload failed' };
  }

  if (Object.keys(updates).length === 0) {
    return { error: 'Please select at least one document to revise.' };
  }

  // 3. Update Database & Reset Status
  const { error: updateError } = await supabase
    .from('applications')
    .update({
      ...updates,
      status: 'pending_verification', // Reset status so admin sees it again
      updated_at: new Date().toISOString(),
    })
    .eq('id', applicationId);

  if (updateError) return { error: updateError.message };

  revalidatePath(`/dashboard/application/${applicationId}`);
  return { message: 'Revision submitted successfully!' };
}
