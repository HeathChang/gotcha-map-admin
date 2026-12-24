'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Alert, Button, Heading, Input, Label, Modal, Select, Stack, Text, useToast } from 'null_ong2-design-system';
import { listOwnerApplications, resolveOwnerApplication } from '@/api/admin/community.api';
import { listAdminStores } from '@/api/admin/stores.api';
import { usePaginatedSearch } from '@/lib/hooks/usePaginatedSearch';
import { useResolveList } from '@/lib/hooks/useResolveList';
import type { OwnerAccount, OwnerApplication, ResolveStatus } from '@/types/community.types';
import { ListStateView } from '@/ui/common/ListStateView/ListStateView.ui';
import { Pagination } from '@/ui/common/Pagination/Pagination.ui';
import { StatusTabs } from '@/ui/common/StatusTabs/StatusTabs.ui';
import { RESOLVE_STATUS_OPTIONS } from '@/ui/store-reports/StoreReportResolveForm/storeReport.constants';

interface ResolvePayload {
  applicationId: string;
  body: { action: 'approve' | 'reject'; storeId?: string; memo?: string };
}

export function OwnerApplicationListContainer() {
  const toast = useToast();
  const [selected, setSelected] = useState<OwnerApplication | null>(null);
  const [account, setAccount] = useState<OwnerAccount | null>(null);
  const list = useResolveList<OwnerApplication, ResolveStatus, ResolvePayload, { account: OwnerAccount | null }>({
    name: 'owner-applications',
    initialStatus: 'pending',
    list: listOwnerApplications,
    resolve: ({ applicationId, body }) => resolveOwnerApplication(applicationId, body),
    onResolved: (result) => {
      setSelected(null);
      if (result.account) setAccount(result.account);
      else toast.success('신청을 반려했습니다.');
    },
  });

  return (
    <Stack spacing="lg">
      <Stack spacing="2">
        <Heading as="h1" size="lg">
          점주 신청
        </Heading>
        <Text size="sm" color="muted">
          매장 관리자 계정 신청입니다. 승인하면 그 매장만 관리할 수 있는 계정이 만들어집니다. 처리한 신청은 30일 뒤 지워집니다.
        </Text>
      </Stack>
      <StatusTabs options={RESOLVE_STATUS_OPTIONS} value={list.status} onChange={list.setStatus} />
      <ListStateView isLoading={list.isLoading} errorMessage={list.errorMessage} errorTitle="신청을 불러오지 못했습니다">
        {list.items.length === 0 ? (
          <div className="rounded-md border border-admin-border bg-admin-surface p-8 text-center">
            <Text size="sm" color="muted">해당하는 신청이 없습니다.</Text>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-admin-border bg-admin-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-admin-border bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-2">매장</th>
                  <th className="w-28 px-4 py-2">신청한 사람</th>
                  <th className="px-4 py-2">연락처</th>
                  <th className="w-28 px-4 py-2">받은 날</th>
                  <th className="w-24 px-4 py-2 text-right">처리</th>
                </tr>
              </thead>
              <tbody>
                {list.items.map((it) => (
                  <tr key={it.applicationId} className="border-b border-admin-border last:border-b-0 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="font-medium">{it.storeName}</span>
                      {it.storeId ? null : <span className="ml-2 text-xs text-red-600">등록 안 된 매장</span>}
                    </td>
                    <td className="px-4 py-3">{it.applicantName}</td>
                    <td className="px-4 py-3 text-gray-600">{it.phone}, {it.email}</td>
                    <td className="px-4 py-3 text-gray-500">{dayjs(it.createdAt).format('YYYY-MM-DD')}</td>
                    <td className="px-4 py-3 text-right">
                      {it.status === 'pending' ? (
                        <Button variant="secondary" size="sm" onClick={() => setSelected(it)}>
                          확인
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={list.page} pageSize={list.pageSize} total={list.total} onPageChange={list.setPage} />
      </ListStateView>

      <Modal isOpen={selected !== null} onClose={() => setSelected(null)} title="점주 신청 확인" size="lg">
        {selected ? (
          <ApplicationDetail
            key={selected.applicationId}
            application={selected}
            onResolve={(body) => list.resolve({ applicationId: selected.applicationId, body })}
            isSubmitting={list.isResolving}
          />
        ) : null}
      </Modal>

      <Modal isOpen={account !== null} onClose={() => setAccount(null)} title="점주 계정을 만들었습니다">
        {account ? (
          <Stack spacing="lg">
            <Alert variant="warning" title="임시 비밀번호는 지금만 볼 수 있습니다">
              창을 닫기 전에 점주에게 전달하세요. 점주는 로그인한 뒤 오른쪽 위에서 비밀번호를 바꿀 수 있습니다.
            </Alert>
            <dl className="grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
              <dt className="text-gray-500">매장</dt>
              <dd>{account.storeName}</dd>
              <dt className="text-gray-500">로그인 이메일</dt>
              <dd className="select-all">{account.email}</dd>
              <dt className="text-gray-500">임시 비밀번호</dt>
              <dd className="select-all font-mono text-base">{account.temporaryPassword}</dd>
            </dl>
            <div className="flex justify-end">
              <Button variant="primary" onClick={() => setAccount(null)}>
                전달했습니다
              </Button>
            </div>
          </Stack>
        ) : null}
      </Modal>
    </Stack>
  );
}

function ApplicationDetail({
  application,
  onResolve,
  isSubmitting,
}: {
  application: OwnerApplication;
  onResolve: (body: ResolvePayload['body']) => void;
  isSubmitting: boolean;
}) {
  const [storeId, setStoreId] = useState(application.storeId ?? '');
  const [memo, setMemo] = useState('');
  const { searchInput, setSearchInput, debouncedQ } = usePaginatedSearch();
  const needsStore = !application.storeId;
  const stores = useQuery({
    queryKey: ['admin', 'stores', 'picker', debouncedQ],
    queryFn: () => listAdminStores({ q: debouncedQ || undefined, limit: 50 }),
    enabled: needsStore,
  });

  return (
    <Stack spacing="lg">
      <Alert variant="info" title="승인하기 전에 진짜 점주인지 확인하세요">
        {application.storePhone
          ? `등록된 매장 번호 ${application.storePhone}로 전화해 신청한 사람이 맞는지 물어보세요.`
          : '등록된 매장 번호가 없습니다. 사업자등록증 사진을 받거나 매장에 직접 확인하세요.'}
      </Alert>
      <dl className="grid grid-cols-[7rem_1fr] gap-y-1 text-sm">
        <dt className="text-gray-500">매장</dt>
        <dd>{application.storeName}</dd>
        <dt className="text-gray-500">신청한 사람</dt>
        <dd>{application.applicantName}</dd>
        <dt className="text-gray-500">전화</dt>
        <dd>{application.phone}</dd>
        <dt className="text-gray-500">이메일</dt>
        <dd>{application.email}</dd>
        <dt className="text-gray-500">사업자등록번호</dt>
        <dd>{application.businessNumber ?? '적지 않음'}</dd>
        {application.message ? (
          <>
            <dt className="text-gray-500">남긴 말</dt>
            <dd className="whitespace-pre-wrap">{application.message}</dd>
          </>
        ) : null}
      </dl>

      {needsStore ? (
        <Stack spacing="sm">
          <Label htmlFor="owner-store-search">맡길 매장</Label>
          <Input
            id="owner-store-search"
            placeholder="매장명 또는 주소로 검색"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Select
            aria-label="맡길 매장 고르기"
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            options={[
              { value: '', label: stores.isLoading ? '불러오는 중' : '매장을 고르세요' },
              ...(stores.data?.items ?? []).map((s) => ({ value: s.storeId, label: `${s.name} (${s.address})` })),
            ]}
          />
          <Text size="sm" color="muted">
            목록에 없으면 스토어 메뉴에서 매장을 먼저 등록하세요.
          </Text>
        </Stack>
      ) : null}

      <Stack spacing="sm">
        <Label htmlFor="owner-memo">운영 메모</Label>
        <Input id="owner-memo" placeholder="확인한 방법이나 반려 이유" value={memo} onChange={(e) => setMemo(e.target.value)} />
      </Stack>
      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          disabled={isSubmitting}
          onClick={() => onResolve({ action: 'reject', memo: memo.trim() || undefined })}
        >
          반려
        </Button>
        <Button
          variant="primary"
          disabled={isSubmitting || !storeId}
          onClick={() => onResolve({ action: 'approve', storeId, memo: memo.trim() || undefined })}
        >
          {isSubmitting ? '처리 중…' : '승인하고 계정 만들기'}
        </Button>
      </div>
    </Stack>
  );
}
