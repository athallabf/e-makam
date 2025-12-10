// ==================== app/(admin)/admin/verifications/[id]/page.tsx ====================
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle,
  FileText,
  Mail,
  Phone,
  User,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DocPreviewModal } from '../../../components/doc-preview-modal';
import { approveDocuments } from '../../actions';
import { RequestRevisionForm } from './request-revision-form';

export default async function VerificationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: app } = await supabase
    .from('applications')
    .select('*, profiles(full_name, email, phone)')
    .eq('id', id)
    .single();

  if (!app) notFound();

  const getFileUrl = async (path: string | null) => {
    if (!path) return null;
    const { data } = await supabase.storage.from('documents').createSignedUrl(path, 3600);
    return data?.signedUrl || null;
  };

  const documents = [
    {
      label: 'KTP Jenazah',
      path: app.doc_ktp_deceased,
      url: await getFileUrl(app.doc_ktp_deceased),
      required: true,
    },
    {
      label: 'KTP Ahli Waris',
      path: app.doc_ktp_heir,
      url: await getFileUrl(app.doc_ktp_heir),
      required: true,
    },
    {
      label: 'Surat Kematian',
      path: app.doc_death_cert,
      url: await getFileUrl(app.doc_death_cert),
      required: true,
    },
    {
      label: 'Surat RT/RW',
      path: app.doc_rtrw,
      url: await getFileUrl(app.doc_rtrw),
      required: true,
    },
  ];

  const allDocsUploaded = documents.every((doc) => doc.path && doc.url);
  const uploadedCount = documents.filter((doc) => doc.path && doc.url).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm" className="hover:bg-slate-100">
              <Link href="/admin/verifications">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Kembali
              </Link>
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">Verifikasi Dokumen</h1>
          </div>
          <p className="text-slate-600 ml-24">
            Review dan verifikasi kelengkapan dokumen pengajuan makam
          </p>
        </div>

        <StatusBadge status={app.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Data & Documents */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Info */}
          <Card className="border-slate-200 shadow-sm bg-slate-50">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-slate-900 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informasi Pengajuan
                </CardTitle>
                <Badge variant="outline" className="text-xs text-slate-900">
                  <Calendar className="w-3 h-3 mr-1" />
                  {format(new Date(app.created_at), 'dd MMM yyyy', { locale: localeId })}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Deceased Info */}
                <div className="space-y-3">
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Data Jenazah
                  </div>
                  <div>
                    <div className="font-semibold text-lg text-slate-900">{app.deceased_name}</div>
                    <div className="text-sm text-slate-600 mt-1">
                      NIK: <span className="font-mono">{app.nik_deceased}</span>
                    </div>
                    <div className="text-sm text-slate-600">
                      Tanggal Wafat:{' '}
                      {format(new Date(app.date_of_death), 'dd MMMM yyyy', { locale: localeId })}
                    </div>
                  </div>
                </div>

                {/* Heir Info */}
                <div className="space-y-3">
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Data Ahli Waris (Pemohon)
                  </div>
                  <div>
                    <div className="font-semibold text-lg text-slate-900">{app.heir_name}</div>
                    <div className="text-sm text-slate-600 mt-1">
                      NIK: <span className="font-mono">{app.heir_nik}</span>
                    </div>
                    <div className="text-sm text-slate-600">Hubungan: {app.heir_relation}</div>
                    {app.profiles?.email && (
                      <div className="flex items-center gap-1 text-sm text-slate-600 mt-2">
                        <Mail className="w-3.5 h-3.5" />
                        {app.profiles.email}
                      </div>
                    )}
                    {app.profiles?.phone && (
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Phone className="w-3.5 h-3.5" />
                        {app.profiles.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Dokumen Pendukung
                </CardTitle>
                <Badge
                  variant="outline"
                  className={`${
                    allDocsUploaded
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {uploadedCount}/{documents.length} Lengkap
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {documents.map((doc, index) => (
                  <DocumentItem
                    key={index}
                    label={doc.label}
                    url={doc.url}
                    path={doc.path}
                    required={doc.required}
                    applicationId={id}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Revision Notes (if any) */}
          {app.revision_notes && (
            <Card className="border-orange-200 bg-orange-50 shadow-sm">
              <CardHeader className="border-b border-orange-100">
                <CardTitle className="text-orange-900 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Catatan Revisi
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-sm text-orange-800 whitespace-pre-wrap">{app.revision_notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Actions */}
        <div className="space-y-6">
          <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white shadow-sm sticky top-6">
            <CardHeader className="border-b border-blue-100">
              <CardTitle className="text-blue-900 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Keputusan Verifikasi
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-slate-900">{uploadedCount}</div>
                  <div className="text-xs text-slate-600">Dokumen</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-slate-900">
                    {documents.length - uploadedCount}
                  </div>
                  <div className="text-xs text-slate-600">Kurang</div>
                </div>
              </div>

              {/* Approve Button */}
              {allDocsUploaded && (
                <form
                  action={async () => {
                    'use server';
                    await approveDocuments(id);
                  }}
                >
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    size="lg"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Setujui & Verifikasi
                  </Button>
                  <p className="text-xs text-slate-600 mt-2 text-center">
                    Semua dokumen lengkap dan valid
                  </p>
                </form>
              )}

              {!allDocsUploaded && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                  <AlertCircle className="w-5 h-5 text-amber-600 mx-auto mb-2" />
                  <p className="text-xs text-amber-800">
                    Dokumen belum lengkap. Minta revisi untuk melengkapi.
                  </p>
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-gradient-to-br from-blue-50 to-white px-2 text-slate-600 font-medium">
                    atau
                  </span>
                </div>
              </div>

              {/* Revision Form */}
              <RequestRevisionForm id={id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Status Badge Component
function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string; icon: any }> = {
    pending_verification: {
      label: 'Menunggu Verifikasi',
      className: 'bg-amber-100 text-amber-800 border-amber-300',
      icon: AlertCircle,
    },
    revision_needed: {
      label: 'Perlu Revisi',
      className: 'bg-orange-100 text-orange-800 border-orange-300',
      icon: XCircle,
    },
    verified: {
      label: 'Terverifikasi',
      className: 'bg-blue-100 text-blue-800 border-blue-300',
      icon: CheckCircle,
    },
    allocated: {
      label: 'Dialokasi',
      className: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      icon: CheckCircle,
    },
  };

  const current = config[status] || config.pending_verification;
  const Icon = current.icon;

  return (
    <Badge className={`${current.className} px-4 py-2 text-sm font-medium`}>
      <Icon className="w-4 h-4 mr-2" />
      {current.label}
    </Badge>
  );
}

// Document Item Component with individual revision
function DocumentItem({
  label,
  url,
  path,
  required,
  applicationId,
}: {
  label: string;
  url: string | null;
  path: string | null;
  required: boolean;
  applicationId: string;
}) {
  const hasDocument = path && url;

  return (
    <div
      className={`flex items-center justify-between p-4 border rounded-lg transition-all ${
        hasDocument
          ? 'bg-emerald-50 border-emerald-200'
          : 'bg-slate-50 border-slate-200 border-dashed'
      }`}
    >
      <div className="flex items-center gap-3">
        {hasDocument ? (
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
        ) : (
          <XCircle className="w-5 h-5 text-slate-400 flex-shrink-0" />
        )}
        <div>
          <div className="font-medium text-sm text-slate-900 flex items-center gap-2">
            {label}
            {required && <span className="text-xs text-red-600">*</span>}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {hasDocument ? 'Tersedia' : 'Belum diunggah'}
          </div>
        </div>
      </div>

      {hasDocument && url && <DocPreviewModal label={label} url={url} path={path} />}
    </div>
  );
}
