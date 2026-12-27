/**
 * 첫 화면 맨 위의 공지 한 줄이다. 전문은 링크로 보낸다.
 * 두 단 배치에서는 두 단을 가로질러 놓인다.
 */
import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import type { Notice } from "@/lib/notice";

export function HomeNotice({ notice }: { notice: Notice | null }): JSX.Element | null {
  if (notice === null) return null;
  return (
    <aside
      className={
        `${KR_CAPTION} mb-2 flex items-center justify-between gap-3 bg-(--kr-yeonchija) px-4 text-(--kr-text) ` +
        "dark:bg-(--kr-ottchil-raised) min-[1100px]:col-span-2 min-[1100px]:mb-0"
      }
    >
      <p className="min-w-0 py-1">{notice.message}</p>
      <Link
        href={notice.href}
        prefetch={false}
        className="inline-flex min-h-12 max-w-[45%] shrink-0 items-center font-bold underline underline-offset-4"
      >
        {notice.linkLabel}
      </Link>
    </aside>
  );
}
