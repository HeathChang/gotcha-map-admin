import { resolveAdminImageUrl } from '@/lib/imageUrl';

/** 이용자가 올린 사진. 누르면 새 탭에서 크게 본다. */
export function PhotoStrip({ urls }: { urls: ReadonlyArray<string> }) {
  if (urls.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {urls.map((url, index) => {
        const src = resolveAdminImageUrl(url) ?? '';
        return (
          <a key={url} href={src} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- API 서버의 업로드 파일이라 next/image 도메인 설정 대상이 아니다 */}
            <img src={src} alt={`첨부 사진 ${index + 1}`} className="h-16 w-16 rounded border border-admin-border object-cover" />
          </a>
        );
      })}
    </div>
  );
}
