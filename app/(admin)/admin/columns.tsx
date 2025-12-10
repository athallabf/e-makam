'use client';

import { Badge } from '@/components/ui/badge';
import { Application } from '@/types/application';
import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CheckCircle2, Clock, FileCheck2, FileX2, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  pending_verification: {
    label: 'Perlu Verifikasi',
    className: 'bg-yellow-500 text-white',
    icon: Clock,
  },
  revision_needed: {
    label: 'Revisi',
    className: 'bg-orange-500 text-white',
    icon: XCircle,
  },
  verified: {
    label: 'Terverifikasi',
    className: 'bg-blue-500 text-white',
    icon: CheckCircle2,
  },
  allocated: {
    label: 'Selesai',
    className: 'bg-green-500 text-white',
    icon: CheckCircle2,
  },
  completed: {
    label: 'Selesai',
    className: 'bg-green-500 text-white',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Ditolak',
    className: 'bg-red-500 text-white',
    icon: XCircle,
  },
} as const;

function getDocumentCompleteness(app: Application) {
  const requiredDocs = [app.doc_ktp_deceased, app.doc_ktp_heir, app.doc_death_cert, app.doc_rtrw];

  const uploadedCount = requiredDocs.filter(Boolean).length;
  const total = requiredDocs.length;
  const isComplete = uploadedCount === total;

  return { uploadedCount, total, isComplete };
}

export const columns: ColumnDef<Application>[] = [
  {
    accessorKey: 'created_at',
    header: 'Tanggal',
    cell: ({ row }) => {
      const date = new Date(row.getValue('created_at'));
      return (
        <div className="text-sm">
          <div className="font-semibold text-slate-900">
            {format(date, 'dd MMM', { locale: id })}
          </div>
          <div className="text-xs text-slate-500">{format(date, 'yyyy', { locale: id })}</div>
        </div>
      );
    },
  },
  {
    accessorKey: 'deceased_name',
    header: 'Jenazah',
    cell: ({ row }) => {
      const nik = row.original.nik_deceased;
      return (
        <div>
          <div className="font-semibold text-slate-900 mb-0.5">{row.getValue('deceased_name')}</div>
          {nik && <div className="text-xs font-mono text-slate-500">{nik}</div>}
        </div>
      );
    },
  },
  {
    accessorKey: 'heir_name',
    header: 'Ahli Waris',
    cell: ({ row }) => {
      const relation = row.original.heir_relation;
      return (
        <div>
          <div className="font-medium text-slate-900">{row.getValue('heir_name')}</div>
          <div className="text-xs text-slate-500">{relation}</div>
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as Application['status'];
      const config = STATUS_CONFIG[status];
      const Icon = config?.icon;

      return (
        <Badge className={`${config?.className || 'bg-slate-500 text-white'} gap-1 font-medium`}>
          {Icon && <Icon className="w-3 h-3" />}
          {config?.label || status}
        </Badge>
      );
    },
  },
  {
    id: 'documents',
    header: 'Dokumen',
    cell: ({ row }) => {
      const { uploadedCount, total, isComplete } = getDocumentCompleteness(row.original);

      return (
        <div className="flex items-center gap-2">
          {isComplete ? (
            <FileCheck2 className="w-5 h-5 text-green-600" />
          ) : (
            <FileX2 className="w-5 h-5 text-orange-500" />
          )}
          <span
            className={`text-sm font-semibold ${isComplete ? 'text-green-700' : 'text-orange-700'}`}
          >
            {uploadedCount}/{total}
          </span>
        </div>
      );
    },
  },
];
