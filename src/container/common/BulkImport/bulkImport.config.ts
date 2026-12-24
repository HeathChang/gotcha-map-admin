import type { BulkImportTarget } from '@/types/community.types';

interface ImportConfig {
  noun: string;
  help: string;
  /** API 필드 → 표 제목. 앞에 있는 제목부터 찾는다. */
  columns: Record<string, ReadonlyArray<string>>;
  required: ReadonlyArray<string>;
  /** 이 칸에 X 를 적은 줄은 등록하지 않는다. */
  excludeColumns: ReadonlyArray<string>;
}

export const BULK_IMPORT_CONFIG: Record<BulkImportTarget, ImportConfig> = {
  stores: {
    noun: '매장',
    help: 'CSV 파일의 첫 줄에 매장명, 도로명주소, 위도, 경도 칸이 있어야 합니다. 전화, 영업시간, 상가업소번호는 있으면 함께 등록합니다. "영업 확인"이나 "가챠 기계 확인" 칸에 X를 적은 줄은 빼고 등록합니다.',
    columns: {
      name: ['매장명'],
      address: ['도로명주소', '주소'],
      lat: ['위도'],
      lon: ['경도'],
      phone: ['전화', '전화번호'],
      openingHours: ['영업시간'],
      externalId: ['상가업소번호'],
    },
    required: ['name', 'address', 'lat', 'lon'],
    excludeColumns: ['영업 확인', '가챠 기계 확인'],
  },
  products: {
    noun: '상품',
    help: 'CSV 파일의 첫 줄에 상품명 칸이 있어야 합니다. 제조사, 분류, 가격, 설명은 있으면 함께 등록합니다. 사진은 등록한 뒤 상품마다 넣습니다.',
    columns: {
      name: ['상품명'],
      manufacturer: ['제조사'],
      category: ['분류'],
      price: ['가격'],
      info: ['설명'],
    },
    required: ['name'],
    excludeColumns: ['등록 확인'],
  },
};

export function toImportRows(target: BulkImportTarget, source: ReadonlyArray<Record<string, string>>) {
  const { columns, required, excludeColumns } = BULK_IMPORT_CONFIG[target];
  const headers = new Set(Object.keys(source[0] ?? {}));
  const headerOf = Object.fromEntries(
    Object.entries(columns).map(([field, names]) => [field, names.find((n) => headers.has(n))]),
  );
  const missingColumns = required.filter((field) => !headerOf[field]).map((field) => columns[field]?.[0] ?? field);
  const kept = source.filter((row) => !excludeColumns.some((c) => row[c]?.trim().toUpperCase() === 'X'));
  return {
    missingColumns,
    skipped: source.length - kept.length,
    rows: kept.map((row) =>
      Object.fromEntries(
        Object.entries(headerOf).flatMap(([field, header]) => (header ? [[field, row[header] ?? '']] : [])),
      ),
    ),
  };
}
