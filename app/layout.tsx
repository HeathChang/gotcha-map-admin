import type { Metadata } from 'next';
import { AppProviders } from '@/lib/providers/AppProviders';
import './globals.css';

export const metadata: Metadata = {
  title: 'GachaMap Admin',
  description: 'GachaMap 운영자 백오피스',
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    // 화면 배경이 밝은 색으로 고정돼 있어 부품도 밝은 테마로 맞춘다.
    // 지정하지 않으면 디자인 시스템이 기기의 다크 모드를 따라가 흰 배경에 흰 글자가 된다.
    <html lang="ko" data-theme="light">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
