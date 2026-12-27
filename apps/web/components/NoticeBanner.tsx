import { Link } from "@/components/ui/Link";
import { patchClass } from "@/components/ui/Patch";
import type { Notice } from "@/lib/notice";

/**
 * 첫 화면 맨 위의 공지 띠. 문구·링크·기간은 값으로 받고, 기간 밖이면 notice 가 null 이라
 * 아무것도 그리지 않는다. 법적 공지라 기간 내내 보여야 해서 닫기 버튼을 두지 않는다.
 */
export function NoticeBanner({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  return (
    <aside data-ui="patch" className={`mb-6 ${patchClass("kr-yeonchija")}`}>
      <p className="break-keep">{notice.message}</p>
      <Link
        href={notice.href}
        className="mt-1 inline-flex min-h-12 items-center font-bold underline underline-offset-4"
      >
        {notice.linkLabel}
      </Link>
    </aside>
  );
}
