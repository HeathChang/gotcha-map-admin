'use client';

import dayjs from 'dayjs';
import { Badge, Button, Heading, Stack, Text, useToast } from 'null_ong2-design-system';
import { listContentReports, resolveContentReport } from '@/api/admin/community.api';
import { useResolveList } from '@/lib/hooks/useResolveList';
import type {
  AdminContentReport,
  ContentReportReason,
  ContentReportStatus,
  ContentTargetType,
} from '@/types/community.types';
import { ListStateView } from '@/ui/common/ListStateView/ListStateView.ui';
import { Pagination } from '@/ui/common/Pagination/Pagination.ui';
import { PhotoStrip } from '@/ui/common/PhotoStrip/PhotoStrip.ui';
import { StatusTabs } from '@/ui/common/StatusTabs/StatusTabs.ui';

const STATUS_OPTIONS: ReadonlyArray<{ value: ContentReportStatus; label: string }> = [
  { value: 'pending', label: '대기' },
  { value: 'hidden', label: '숨김' },
  { value: 'dismissed', label: '문제없음' },
];
const REASON_LABEL: Record<ContentReportReason, string> = {
  abuse: '욕설이나 혐오',
  spam: '광고나 도배',
  false_info: '사실이 아님',
  privacy: '개인정보나 얼굴 노출',
  etc: '그 밖의 문제',
};
const TARGET_LABEL: Record<ContentTargetType, string> = { review: '리뷰', stock_post: '입고 소식' };

export function ContentReportListContainer() {
  const toast = useToast();
  const list = useResolveList<
    AdminContentReport,
    ContentReportStatus,
    { targetType: ContentTargetType; targetId: string; action: 'hide' | 'dismiss' },
    void
  >({
    name: 'content-reports',
    initialStatus: 'pending',
    list: listContentReports,
    resolve: resolveContentReport,
    onResolved: (_result, { action }) =>
      toast.success(action === 'hide' ? '글을 숨겼습니다.' : '문제없음으로 처리했습니다.'),
  });

  return (
    <Stack spacing="lg">
      <Stack spacing="2">
        <Heading as="h1" size="lg">
          신고
        </Heading>
        <Text size="sm" color="muted">
          신고된 리뷰와 입고 소식입니다. 24시간 안에 확인하세요. 숨긴 글은 쓴 사람에게만 보입니다.
        </Text>
      </Stack>
      <StatusTabs options={STATUS_OPTIONS} value={list.status} onChange={list.setStatus} />
      <ListStateView isLoading={list.isLoading} errorMessage={list.errorMessage} errorTitle="신고를 불러오지 못했습니다">
        {list.items.length === 0 ? (
          <div className="rounded-md border border-admin-border bg-admin-surface p-8 text-center">
            <Text size="sm" color="muted">해당하는 신고가 없습니다.</Text>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {list.items.map((report) => (
              <li key={`${report.targetType}-${report.targetId}`} className="rounded-md border border-admin-border bg-admin-surface p-4">
                <div className="flex items-start justify-between gap-4">
                  <Stack spacing="sm">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <Badge variant="danger" size="sm">신고 {report.reportCount}건</Badge>
                      <span className="text-gray-600">{report.reasons.map((r) => REASON_LABEL[r]).join(', ')}</span>
                    </div>
                    <p className="whitespace-pre-wrap break-words text-sm">{report.content}</p>
                    <PhotoStrip urls={report.imageUrls} />
                    <Text size="xs" color="muted">
                      {TARGET_LABEL[report.targetType]}, {report.storeName}, {report.author.nickname},{' '}
                      {dayjs(report.firstReportedAt).format('YYYY-MM-DD HH:mm')} 첫 신고
                    </Text>
                  </Stack>
                  {list.status === 'pending' ? (
                    <div className="flex shrink-0 gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={list.isResolving}
                        onClick={() => list.resolve({ targetType: report.targetType, targetId: report.targetId, action: 'dismiss' })}
                      >
                        문제없음
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={list.isResolving}
                        onClick={() => list.resolve({ targetType: report.targetType, targetId: report.targetId, action: 'hide' })}
                      >
                        글 숨기기
                      </Button>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={list.page} pageSize={list.pageSize} total={list.total} onPageChange={list.setPage} />
      </ListStateView>
    </Stack>
  );
}
