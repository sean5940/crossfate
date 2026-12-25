// 한국어·영어 밖 해설 글. 글과 고정 문구가 언어마다 JSON 하나에 있다. next.config 가 읽는 모듈이라 상대 import 만 쓴다.
import type { GuideArticle, TranslatedGuideLang } from "../../server/guides/guide-types";
import type { GuideUiCopy } from "../../server/guides/guide-ui-copy";
import ja from "./translations.ja.json";
import th from "./translations.th.json";
import vi from "./translations.vi.json";
import zhHant from "./translations.zh-hant.json";

export interface GuideTranslation {
  ui: GuideUiCopy;
  /** 「이어서 읽기」 묶음의 제목이다. */
  relatedTitle: string;
  /** 해설 목록의 검색·공유 설명이다. 화면에는 나오지 않는다. */
  indexDescription: string;
  articles: readonly Omit<GuideArticle, "lang">[];
}

// JSON 은 문단 종류(kind)를 string 으로 넓혀 읽어 단언한다. 모양은 `validateGuideArticles` 시험이 본다.
export const GUIDE_TRANSLATIONS: Readonly<Record<TranslatedGuideLang, GuideTranslation>> = {
  ja: ja as unknown as GuideTranslation,
  "zh-hant": zhHant as unknown as GuideTranslation,
  th: th as unknown as GuideTranslation,
  vi: vi as unknown as GuideTranslation,
};

export function translatedGuideArticles(): readonly GuideArticle[] {
  return (Object.keys(GUIDE_TRANSLATIONS) as TranslatedGuideLang[]).flatMap((lang) =>
    GUIDE_TRANSLATIONS[lang].articles.map((article) => ({ ...article, lang })),
  );
}
