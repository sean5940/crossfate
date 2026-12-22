import type { ReactNode } from "react";

import { KR_BODY } from "@/components/newyear/kr-ui";
import { NewyearNav } from "@/components/newyear/NewyearNav";
import type { NewyearLocale } from "@/server/newyear/texts";

/**
 * 신년 세 화면이 함께 쓰는 판이다. 폭 840 부터 내비가 왼쪽 280 서랍이 되고 본문은 그 끝에서 24 떨어져 시작한다.
 * 내비는 본문을 읽은 뒤에 오도록 DOM 에서 뒤에 두고 넓은 폭에서만 앞으로 보인다.
 */
export function NewyearFrame({ locale, children }: { locale: NewyearLocale; children: ReactNode }) {
  return (
    <div
      className={
        `${KR_BODY} bg-(--kr-bg) text-(--kr-text) break-keep min-[840px]:grid ` +
        "min-[840px]:grid-cols-[280px_minmax(0,1fr)] min-[840px]:gap-6 " +
        "[&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 " +
        "[&_:focus-visible]:outline-(--kr-ottchil) dark:[&_:focus-visible]:outline-(--kr-jagae)"
      }
    >
      <main className="mx-auto min-h-dvh w-full max-w-[640px] min-w-0 px-4 pb-10 min-[1100px]:mx-0 min-[1100px]:max-w-[960px] min-[1100px]:pr-6 min-[1100px]:pl-0">
        {children}
      </main>
      <NewyearNav locale={locale} />
    </div>
  );
}
