// 해설 글 목록에 보이는 줄이다. 합쳐진 글의 자리에는 내용을 이어받은 체계 해설과 비교 페이지를 넣는다.
import { compareHeadingLine, findCompare } from "@/lib/compareGuide";
import { findGuide as findSystem, systemHeading } from "@/lib/systemGuide";

import { guidesOf } from "./guide-routing";
import { getGuideArticles } from "./guide-source";
import type { GuideLang } from "./guide-types";
import { MERGED_GUIDES, mergedGuidePath, type MergedGuide } from "./merged-guides";

export interface GuideIndexItem {
  slug: string;
  title: string;
  shortAnswer: string;
  /** 해설 글이 아닌 페이지의 공개 주소다. 비면 `slug` 로 해설 글 주소를 만든다. */
  href?: string;
}

function mergedItem(lang: GuideLang, merged: MergedGuide): GuideIndexItem {
  const system = merged.kind === "system" ? findSystem(lang, merged.target) : undefined;
  const compare = merged.kind === "compare" ? findCompare(lang, merged.target) : undefined;
  const title = system ? systemHeading(lang, system) : compare ? compareHeadingLine(lang, compare) : undefined;
  const shortAnswer = (system ?? compare)?.shortAnswer;
  if (title === undefined || shortAnswer === undefined) throw new Error(`${lang} ${merged.target} 의 목록 글이 없다`);
  return { slug: merged.target, title, shortAnswer, href: mergedGuidePath(lang, merged) };
}

export function guideIndexItems(lang: GuideLang): readonly GuideIndexItem[] {
  const items: GuideIndexItem[] = [...guidesOf(getGuideArticles(), lang)];
  for (const merged of MERGED_GUIDES) items.splice(merged.index, 0, mergedItem(lang, merged));
  return items;
}
