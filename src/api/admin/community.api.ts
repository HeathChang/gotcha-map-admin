import { delay } from '@/api/admin/_mock/mockHelpers';
import { adminAxios } from '@/lib/axios/adminAxios';
import { ENV } from '@/lib/env';
import type {
  AdminContentReport,
  AdminStoreReport,
  BulkImportResult,
  BulkImportTarget,
  ContentReportStatus,
  ContentTargetType,
  CreateOwnerApplicationPayload,
  OwnerAccount,
  OwnerApplication,
  PageResult,
  ResolveStatus,
  ResolveStoreReportPayload,
} from '@/types/community.types';

interface PageParams {
  page: number;
  limit: number;
}

// 제보와 신고는 실제 이용자 글이 있어야 의미가 있어, mock 모드에서는 빈 목록만 보여 준다.
function emptyPage<T>({ page, limit }: PageParams): Promise<PageResult<T>> {
  return delay({ items: [], pagination: { page, limit, total: 0, totalPages: 0 } });
}

export async function listStoreReports(
  params: PageParams & { status: ResolveStatus },
): Promise<PageResult<AdminStoreReport>> {
  if (ENV.useMockApi) return emptyPage(params);
  const { data } = await adminAxios.get<PageResult<AdminStoreReport>>('/admin/store-reports', { params });
  return data;
}

export async function resolveStoreReport(
  reportId: string,
  payload: ResolveStoreReportPayload,
): Promise<{ storeId: string | null; resolvedCount: number }> {
  const { data } = await adminAxios.patch<{ storeId: string | null; resolvedCount: number }>(
    `/admin/store-reports/${reportId}`,
    payload,
  );
  return data;
}

export async function listContentReports(
  params: PageParams & { status: ContentReportStatus },
): Promise<PageResult<AdminContentReport>> {
  if (ENV.useMockApi) return emptyPage(params);
  const { data } = await adminAxios.get<PageResult<AdminContentReport>>('/admin/content-reports', {
    params,
  });
  return data;
}

export async function resolveContentReport(payload: {
  targetType: ContentTargetType;
  targetId: string;
  action: 'hide' | 'dismiss';
}): Promise<void> {
  await adminAxios.patch('/admin/content-reports', payload);
}

export async function listOwnerApplications(
  params: PageParams & { status: ResolveStatus },
): Promise<PageResult<OwnerApplication>> {
  if (ENV.useMockApi) return emptyPage(params);
  const { data } = await adminAxios.get<PageResult<OwnerApplication>>('/admin/owner-applications', {
    params,
  });
  return data;
}

export async function resolveOwnerApplication(
  applicationId: string,
  payload: { action: 'approve' | 'reject'; storeId?: string; memo?: string },
): Promise<{ account: OwnerAccount | null }> {
  const { data } = await adminAxios.patch<{ account: OwnerAccount | null }>(
    `/admin/owner-applications/${applicationId}`,
    payload,
  );
  return data;
}

/** 로그인하지 않은 점주가 쓰는 신청. 소비자 앱과 같은 주소를 부른다. */
export async function createOwnerApplication(payload: CreateOwnerApplicationPayload): Promise<void> {
  if (ENV.useMockApi) {
    await delay(undefined);
    return;
  }
  await adminAxios.post('/community/owner-applications', payload);
}

export async function bulkImport(
  target: BulkImportTarget,
  rows: ReadonlyArray<Record<string, string>>,
  dryRun: boolean,
): Promise<BulkImportResult> {
  const { data } = await adminAxios.post<BulkImportResult>(
    `/admin/${target}/import`,
    { rows, dryRun },
    // 수백 줄이면 기본 10초를 넘길 수 있다.
    { timeout: 60_000 },
  );
  return data;
}

export async function changeMyPassword(oldPassword: string, newPassword: string): Promise<void> {
  await adminAxios.patch('/admin/me/password', { oldPassword, newPassword });
}
