import { enabledLocales } from "@/i18n/config";

import { homeDescription, publicPageTitle } from "./page-seo";
import { listPublicPages } from "./public-pages";
import { absoluteUrl } from "./site-origin";

export const LLMS_TXT_CONTENT_TYPE = "text/markdown; charset=utf-8";

export const LLMS_TXT_SECTIONS: readonly [
  { lang: "ko"; heading: "## 한국어" },
  { lang: "en"; heading: "## English" },
] = [
  { lang: "ko", heading: "## 한국어" },
  { lang: "en", heading: "## English" },
];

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
      if (path !== undefined) lines.push(`- [${publicPageTitle(page, lang)}](${absoluteUrl(path)})`);
    }
  }
  return `${lines.join("\n")}\n`;
}
