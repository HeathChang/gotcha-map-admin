'use client';

import { useForm } from 'react-hook-form';
import { Button, Checkbox, Input, Label, Stack, Text } from 'null_ong2-design-system';
import { PhotoStrip } from '@/ui/common/PhotoStrip/PhotoStrip.ui';
import type { AdminStoreReport, ResolveStoreReportPayload } from '@/types/community.types';
import { CORRECTION_REASON_LABEL } from './storeReport.constants';

interface FormValues {
  name: string;
  address: string;
  lat: number;
  lon: number;
  openingHours: string;
  closeStore: boolean;
  memo: string;
}

interface StoreReportResolveFormProps {
  report: AdminStoreReport;
  onSubmit: (payload: ResolveStoreReportPayload) => void;
  isSubmitting: boolean;
}

export function StoreReportResolveForm({ report, onSubmit, isSubmitting }: StoreReportResolveFormProps) {
  const isNew = report.type === 'new_store';
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      name: report.storeName,
      address: '',
      lat: report.lat ?? undefined,
      lon: report.lon ?? undefined,
      openingHours: report.openingHours ?? '',
      closeStore: report.reason === 'closed' || report.reason === 'no_gacha',
      memo: '',
    },
  });

  const approve = handleSubmit((v) => {
    onSubmit({
      action: 'approve',
      memo: v.memo.trim() || undefined,
      ...(isNew
        ? {
            store: {
              name: v.name.trim(),
              address: v.address.trim(),
              lat: Number(v.lat),
              lon: Number(v.lon),
              openingHours: v.openingHours.trim() || undefined,
            },
          }
        : { closeStore: v.closeStore }),
    });
  });

  // 반려는 이유만 있으면 된다. 매장 입력칸이 비어 있어도 막지 않는다.
  const reject = () => {
    const memo = getValues('memo').trim();
    if (!memo) {
      setError('memo', { message: '반려할 때는 이유를 적어주세요. 제보한 사람에게 보입니다.' });
      return;
    }
    onSubmit({ action: 'reject', memo });
  };

  return (
    <form onSubmit={approve} noValidate>
      <Stack spacing="lg">
        <dl className="grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
          <dt className="text-gray-500">제보한 사람</dt>
          <dd>{report.reporterNickname}</dd>
          {report.reason ? (
            <>
              <dt className="text-gray-500">내용</dt>
              <dd>
                {CORRECTION_REASON_LABEL[report.reason]}
                {report.sameReportCount > 1 ? ` (${report.sameReportCount}명)` : ''}
              </dd>
            </>
          ) : null}
          {report.content ? (
            <>
              <dt className="text-gray-500">자세한 내용</dt>
              <dd className="whitespace-pre-wrap">{report.content}</dd>
            </>
          ) : null}
          {report.locationHint ? (
            <>
              <dt className="text-gray-500">자세한 위치</dt>
              <dd>{report.locationHint}</dd>
            </>
          ) : null}
          {report.nearbyStores ? (
            <>
              <dt className="text-gray-500">근처 매장</dt>
              <dd className="text-red-600">50m 안에 {report.nearbyStores} 있음</dd>
            </>
          ) : null}
        </dl>
        <PhotoStrip urls={report.imageUrls} />

        {isNew ? (
          <>
            <Stack spacing="sm">
              <Label htmlFor="report-name" required>
                매장명
              </Label>
              <Input id="report-name" {...register('name', { validate: (v) => !!v.trim() || '매장명을 입력해주세요.' })} />
              {errors.name ? <Text size="sm" color="danger">{errors.name.message}</Text> : null}
            </Stack>
            <Stack spacing="sm">
              <Label htmlFor="report-address" required>
                주소
              </Label>
              <Input
                id="report-address"
                placeholder="지도에서 위치를 확인하고 적어주세요"
                {...register('address', { validate: (v) => !!v.trim() || '주소를 입력해주세요.' })}
              />
              {errors.address ? <Text size="sm" color="danger">{errors.address.message}</Text> : null}
              <a
                className="text-sm text-admin-accent underline"
                href={`https://map.naver.com/p/search/${report.lat},${report.lon}`}
                target="_blank"
                rel="noreferrer"
              >
                제보한 위치를 네이버 지도에서 보기
              </a>
            </Stack>
            <div className="grid grid-cols-2 gap-3">
              <Stack spacing="sm">
                <Label htmlFor="report-lat">위도</Label>
                <Input id="report-lat" type="number" step="any" {...register('lat', { valueAsNumber: true, validate: (v) => Number.isFinite(v) || '숫자로 입력해주세요.' })} />
                {errors.lat ? <Text size="sm" color="danger">{errors.lat.message}</Text> : null}
              </Stack>
              <Stack spacing="sm">
                <Label htmlFor="report-lon">경도</Label>
                <Input id="report-lon" type="number" step="any" {...register('lon', { valueAsNumber: true, validate: (v) => Number.isFinite(v) || '숫자로 입력해주세요.' })} />
                {errors.lon ? <Text size="sm" color="danger">{errors.lon.message}</Text> : null}
              </Stack>
            </div>
            <Stack spacing="sm">
              <Label htmlFor="report-hours">영업시간</Label>
              <Input id="report-hours" {...register('openingHours')} />
            </Stack>
          </>
        ) : (
          <Stack spacing="sm">
            <Checkbox
              label="이 매장을 지도에서 숨기기"
              checked={watch('closeStore')}
              onChange={(checked) => setValue('closeStore', checked)}
            />
            <Text size="sm" color="muted">
              위치나 영업시간이 바뀐 경우에는 스토어 메뉴에서 먼저 고친 뒤 승인하세요.
            </Text>
          </Stack>
        )}

        <Stack spacing="sm">
          <Label htmlFor="report-memo">제보한 사람에게 남길 말</Label>
          <Input id="report-memo" placeholder="반려할 때는 꼭 적어주세요" {...register('memo')} />
          {errors.memo ? <Text size="sm" color="danger">{errors.memo.message}</Text> : null}
        </Stack>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={reject} disabled={isSubmitting}>
            반려
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? '처리 중…' : isNew ? '승인하고 매장 등록' : '승인'}
          </Button>
        </div>
      </Stack>
    </form>
  );
}
