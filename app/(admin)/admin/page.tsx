import { createClient } from '@/lib/supabase/server';
import { Application } from '@/types/application';
import { AdminToolbar } from './admin-toolbar';
import { columns } from './columns';
import { DataTable } from './data-table';

export default async function AdminAllDataPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q, status } = await searchParams;
  const supabase = await createClient();

  // Build Query
  let query = supabase.from('applications').select('*, profiles(full_name, email)');

  // Apply Status Filter FIRST
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  // CASE-INSENSITIVE SEARCH using LOWER() with trigram indexes
  if (q && q.trim()) {
    const searchTerm = q.trim().toLowerCase(); // Convert to lowercase

    // Use LIKE with LOWER() for case-insensitive partial matching
    // The trigram indexes on LOWER(column) make this fast!
    query = query.or(
      `deceased_name.ilike.%${searchTerm}%,` +
        `nik_deceased.ilike.%${searchTerm}%,` +
        `heir_name.ilike.%${searchTerm}%,` +
        `heir_nik.ilike.%${searchTerm}%`
    );
  }

  // Apply Sorting
  query = query.order('created_at', { ascending: false });

  const { data: apps, error } = await query;

  if (error) {
    console.error('Database error:', error);
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-red-800 font-medium">Error: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Semua Data Pendaftaran</h1>
        <p className="text-slate-600">Kelola semua pengajuan makam masuk, revisi, dan selesai.</p>
      </div>

      {/* Toolbar */}
      <AdminToolbar />

      {/* Data Table */}
      <DataTable columns={columns} data={(apps as Application[]) || []} />
    </div>
  );
}

// // ==================== ALTERNATIVE: With Ranking & Fallback ====================
// // Use this version if you want relevance scoring or fallback to ILIKE

// export async function AdminAllDataPageWithRanking({
//   searchParams,
// }: {
//   searchParams: Promise<{ q?: string; status?: string }>;
// }) {
//   const { q, status } = await searchParams;
//   const supabase = await createClient();

//   let apps;
//   let error;

//   // Try Full-Text Search first
//   if (q && q.trim()) {
//     const ftsQuery = supabase
//       .from('applications')
//       .select('*, profiles(full_name, email)')
//       .textSearch('fts_document', q.trim(), {
//         type: 'websearch',
//         config: 'indonesian',
//       });

//     if (status && status !== 'all') {
//       ftsQuery.eq('status', status);
//     }

//     const result = await ftsQuery.order('created_at', { ascending: false });

//     apps = result.data;
//     error = result.error;

//     // Fallback to ILIKE if FTS returns no results
//     if (!error && (!apps || apps.length === 0)) {
//       const fallbackQuery = supabase
//         .from('applications')
//         .select('*, profiles(full_name, email)')
//         .or(
//           `deceased_name.ilike.%${q.trim()}%,nik_deceased.ilike.%${q.trim()}%,heir_name.ilike.%${q.trim()}%,heir_nik.ilike.%${q.trim()}%`
//         );

//       if (status && status !== 'all') {
//         fallbackQuery.eq('status', status);
//       }

//       const fallbackResult = await fallbackQuery.order('created_at', { ascending: false });
//       apps = fallbackResult.data;
//       error = fallbackResult.error;
//     }
//   } else {
//     // No search query - just filter and sort
//     let query = supabase.from('applications').select('*, profiles(full_name, email)');

//     if (status && status !== 'all') {
//       query = query.eq('status', status);
//     }

//     const result = await query.order('created_at', { ascending: false });
//     apps = result.data;
//     error = result.error;
//   }

//   if (error) {
//     return (
//       <div className="rounded-lg border border-red-200 bg-red-50 p-4">
//         <p className="text-red-800 font-medium">Error: {error.message}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6 max-w-7xl">
//       <div className="space-y-1">
//         <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Semua Data Pendaftaran</h1>
//         <p className="text-slate-600">Kelola semua pengajuan makam masuk, revisi, dan selesai.</p>
//       </div>

//       <AdminToolbar />
//       <DataTable columns={columns} data={(apps as Application[]) || []} />
//     </div>
//   );
// }
