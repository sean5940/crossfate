import type { JSX, ReactNode } from "react";

import { JagaeBand } from "@/components/newyear/JagaeBand";
import { KR_BODY, KR_BRAND } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { LanguageLinks } from "@/components/ui/LanguageLinks";
import { ScreenNav } from "@/components/ui/ScreenNav";
import type { AppLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";

const SERVICE_NAME_UX_KEY = "ux.home_first_screen_ac.01.service_name";

/** 라우터는 `/ko/...` 를, 공개 주소는 접두 없는 경로를 준다. 둘 다 접두를 떼어 같은 경로로 본다. */
function screenPath(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "ko" || segments[0] === "en") segments.shift();
  return `/${segments.join("/")}`;
}

/** 결과 화면은 머리줄의 `title` 이 서비스 이름 줄이라 서랍에 이름을 또 두지 않는다(ADR-0054 2.3). 결제 화면은 아니다. */
function isResultPath(path: string): boolean {
  return /^\/result\/[^/]+$/.test(path);
}

/** 언어 줄의 Key 앞부분이다. 화면 명세가 번호를 준 화면만 그 번호를 쓴다. */
function languageKeyPrefix(path: string): string {
  if (path === "/") return "ux.crossfate_s3_design_md.01";
  if (path === "/santong") return "ux.crossfate_s3_design_md.02";
  if (path.startsWith("/santong/result/")) return "ux.crossfate_s3_design_md.03";
  if (path === "/manse") return "ux.manse_daily_taekil_i2.01";
  if (path === "/iljin") return "ux.manse_daily_taekil_i2.02";
  if (path === "/taekil") return "ux.manse_daily_taekil_i2.03";
  return "ux.crossfate_s3_design_md.frame";
}

/**
 * 머리줄·본문·내비게이션을 두르는 공통 틀이다(ADR-0078 6절). `title` 이 없으면 머리줄에 서비스 이름을 둔다.
 * `open` 이 빈 목록이면 언어 고르기를 두지 않는다.
 * 폭 840 부터 내비가 왼쪽 280 서랍이 되고 본문은 24 떨어져 304 에서 시작한다.
 * 내비는 본문을 읽은 뒤에 오도록 DOM 에서 뒤에 둔다.
 */
export function ScreenFrame({
  locale,
  pathname,
  open,
  title,
  layout = "single",
  children,
}: {
  locale: AppLocale;
  pathname: string;
  open: readonly OperatorLocale[];
  title?: ReactNode;
  layout?: "single" | "two-column";
  children: ReactNode;
}): JSX.Element {
  const path = screenPath(pathname);
  return (
    <div
      data-screen-frame=""
      className={
        `${KR_BODY} bg-(--kr-bg) text-(--kr-text) break-keep min-[840px]:grid ` +
        "min-[840px]:grid-cols-[280px_minmax(0,1fr)] min-[840px]:gap-6 " +
        "[&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 " +
        "[&_:focus-visible]:outline-(--kr-ottchil) dark:[&_:focus-visible]:outline-(--kr-jagae)"
      }
    >
      <div className="mx-auto min-h-dvh w-full max-w-[640px] min-w-0 px-4 pb-10 min-[840px]:mx-0 min-[840px]:max-w-[944px] min-[840px]:pr-6 min-[840px]:pl-0">
        <header
          data-frame-chrome=""
          className="relative flex min-h-16 items-center justify-between gap-3 min-[840px]:min-h-[72px]"
        >
          <div className="absolute -inset-x-4 top-0 min-[840px]:hidden">
            <JagaeBand />
          </div>
          {title === undefined ? (
            // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
            <p
              data-ux-key={path === "/" ? SERVICE_NAME_UX_KEY : undefined}
              className={`${KR_BRAND} shrink-0 min-[840px]:hidden`}
            >
              {frameCopy(locale).brand}
            </p>
          ) : (
            <div className={`${KR_BRAND} min-w-0`}>{title}</div>
          )}
          {open.length === 0 ? null : (
            <div className="ml-auto min-w-0">
              <LanguageLinks locale={locale} pathname={pathname} open={open} uxKeyPrefix={languageKeyPrefix(path)} />
            </div>
          )}
        </header>
        <main
          className={`w-full max-w-[920px] min-w-0 ${
            layout === "two-column"
              ? "min-[1100px]:grid min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)] min-[1100px]:gap-6"
              : ""
          }`}
        >
          {children}
        </main>
      </div>
      <ScreenNav locale={locale} path={path} showBrand={!isResultPath(path)} />
    </div>
  );
}
