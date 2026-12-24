export interface PageResult<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export type ResolveStatus = 'pending' | 'approved' | 'rejected';
export type CorrectionReason = 'closed' | 'moved' | 'hours' | 'no_gacha' | 'etc';

export interface AdminStoreReport {
  reportId: string;
  type: 'new_store' | 'correction';
  storeId: string | null;
  storeName: string;
  lat: number | null;
  lon: number | null;
  locationHint: string | null;
  openingHours: string | null;
  reason: CorrectionReason | null;
  content: string | null;
  imageUrls: string[];
  status: ResolveStatus;
  adminMemo: string | null;
  createdAt: string;
  reporterNickname: string;
  /** 50m 안에 이미 등록된 매장 이름들. 중복 제보 확인용. */
  nearbyStores: string | null;
  /** 같은 매장에 같은 사유로 들어온 제보 수. */
  sameReportCount: number;
}

export interface ResolveStoreReportPayload {
  action: 'approve' | 'reject';
  memo?: string;
  store?: { name: string; address: string; lat: number; lon: number; openingHours?: string };
  closeStore?: boolean;
}

export type ContentTargetType = 'review' | 'stock_post';
export type ContentReportStatus = 'pending' | 'hidden' | 'dismissed';
export type ContentReportReason = 'abuse' | 'spam' | 'false_info' | 'privacy' | 'etc';

export interface AdminContentReport {
  targetType: ContentTargetType;
  targetId: string;
  reportCount: number;
  reasons: ContentReportReason[];
  firstReportedAt: string;
  author: { userId: string; nickname: string };
  storeName: string;
  content: string;
  imageUrls: string[];
}

export interface OwnerApplication {
  applicationId: string;
  storeId: string | null;
  storeName: string;
  storePhone: string | null;
  applicantName: string;
  phone: string;
  email: string;
  businessNumber: string | null;
  message: string | null;
  status: ResolveStatus;
  adminMemo: string | null;
  createdAt: string;
}

export interface OwnerAccount {
  email: string;
  temporaryPassword: string;
  storeName: string | null;
}

export interface CreateOwnerApplicationPayload {
  storeName: string;
  applicantName: string;
  phone: string;
  email: string;
  businessNumber?: string;
  message?: string;
  agreed: boolean;
}

export type BulkImportTarget = 'stores' | 'products';

export interface BulkImportResult {
  dryRun: boolean;
  newCount: number;
  duplicateCount: number;
  errorCount: number;
  results: Array<{
    row: number;
    name: string;
    status: 'new' | 'duplicate' | 'error';
    message?: string;
  }>;
}
