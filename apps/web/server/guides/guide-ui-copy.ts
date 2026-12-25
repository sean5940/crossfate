// 해설 글 화면의 고정 문구(UXDR-0010 2절). 글마다 바뀌지 않는 문구라 글 데이터와 따로 둔다.
import { GUIDE_TRANSLATIONS } from "../../content/guides/translations";
import type { GuideLang, TranslatedGuideLang } from "./guide-types";

export interface GuideUiCopy {
  indexTitle: string;
  homeLink: string;
  compareHeading: string;
  compareBasedOn: string;
  compareLooksAt: string;
  startLead: string;
  startLink: string;
}

const translatedUi = Object.fromEntries(
  Object.entries(GUIDE_TRANSLATIONS).map(([lang, { ui }]) => [lang, ui]),
) as Record<TranslatedGuideLang, GuideUiCopy>;

export const GUIDE_UI_COPY: Readonly<Record<GuideLang, GuideUiCopy>> = {
  ko: {
    indexTitle: "해설 글 모음",
    homeLink: "해설 글 모음 보기",
    compareHeading: "체계별 비교",
    compareBasedOn: "기준:",
    compareLooksAt: "보는 것:",
    startLead: "내 생년월일로 무료 결과를 만들어 볼 수 있습니다.",
    startLink: "무료 결과 만들기",
  },
  en: {
    indexTitle: "Guides",
    homeLink: "Browse guides",
    compareHeading: "Compare the systems",
    compareBasedOn: "Based on:",
    compareLooksAt: "Looks at:",
    startLead: "You can make a free result from your birth date.",
    startLink: "Make my free result",
  },
  ...translatedUi,
};
