'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

// Define the response type for our action
export type ApplicationState = {
  message?: string;
  error?: string;
  inputs?: {
    deceased_name?: string;
    date_of_death?: string;
    nik_deceased?: string;
    heir_name?: string;
    heir_nik?: string;
    heir_relation?: string;
  };
};

export async function submitApplication(
  prevState: ApplicationState,
  formData: FormData
): Promise<ApplicationState> {
  const supabase = await createClient();

  const rawInputs = {
    deceased_name: formData.get('deceased_name') as string,
    date_of_death: formData.get('date_of_death') as string,
    nik_deceased: formData.get('nik_deceased') as string,
    heir_name: formData.get('heir_name') as string,
    heir_nik: formData.get('heir_nik') as string,
    heir_relation: formData.get('heir_relation') as string,
  };

  // 1. Authenticate User
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'You must be logged in to submit an application.', inputs: rawInputs };
  }

  // We expect 4 specific files. We'll map them to a clean object.
  const files = {
    doc_ktp_deceased: formData.get('doc_ktp_deceased') as File,
    doc_ktp_heir: formData.get('doc_ktp_heir') as File,
    doc_death_cert: formData.get('doc_death_cert') as File,
    doc_rtrw: formData.get('doc_rtrw') as File,
  };

  const filePaths: Record<string, string> = {};

  try {
    for (const [key, file] of Object.entries(files)) {
      if (!file || file.size === 0) continue; // Skip empty files

      // Create a unique path: user_id/timestamp-filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${key}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) {
        throw new Error(`Failed to upload ${key}: ${uploadError.message}`);
      }

      filePaths[key] = filePath;
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'File upload failed', inputs: rawInputs };
  }

  // 4. Insert into Database
  const { error: insertError } = await supabase.from('applications').insert({
    user_id: user.id,
    ...rawInputs,
    status: 'pending_verification',
    ...filePaths,
  });

  if (insertError) {
    return { error: insertError.message, inputs: rawInputs };
  }

  revalidatePath('/dashboard');
  redirect('/dashboard');
}
