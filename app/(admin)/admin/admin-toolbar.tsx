'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Filter, Search, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

export function AdminToolbar() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  // Local state for instant UI updates
  const [searchValue, setSearchValue] = useState(searchParams.get('q') ?? '');

  // Sync with URL changes (e.g., browser back/forward)
  useEffect(() => {
    setSearchValue(searchParams.get('q') ?? '');
  }, [searchParams]);

  // Optimized search with immediate local update + debounced URL update
  const handleSearchChange = useCallback(
    (value: string) => {
      // Update local state immediately for instant feedback
      setSearchValue(value);

      // Debounce URL update
      const timeoutId = setTimeout(() => {
        const params = new URLSearchParams(searchParams);
        if (value.trim()) {
          params.set('q', value.trim());
        } else {
          params.delete('q');
        }
        replace(`${pathname}?${params.toString()}`, { scroll: false });
      }, 150); // Reduced to 150ms for faster feel

      return () => clearTimeout(timeoutId);
    },
    [searchParams, pathname, replace]
  );

  // Clear search
  const handleClearSearch = useCallback(() => {
    setSearchValue('');
    const params = new URLSearchParams(searchParams);
    params.delete('q');
    replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, pathname, replace]);

  // Handle Filter Status with instant update
  const handleStatusChange = useCallback(
    (status: string) => {
      const params = new URLSearchParams(searchParams);
      if (status && status !== 'all') {
        params.set('status', status);
      } else {
        params.delete('status');
      }
      replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchParams, pathname, replace]
  );

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        <Input
          type="text"
          placeholder="Cari nama jenazah, ahli waris, atau NIK..."
          className="pl-10 pr-10 bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
          value={searchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        {searchValue && (
          <button
            onClick={handleClearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Status Filter */}
      <div className="w-full sm:w-[220px]">
        <Select value={searchParams.get('status') ?? 'all'} onValueChange={handleStatusChange}>
          <SelectTrigger className="bg-white border-slate-300 text-slate-900">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <SelectValue placeholder="Status" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="pending_verification">Perlu Verifikasi</SelectItem>
            <SelectItem value="revision_needed">Menunggu Revisi</SelectItem>
            <SelectItem value="verified">Terverifikasi</SelectItem>
            <SelectItem value="allocated">Selesai/Dialokasi</SelectItem>
            <SelectItem value="rejected">Ditolak</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
