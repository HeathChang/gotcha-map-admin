'use client';

import { useQuery } from '@tanstack/react-query';
import { listContentReports, listOwnerApplications, listStoreReports } from '@/api/admin/community.api';
import { RESOLVE_LIST_KEY } from '@/lib/hooks/useResolveList';
import type { AdminRole } from '@/types/admin.types';

const ONE = { status: 'pending', page: 1, limit: 1 } as const;

/** 메뉴에 보여 줄 처리 대기 건수. 권한이 없는 목록은 부르지 않는다. */
export function usePendingCounts(role: AdminRole | undefined): Record<string, number> {
  const canModerate = role === 'admin' || role === 'staff';
  const { data } = useQuery({
    queryKey: [...RESOLVE_LIST_KEY, 'counts', role],
    enabled: canModerate,
    refetchInterval: 60_000,
    queryFn: async () => {
      const [stores, contents, owners] = await Promise.all([
        listStoreReports(ONE),
        listContentReports(ONE),
        role === 'admin' ? listOwnerApplications(ONE) : null,
      ]);
      return {
        '/store-reports': stores.pagination.total,
        '/content-reports': contents.pagination.total,
        '/owner-applications': owners?.pagination.total ?? 0,
      };
    },
  });
  return data ?? {};
}
