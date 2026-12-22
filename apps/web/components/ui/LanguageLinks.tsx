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

const ITEM = "inline-flex min-h-12 min-w-12 items-center justify-center px-2";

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
  return (
    <nav
      data-language-links=""
      aria-label={frameCopy(locale).languages}
      className={`${KR_LABEL} flex min-w-0 flex-wrap items-center justify-end`}
    >
      <span aria-current="true" data-ux-key={`${uxKeyPrefix}.lang_current`} className={`${ITEM} font-bold`}>
        <span className="border-b-2 border-(--kr-hongwha)">{LANGUAGE_NAMES[locale]}</span>
      </span>
      {open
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
        ))}
    </nav>
  );
}
