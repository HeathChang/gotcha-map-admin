'use client';

import { useState } from 'react';
import dayjs from 'dayjs';
import { Button, Heading, Modal, Stack, Text, useToast } from 'null_ong2-design-system';
import { listStoreReports, resolveStoreReport } from '@/api/admin/community.api';
import { useResolveList } from '@/lib/hooks/useResolveList';
import type { AdminStoreReport, ResolveStatus, ResolveStoreReportPayload } from '@/types/community.types';
import { ListStateView } from '@/ui/common/ListStateView/ListStateView.ui';
import { Pagination } from '@/ui/common/Pagination/Pagination.ui';
import { StatusTabs } from '@/ui/common/StatusTabs/StatusTabs.ui';
import { StoreReportResolveForm } from '@/ui/store-reports/StoreReportResolveForm/StoreReportResolveForm.ui';
import {
  CORRECTION_REASON_LABEL,
  RESOLVE_STATUS_OPTIONS,
} from '@/ui/store-reports/StoreReportResolveForm/storeReport.constants';

function summaryOf(report: AdminStoreReport): string {
  if (report.type === 'new_store') {
    return report.nearbyStores ? `50m 안에 ${report.nearbyStores} 있음` : (report.locationHint ?? '근처에 등록된 매장 없음');
  }
  const reason = report.reason ? CORRECTION_REASON_LABEL[report.reason] : '';
  return report.sameReportCount > 1 ? `${reason} (${report.sameReportCount}명)` : reason;
}

export function StoreReportListContainer() {
  const toast = useToast();
  const [selected, setSelected] = useState<AdminStoreReport | null>(null);
  const list = useResolveList<
    AdminStoreReport,
    ResolveStatus,
    { reportId: string; payload: ResolveStoreReportPayload },
    { resolvedCount: number }
  >({
    name: 'store-reports',
    initialStatus: 'pending',
    list: listStoreReports,
    resolve: ({ reportId, payload }) => resolveStoreReport(reportId, payload),
    onResolved: (result, { payload }) => {
      const verb = payload.action === 'approve' ? '승인했습니다.' : '반려했습니다.';
      toast.success(result.resolvedCount > 1 ? `같은 제보 ${result.resolvedCount}건을 함께 ${verb}` : `제보를 ${verb}`);
      setSelected(null);
    },
  });

  return (
    <Stack spacing="lg">
      <Stack spacing="2">
        <Heading as="h1" size="lg">
          제보
        </Heading>
        <Text size="sm" color="muted">
          이용자가 보낸 새 매장과 정보 수정 제안입니다. 승인해야 앱에 반영됩니다.
        </Text>
      </Stack>
      <StatusTabs options={RESOLVE_STATUS_OPTIONS} value={list.status} onChange={list.setStatus} />
      <ListStateView isLoading={list.isLoading} errorMessage={list.errorMessage} errorTitle="제보를 불러오지 못했습니다">
        {list.items.length === 0 ? (
          <div className="rounded-md border border-admin-border bg-admin-surface p-8 text-center">
            <Text size="sm" color="muted">해당하는 제보가 없습니다.</Text>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-admin-border bg-admin-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-admin-border bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="w-24 px-4 py-2">종류</th>
                  <th className="px-4 py-2">매장</th>
                  <th className="px-4 py-2">내용</th>
                  <th className="w-28 px-4 py-2">받은 날</th>
                  <th className="w-24 px-4 py-2 text-right">처리</th>
                </tr>
              </thead>
              <tbody>
                {list.items.map((report) => (
                  <tr key={report.reportId} className="border-b border-admin-border last:border-b-0 hover:bg-gray-50">
                    <td className="px-4 py-3">{report.type === 'new_store' ? '새 매장' : '수정 제안'}</td>
                    <td className="px-4 py-3 font-medium">{report.storeName}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {report.status === 'rejected' ? `반려: ${report.adminMemo ?? ''}` : summaryOf(report)}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{dayjs(report.createdAt).format('YYYY-MM-DD')}</td>
                    <td className="px-4 py-3 text-right">
                      {report.status === 'pending' ? (
                        <Button variant="secondary" size="sm" onClick={() => setSelected(report)}>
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

      <Modal
        isOpen={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.type === 'new_store' ? '새 매장 제보' : `수정 제안: ${selected?.storeName ?? ''}`}
        size="lg"
      >
        {selected ? (
          <StoreReportResolveForm
            key={selected.reportId}
            report={selected}
            onSubmit={(payload) => list.resolve({ reportId: selected.reportId, payload })}
            isSubmitting={list.isResolving}
          />
        ) : null}
      </Modal>
    </Stack>
  );
}
