'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { Spinner } from 'null_ong2-design-system';
import { AdminHeader } from '@/ui/common/AdminHeader/AdminHeader.ui';
import { AdminNav } from '@/ui/common/AdminNav/AdminNav.ui';
import { ADMIN_NAV_ITEMS } from '@/ui/common/AdminNav/adminNav.constants';
import { useSession } from '@/lib/auth/SessionProvider';
import { logoutAdmin } from '@/api/admin/auth.api';
import { ChangePasswordModal } from '@/container/common/ChangePassword/ChangePassword.container';
import { usePendingCounts } from './usePendingCounts';

interface AdminShellContainerProps {
  children: ReactNode;
}

export function AdminShellContainer({ children }: AdminShellContainerProps) {
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const { session, isReady, clearSession } = useSession();
  const queryClient = useQueryClient();
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const pendingCounts = usePendingCounts(session?.user.role);

  // H2: 경로→허용역할 인가(ADMIN_NAV_ITEMS 매트릭스). 가장 구체적인(긴) href prefix 로 매칭.
  //     BE 가 모든 /admin/* 에서 role·매장소유권을 강제하지만(1차 방어), member/staff 가 URL·딥링크로
  //     admin 전용 화면(/admins·/audit-logs 등)을 렌더·폼 노출하지 못하도록 클라에서도 차단(심층방어).
  const role = session?.user.role;
  const matchedNav = ADMIN_NAV_ITEMS.filter(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  ).sort((a, b) => b.href.length - a.href.length)[0];
  // fail-closed: 매트릭스에 없는 경로는 "허용"이 아니라 "판단 불가"다. 신규 화면을
  // ADMIN_NAV_ITEMS 에 등록하지 않으면 클라 가드가 조용히 비활성화되던 문제를 막는다.
  // (루트 '/' 는 역할별 랜딩으로 보내는 리다이렉트 전용이라 예외.)
  const isRootLanding = pathname === '/';
  const isRouteAllowed =
    isRootLanding ||
    (matchedNav != null && role != null && matchedNav.allowedRoles.includes(role));
  const landingHref = role
    ? ADMIN_NAV_ITEMS.find((item) => item.allowedRoles.includes(role))?.href ?? '/'
    : '/';

  useEffect(() => {
    if (!isReady) return;
    if (!session) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!isRouteAllowed) {
      router.replace(landingHref);
    }
  }, [isReady, session, isRouteAllowed, landingHref, pathname, router]);

  // 세션 확인 중이거나, 허용되지 않은 경로면 리다이렉트 완료 전까지 콘텐츠를 렌더하지 않는다.
  if (!isReady || !session || !isRouteAllowed) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Spinner size="lg" label="세션 확인 중" />
      </div>
    );
  }

  const endSession = () => {
    clearSession();
    // 계정 전환(공용 운영 PC)에서 이전 운영자의 조회 결과가 캐시에 남지 않도록 비운다.
    // sessionStorage 만 지우면 React Query 인메모리 캐시는 그대로라, 재로그인 직후
    // staleTime 안에서는 이전 사용자의 목록·상세가 잠깐 보일 수 있다.
    queryClient.clear();
    router.replace('/login');
  };

  const handleLogout = async () => {
    await logoutAdmin().catch(() => undefined);
    endSession();
  };

  return (
    <div className="flex h-screen flex-col">
      <AdminHeader
        user={session.user}
        onChangePassword={() => setIsPasswordOpen(true)}
        onLogout={handleLogout}
      />
      <ChangePasswordModal
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
        onChanged={endSession}
      />
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-56 shrink-0 border-r border-admin-border bg-admin-surface p-3">
          <AdminNav
            items={ADMIN_NAV_ITEMS}
            currentPath={pathname}
            role={session.user.role}
            pendingCounts={pendingCounts}
          />
        </aside>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
