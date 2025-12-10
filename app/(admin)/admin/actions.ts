'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function approveDocuments(applicationId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('applications')
    .update({
      status: 'verified',
      updated_at: new Date().toISOString(),
    })
    .eq('id', applicationId);

  if (error) {
    throw new Error('Gagal menyetujui dokumen');
  }

  revalidatePath('/admin/verifications');
  revalidatePath('/admin');
  redirect('/admin/verifications');
}

export async function rejectApplication(applicationId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('applications')
    .update({
      status: 'rejected',
      updated_at: new Date().toISOString(),
    })
    .eq('id', applicationId);

  if (error) {
    throw new Error('Gagal menolak pengajuan');
  }

  revalidatePath('/admin/verifications');
  revalidatePath('/admin');
  redirect('/admin/verifications');
}

export async function requestRevision(prevState: any, formData: FormData) {
  const id = formData.get('id') as string;
  const notes = formData.get('notes') as string;

  if (!id || !notes) {
    return { error: 'Catatan revisi wajib diisi.' };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from('applications')
    .update({
      status: 'revision_needed',
      revision_notes: notes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    return { error: 'Gagal meminta revisi: ' + error.message };
  }

  revalidatePath('/admin/verifications');
  revalidatePath('/admin');
  redirect('/admin/verifications');
}
