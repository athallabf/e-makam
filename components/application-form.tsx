'use client';

import { submitApplication } from '@/app/(user)/dashboard/apply/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'; // You might need to add this component or use a div
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useActionState } from 'react';

const initialState = {
  message: '',
  error: '',
  inputs: {},
};

export function ApplicationForm() {
  // useActionState is the new hook replacing useFormState in React 19
  const [state, formAction, isPending] = useActionState(submitApplication, initialState);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Formulir Pendaftaran Makam</CardTitle>
        <CardDescription>
          Isi data jenazah dan ahli waris dengan benar. Semua dokumen wajib diunggah.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {state.error && (
          <div className="bg-destructive/15 text-destructive p-3 rounded-md mb-6 text-sm">
            <strong>Error:</strong> {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-6">
          {/* SECTION 1: DATA JENAZAH */}
          <div className="space-y-4 border-b pb-6">
            <h3 className="font-semibold text-lg">Data Jenazah</h3>

            <div className="grid gap-2">
              <Label htmlFor="deceased_name">Nama Almarhum/Almarhumah</Label>
              <Input
                id="deceased_name"
                name="deceased_name"
                defaultValue={state.inputs?.deceased_name}
                required
                placeholder="Nama lengkap sesuai KTP"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="nik_deceased">NIK Jenazah</Label>
                <Input
                  id="nik_deceased"
                  name="nik_deceased"
                  defaultValue={state.inputs?.nik_deceased}
                  required
                  placeholder="16 digit NIK"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="date_of_death">Tanggal Meninggal</Label>
                <Input
                  id="date_of_death"
                  name="date_of_death"
                  defaultValue={state.inputs?.date_of_death}
                  type="date"
                  required
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: DATA AHLI WARIS */}
          <div className="space-y-4 border-b pb-6">
            <h3 className="font-semibold text-lg">Data Ahli Waris (Pemohon)</h3>

            <div className="grid gap-2">
              <Label htmlFor="heir_name">Nama Ahli Waris</Label>
              <Input
                id="heir_name"
                name="heir_name"
                required
                defaultValue={state.inputs?.heir_name}
                placeholder="Nama lengkap anda"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="heir_nik">NIK Ahli Waris</Label>
                <Input
                  id="heir_nik"
                  name="heir_nik"
                  required
                  defaultValue={state.inputs?.heir_nik}
                  placeholder="16 digit NIK"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="heir_relation">Hubungan</Label>
                <Input
                  id="heir_relation"
                  name="heir_relation"
                  required
                  defaultValue={state.inputs?.heir_relation}
                  placeholder="Contoh: Anak Kandung, Istri, Suami"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: DOKUMEN */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Dokumen Persyaratan</h3>
            <p className="text-xs text-muted-foreground">Format: PDF/JPG. Maks 2MB per file.</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="doc_ktp_deceased">KTP Jenazah</Label>
                <Input
                  id="doc_ktp_deceased"
                  name="doc_ktp_deceased"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="doc_ktp_heir">KTP Ahli Waris</Label>
                <Input
                  id="doc_ktp_heir"
                  name="doc_ktp_heir"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="doc_death_cert">Surat Keterangan Kematian</Label>
                <Input
                  id="doc_death_cert"
                  name="doc_death_cert"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="doc_rtrw">Surat Pengantar RT/RW</Label>
                <Input
                  id="doc_rtrw"
                  name="doc_rtrw"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                />
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Mengirim Data...' : 'Kirim Pengajuan'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
