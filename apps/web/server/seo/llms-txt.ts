import { enabledLocales } from "@/i18n/config";

import { SITE_LOCALES, hreflangOf, type SiteLocale } from "./locales";
import { homeDescription, publicPageListName } from "./page-seo";
import { listPublicPages } from "./public-pages";
import { absoluteUrl } from "./site-origin";

export const LLMS_TXT_CONTENT_TYPE = "text/markdown; charset=utf-8";

/** 화면이 있는 언어마다 한 절이다. 제목은 그 언어가 스스로를 부르는 이름이라 언어를 더해도 이 파일을 고치지 않는다. */
export const LLMS_TXT_SECTIONS: readonly { lang: SiteLocale; heading: string }[] = SITE_LOCALES.map((lang) => ({
  lang,
  heading: `## ${new Intl.DisplayNames([hreflangOf(lang)], { type: "language" }).of(hreflangOf(lang)) ?? hreflangOf(lang)}`,
}));

/** 서비스 설명과 켜진 언어 절마다 공개 페이지 링크를 낸다. 약관·유형 목록·뽑기 화면은 싣지 않는다(유형 목록은 TASK-2, 뽑기 화면은 ADR-0035 2.1). */
export function buildLlmsTxt(): string {
  const enabled = enabledLocales();
  const pages = listPublicPages().filter((p) => p.kind !== "legal" && p.kind !== "type_index" && p.kind !== "omikuji");
  const lines = ["# crossfate", "", `> ${homeDescription("en")}`];
  for (const { lang, heading } of LLMS_TXT_SECTIONS) {
    if (!enabled.includes(lang)) continue;
    lines.push("", heading, "");
    for (const page of pages) {
      const path = page.paths.get(lang);
      if (path !== undefined) lines.push(`- [${publicPageListName(page, lang)}](${absoluteUrl(path)})`);
    }
  }
  return `${lines.join("\n")}\n`;
}
