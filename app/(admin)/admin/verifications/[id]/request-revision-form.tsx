'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { XCircle } from 'lucide-react';
import { useActionState } from 'react';
import { requestRevision } from '../../actions';

export function RequestRevisionForm({ id }: { id: string }) {
  const [state, formAction, isPending] = useActionState(requestRevision, null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <div className="space-y-2">
        <label htmlFor="notes" className="text-sm font-medium text-slate-700">
          Catatan Revisi <span className="text-red-500">*</span>
        </label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Jelaskan dokumen apa yang perlu diperbaiki atau dilengkapi..."
          className="bg-white border-slate-200 focus:border-red-500 focus:ring-red-500 min-h-[100px]"
          required
        />
        <p className="text-xs text-slate-500">
          Catatan ini akan dikirimkan kepada pemohon.
        </p>
      </div>
      
      {state?.error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200">
          <p className="text-sm text-red-600 font-medium flex items-center gap-2">
            <XCircle className="w-4 h-4" />
            {state.error}
          </p>
        </div>
      )}

      <Button 
        variant="destructive" 
        className="w-full bg-red-600 hover:bg-red-700 text-white" 
        disabled={isPending}
      >
        <XCircle className="w-4 h-4 mr-2" />
        {isPending ? 'Mengirim Permintaan...' : 'Kirim Permintaan Revisi'}
      </Button>
    </form>
  );
}
