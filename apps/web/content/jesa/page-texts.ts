/** 제사 쪽 넷의 이름과 검색에 나가는 글을 언어로 찾는다. 언어를 다 싣고 있으므로 서버에서만 부른다. */
import { isJesaLocale, isJibangLocale } from "@/i18n/jesa-locales";

import { jibangCopy } from "./jibang-copy";
import { jesaTexts, type JesaPageKind, type JesaTexts } from "./seo";

/** 그 언어에 글이 없으면 null 이다. */
export function jesaPageTexts(kind: JesaPageKind, locale: string): JesaTexts | null {
  if (kind === "jesa_jibang") return isJibangLocale(locale) ? jibangCopy(locale).seo : null;
  return isJesaLocale(locale) ? jesaTexts(kind, locale) : null;
}
