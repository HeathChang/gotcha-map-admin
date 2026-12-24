import type { CorrectionReason, ResolveStatus } from '@/types/community.types';

export const CORRECTION_REASON_LABEL: Record<CorrectionReason, string> = {
  closed: '문을 닫았어요',
  moved: '위치가 달라요',
  hours: '영업시간이 달라요',
  no_gacha: '가챠 기계가 없어요',
  etc: '그 밖의 정보',
};

export const RESOLVE_STATUS_OPTIONS: ReadonlyArray<{ value: ResolveStatus; label: string }> = [
  { value: 'pending', label: '대기' },
  { value: 'approved', label: '승인' },
  { value: 'rejected', label: '반려' },
];
