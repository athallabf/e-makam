import { RevisionForm } from '@/app/(user)/components/RevisionForm';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { format } from 'date-fns'; // Make sure to install: pnpm add date-fns
import { AlertCircle, Calendar, FileText, MapPin, User } from 'lucide-react';
import { notFound } from 'next/navigation';

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // Next.js 16 Await!
  const supabase = await createClient();

  // Fetch App + Grave Details
  const { data: app, error } = await supabase
    .from('applications')
    .select(
      `
      *,
      graves (
        block_number,
        sector
      )
    `
    )
    .eq('id', id)
    .single();

  if (error || !app) {
    notFound();
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_verification':
        return 'bg-yellow-500 hover:bg-yellow-600';
      case 'revision_needed':
        return 'bg-orange-500 hover:bg-orange-600';
      case 'verified':
        return 'bg-blue-500 hover:bg-blue-600';
      case 'allocated':
      case 'completed':
        return 'bg-green-500 hover:bg-green-600';
      case 'rejected':
        return 'bg-red-500 hover:bg-red-600';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{app.deceased_name}</h1>
          <p className="text-muted-foreground text-sm">
            Diajukan pada {format(new Date(app.created_at), 'dd MMM yyyy')}
          </p>
        </div>
        <Badge
          className={`${getStatusColor(app.status)} text-white px-4 py-1 text-base capitalize`}
        >
          {app.status.replace('_', ' ')}
        </Badge>
      </div>

      {/* ADMIN FEEDBACK / REVISION ALERT */}
      {app.status === 'revision_needed' && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <h3 className="font-bold text-red-800">Perbaikan Diperlukan</h3>
              <p className="text-red-700 text-sm mt-1">{app.revision_notes}</p>
            </div>
          </div>
        </div>
      )}

      {/* ALLOCATION SUCCESS */}
      {(app.status === 'allocated' || app.status === 'completed') && app.graves && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800 flex items-center gap-2">
              <MapPin className="w-5 h-5" /> Lokasi Makam
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-green-600 block">Blok</span>
              <span className="font-bold text-lg text-green-900">{app.graves.block_number}</span>
            </div>
            <div>
              <span className="text-sm text-green-600 block">Sektor</span>
              <span className="font-bold text-lg text-green-900">{app.graves.sector}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* DETAILS GRID */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* JENAZAH INFO */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4" /> Informasi Jenazah
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <label className="text-muted-foreground">Nama Lengkap</label>
              <div className="font-medium">{app.deceased_name}</div>
            </div>
            <div>
              <label className="text-muted-foreground">NIK</label>
              <div className="font-medium font-mono">{app.nik_deceased}</div>
            </div>
            <div>
              <label className="text-muted-foreground">Tanggal Meninggal</label>
              <div className="font-medium flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                {format(new Date(app.date_of_death), 'dd MMMM yyyy')}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AHLI WARIS INFO */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4" /> Ahli Waris / Pemohon
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <label className="text-muted-foreground">Nama Pemohon</label>
              <div className="font-medium">{app.heir_name}</div>
            </div>
            <div>
              <label className="text-muted-foreground">NIK</label>
              <div className="font-medium font-mono">{app.heir_nik}</div>
            </div>
            <div>
              <label className="text-muted-foreground">Hubungan</label>
              <div className="font-medium">{app.heir_relation}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* DOCUMENT LIST */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" /> Dokumen Terlampir
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between p-2 bg-muted/20 rounded">
              <span>KTP Jenazah</span>
              <span className={app.doc_ktp_deceased ? 'text-green-600' : 'text-red-500'}>
                {app.doc_ktp_deceased ? 'Terupload' : 'Missing'}
              </span>
            </li>
            <li className="flex justify-between p-2 bg-muted/20 rounded">
              <span>KTP Ahli Waris</span>
              <span className={app.doc_ktp_heir ? 'text-green-600' : 'text-red-500'}>
                {app.doc_ktp_heir ? 'Terupload' : 'Missing'}
              </span>
            </li>
            <li className="flex justify-between p-2 bg-muted/20 rounded">
              <span>Surat Kematian</span>
              <span className={app.doc_death_cert ? 'text-green-600' : 'text-red-500'}>
                {app.doc_death_cert ? 'Terupload' : 'Missing'}
              </span>
            </li>
            <li className="flex justify-between p-2 bg-muted/20 rounded">
              <span>Surat Pengantar RT/RW</span>
              <span className={app.doc_rtrw ? 'text-green-600' : 'text-red-500'}>
                {app.doc_rtrw ? 'Terupload' : 'Missing'}
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* REVISION FORM (Conditional) */}
      {app.status === 'revision_needed' && <RevisionForm applicationId={app.id} />}
    </div>
  );
}
