'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UploadCloud } from 'lucide-react';
import { useActionState } from 'react';
import { submitRevision } from '../dashboard/application/[id]/actions';

export function RevisionForm({ applicationId }: { applicationId: string }) {
  // Bind the ID to the action
  const updateWithId = submitRevision.bind(null, applicationId);
  const [state, formAction, isPending] = useActionState(updateWithId, {});

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
      <h3 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
        <UploadCloud className="w-5 h-5" />
        Upload Revisi Dokumen
      </h3>
      <p className="text-sm text-yellow-700 mb-4">
        Silakan upload ulang dokumen yang diminta oleh admin. Anda hanya perlu mengupload file yang
        salah.
      </p>

      {state.error && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.message && (
        <Alert className="mb-4 bg-green-50 text-green-900 border-green-200">
          <AlertTitle>Sukses</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {!state.message && (
        <form action={formAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="doc_ktp_deceased" className="text-yellow-900">
                KTP Jenazah (Revisi)
              </Label>
              <Input
                id="doc_ktp_deceased"
                name="doc_ktp_deceased"
                type="file"
                className="bg-white"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc_ktp_heir" className="text-yellow-900">
                KTP Ahli Waris (Revisi)
              </Label>
              <Input id="doc_ktp_heir" name="doc_ktp_heir" type="file" className="bg-white" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc_death_cert" className="text-yellow-900">
                Surat Kematian (Revisi)
              </Label>
              <Input id="doc_death_cert" name="doc_death_cert" type="file" className="bg-white" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc_rtrw" className="text-yellow-900">
                Surat RT/RW (Revisi)
              </Label>
              <Input id="doc_rtrw" name="doc_rtrw" type="file" className="bg-white" />
            </div>
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Mengupload...' : 'Kirim Revisi'}
          </Button>
        </form>
      )}
    </div>
  );
}
