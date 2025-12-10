'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Download, Eye } from 'lucide-react';

interface DocPreviewModalProps {
  label: string;
  url: string;
  path: string | null; // Path database (misal: 'user_123/ktp.jpg') untuk cek ekstensi
}

export function DocPreviewModal({ label, url, path }: DocPreviewModalProps) {
  if (!path || url === '#') {
    return (
      <Button size="sm" variant="ghost" disabled className="text-slate-400">
        File Tidak Ada
      </Button>
    );
  }

  // Cek ekstensi file sederhana
  const isPdf = path.toLowerCase().endsWith('.pdf');
  // Regex untuk cek gambar
  const isImage = path.match(/\.(jpg|jpeg|png|webp)$/i);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="gap-2 bg-white text-slate-700 border-slate-300 hover:bg-slate-100 hover:text-slate-900"
        >
          <Eye className="w-4 h-4" />
          Preview
        </Button>
      </DialogTrigger>

      {/* max-w-4xl agar modal lebar, h-[85vh] agar tinggi */}
      <DialogContent className="max-w-4xl w-full h-[85vh] flex flex-col bg-white text-slate-900 border-slate-200 p-0">
        <DialogHeader className="border-b border-slate-100 p-4 pb-2">
          <DialogTitle className="flex justify-between items-center pr-8 text-slate-900">
            <span>Preview: {label}</span>
            <Button
              asChild
              size="sm"
              variant="secondary"
              className="bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              <a href={url} target="_blank" rel="noreferrer" download>
                <Download className="w-4 h-4 mr-2" /> Download Asli
              </a>
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 bg-slate-50 overflow-auto flex items-center justify-center p-4">
          {isPdf ? (
            <iframe
              src={`${url}#toolbar=0`}
              className="w-full h-full rounded shadow-sm bg-white border border-slate-200"
              title={label}
            />
          ) : isImage ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={url}
              alt={label}
              className="max-w-full max-h-full object-contain shadow-md rounded"
            />
          ) : (
            <div className="text-center text-slate-500">
              <p>Format file tidak didukung untuk preview langsung.</p>
              <Button asChild className="mt-4 bg-slate-900 text-white hover:bg-slate-800">
                <a href={url} target="_blank" rel="noreferrer">
                  Buka di Tab Baru
                </a>
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
