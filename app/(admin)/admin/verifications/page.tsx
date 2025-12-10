import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default async function VerificationListPage() {
  const supabase = await createClient();

  // Fetch pending applications
  const { data: apps } = await supabase
    .from('applications')
    .select('*, profiles(full_name)')
    .eq('status', 'pending_verification')
    .order('created_at', { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Antrian Verifikasi</h1>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <AlertCircle className="w-4 h-4" />
          <span>{apps?.length || 0} Menunggu</span>
        </div>
      </div>

      <div className="grid gap-4">
        {apps?.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-slate-200 text-slate-500">
            <p>Tidak ada pengajuan yang perlu diverifikasi saat ini.</p>
          </div>
        ) : (
          apps?.map((app) => (
            <Card key={app.id} className="bg-white border-slate-200 hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg text-slate-900">{app.deceased_name}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Menunggu
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">
                    Pelapor: <span className="font-medium text-slate-700">{app.profiles?.full_name || 'N/A'}</span> • NIK Jenazah: {app.nik_deceased}
                  </p>
                  <p className="text-xs text-slate-400">
                    Diajukan pada {new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                
                <Button asChild>
                  <Link href={`/admin/verifications/${app.id}`}>
                    Periksa Dokumen
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}