import type { AdminRole } from '@/types/admin.types';

export interface AdminNavItem {
  href: string;
  label: string;
  allowedRoles: ReadonlyArray<AdminRole>;
}

export interface AdminNavProps {
  items: ReadonlyArray<AdminNavItem>;
  currentPath: string;
  role: AdminRole;
  /** 처리할 건수. href 별로 0보다 크면 메뉴 옆에 숫자를 보여 준다. */
  pendingCounts?: Readonly<Record<string, number>>;
}
