'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from 'null_ong2-design-system';
import { AdminApiError } from '@/lib/axios/adminAxios';
import type { PageResult } from '@/types/community.types';

const PAGE_SIZE = 20;
/** 메뉴의 대기 건수도 이 키로 시작한다. 하나를 처리하면 목록과 건수가 함께 갱신된다. */
export const RESOLVE_LIST_KEY = ['admin', 'resolve'] as const;

/** 제보, 신고, 점주 신청처럼 "상태별로 보고 처리하는" 목록의 공통 동작. */
export function useResolveList<Item, Status extends string, Payload, Result>(params: {
  name: string;
  initialStatus: Status;
  list: (query: { status: Status; page: number; limit: number }) => Promise<PageResult<Item>>;
  resolve: (payload: Payload) => Promise<Result>;
  onResolved: (result: Result, payload: Payload) => void;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [status, setStatusState] = useState<Status>(params.initialStatus);
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: [...RESOLVE_LIST_KEY, params.name, { status, page }],
    queryFn: () => params.list({ status, page, limit: PAGE_SIZE }),
  });

  const mutation = useMutation({
    mutationFn: params.resolve,
    onSuccess: (result, payload) => {
      queryClient.invalidateQueries({ queryKey: RESOLVE_LIST_KEY });
      // 승인하면 매장과 운영자 목록도 바뀐다.
      queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] });
      params.onResolved(result, payload);
    },
    onError: (error: unknown) => {
      toast.danger(error instanceof AdminApiError ? error.message : '처리하지 못했습니다.');
      // 다른 운영자가 먼저 처리한 경우 목록을 새로 읽어 보여 준다.
      if (error instanceof AdminApiError && error.status === 409) {
        queryClient.invalidateQueries({ queryKey: RESOLVE_LIST_KEY });
      }
    },
  });

  return {
    items: query.data?.items ?? [],
    isLoading: query.isLoading,
    errorMessage: query.error ? (query.error instanceof AdminApiError ? query.error.message : '다시 시도해주세요.') : null,
    status,
    setStatus: (next: Status) => {
      setStatusState(next);
      setPage(1);
    },
    page,
    setPage,
    pageSize: PAGE_SIZE,
    total: query.data?.pagination.total ?? 0,
    resolve: mutation.mutate,
    isResolving: mutation.isPending,
  };
}
