import type { ReactNode } from "react";

import { KR_BODY } from "@/components/newyear/kr-ui";
import { NewyearCopySeed } from "@/components/newyear/NewyearCopySeed";
import { NewyearNav } from "@/components/newyear/NewyearNav";
import { LanguageLinks } from "@/components/ui/LanguageLinks";
import { openLocales } from "@/i18n/locale-route";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { newyearClientCopy } from "@/server/newyear/locale-packs";

/**
 * 신년 세 화면이 함께 쓰는 판이다. 폭 840 부터 내비가 왼쪽 280 서랍이 되고 본문은 그 끝에서 24 떨어져 시작한다.
 * 내비는 본문을 읽은 뒤에 오도록 DOM 에서 뒤에 두고 넓은 폭에서만 앞으로 보인다.
 * 언어 고르기는 머리줄의 빈 오른쪽에 얹는다. `path` 는 언어 접두어가 없는 지금 주소다.
 * 브라우저 묶음에 문구가 없는 언어는 여기서 그 언어 문구만 넘긴다.
 */
export function NewyearFrame({ locale, path, children }: { locale: NewyearLocale; path: string; children: ReactNode }) {
  // 열린 언어는 빌드 때 박히므로 환경변수 이름을 글자 그대로 적는다.
  const open = openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES });
  const copy = newyearClientCopy(locale);
  const frame = (
    <div
      className={
        `${KR_BODY} bg-(--kr-bg) text-(--kr-text) break-keep min-[840px]:grid ` +
        "min-[840px]:grid-cols-[280px_minmax(0,1fr)] min-[840px]:gap-6 " +
        "[&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 " +
        "[&_:focus-visible]:outline-(--kr-ottchil) dark:[&_:focus-visible]:outline-(--kr-jagae)"
      }
    >
      <main className="relative mx-auto min-h-dvh w-full max-w-[640px] min-w-0 px-4 pb-10 min-[1100px]:mx-0 min-[1100px]:max-w-[960px] min-[1100px]:pr-6 min-[1100px]:pl-0 print:min-h-0 print:max-w-none print:p-0">
        {open.length > 1 && (
          <div data-print-hide="" className="absolute top-1 right-2 z-30 min-[1100px]:right-6">
            <LanguageLinks locale={locale} pathname={path} open={open} uxKeyPrefix="ux.crossfate_s3_design_md.frame" />
          </div>
        )}
        {children}
      </main>
      <NewyearNav locale={locale} />
    </div>
  );
  if (copy === null) return frame;
  return (
    <NewyearCopySeed locale={locale} copy={copy}>
      {frame}
    </NewyearCopySeed>
  );
}
