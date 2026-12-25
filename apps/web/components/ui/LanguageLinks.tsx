import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { LOCALE_SETTINGS, type AppLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";
import { languageAlternateHref } from "@/lib/i18n/language-links";

/** 언어 이름은 어느 화면에서나 그 언어의 글자로 쓴다. */
const LANGUAGE_NAMES: Readonly<Record<OperatorLocale, string>> = {
  ko: "한국어",
  en: "English",
  ja: "\u65e5\u672c\u8a9e",
  "zh-hant": "\u7e41\u9ad4\u4e2d\u6587",
  th: "ไทย",
  vi: "Tiếng Việt",
};

/** 아주 좁은 폭에서는 옆 여백을 조금 줄인다. 폭 360 에서 일본어 서비스 이름과 언어 셋이 한 줄에 든다. */
const ITEM = "inline-flex min-h-12 min-w-12 items-center justify-center px-2 max-[379px]:px-1.5";

/** 이보다 많이 열리면 줄로 늘어놓지 않고 접는다. 폭 375 머리줄에 여섯 언어를 늘어놓으면 세 줄을 차지한다. */
const INLINE_LIMIT = 3;

/** 한국어와 영어 사이에서는 어느 쪽에서 보든 반대편 링크의 Key 가 `lang_en` 이다(brief UX Key 표). */
function linkKey(prefix: string, to: OperatorLocale): string {
  return `${prefix}.lang_${to === "ko" ? "en" : to.replace("-", "_")}`;
}

/**
 * 고른 언어로 가는 주소다. 한국어는 접두어 없는 주소가 정본이지만 여기서는 `/ko` 를 붙인다.
 * 접두어가 없으면 쿠키에 영어를 고른 기록이 있을 때 Worker 가 영어 화면으로 되돌린다(i18n/locale-route.ts).
 */
function switchHref(pathname: string, from: AppLocale, to: OperatorLocale): string {
  const href = languageAlternateHref(pathname, from, to);
  if (to !== "ko") return href;
  return href === "/" ? "/ko" : `/ko${href}`;
}

/**
 * 언어 고르기 줄이다(ADR-0078 6절). 다른 언어는 `next/link` 가 아니라 보통 링크로 둔다.
 * 언어가 바뀌면 `<html lang>` 과 문구가 함께 바뀌어야 해서 문서를 새로 연다.
 */
export function LanguageLinks({
  locale,
  pathname,
  open,
  uxKeyPrefix,
}: {
  locale: AppLocale;
  pathname: string;
  open: readonly OperatorLocale[];
  uxKeyPrefix: string;
}): JSX.Element {
  const others = open
    .filter((to) => to !== locale)
    .map((to) => (
      <a
        key={to}
        href={switchHref(pathname, locale, to)}
        hrefLang={LOCALE_SETTINGS[to].lang}
        lang={LOCALE_SETTINGS[to].lang}
        data-ux-key={linkKey(uxKeyPrefix, to)}
        className={ITEM}
      >
        {LANGUAGE_NAMES[to]}
      </a>
    ));
  const current = <span className="border-b-2 border-(--kr-hongwha)">{LANGUAGE_NAMES[locale]}</span>;
  const label = frameCopy(locale).languages;
  if (open.length > INLINE_LIMIT) {
    return (
      <nav data-language-links="" aria-label={label} className={`${KR_LABEL} flex justify-end`}>
        <details className="group relative">
          <summary
            data-ux-key={`${uxKeyPrefix}.lang_current`}
            className={`${ITEM} cursor-pointer list-none gap-1.5 font-bold [&::-webkit-details-marker]:hidden`}
          >
            <span className="sr-only">{label}</span>
            {current}
            <svg aria-hidden="true" viewBox="0 0 12 8" className="h-2 w-3 group-open:rotate-180">
              <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </summary>
          <div className="absolute top-full right-0 z-30 flex min-w-40 flex-col border-2 border-(--kr-seam-line) bg-(--kr-bg) [&>a]:justify-start [&>a]:px-4">
            {others}
          </div>
        </details>
      </nav>
    );
  }
  return (
    <nav
      data-language-links=""
      aria-label={label}
      className={`${KR_LABEL} flex min-w-0 flex-wrap items-center justify-end`}
    >
      <span aria-current="true" data-ux-key={`${uxKeyPrefix}.lang_current`} className={`${ITEM} font-bold`}>
        {current}
      </span>
      {others}
    </nav>
  );
}
