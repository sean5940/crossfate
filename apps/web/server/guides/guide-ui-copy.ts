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
  /** 글 끝에 읽은 자료를 적는 구획의 제목이다. */
  sourcesTitle: string;
  writtenBy: string;
  firstWritten: string;
  lastEdited: string;
  /** 목록 아래에 다른 쪽을 주제로 묶은 제목 넷이다. 묶음에 드는 쪽은 `guide-topics.ts` 에 있다. */
  topicCalculation: string;
  topicSigns: string;
  topicFamily: string;
  topicKorean: string;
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
    sourcesTitle: "읽은 자료",
    writtenBy: "쓴 곳",
    firstWritten: "처음 쓴 날",
    lastEdited: "고친 날",
    topicCalculation: "계산이 궁금할 때",
    topicSigns: "띠와 유형",
    topicFamily: "집안 행사와 명절",
    topicKorean: "한국 이름과 말",
  },
  en: {
    indexTitle: "Guides",
    homeLink: "Browse guides",
    compareHeading: "Compare the systems",
    compareBasedOn: "Based on:",
    compareLooksAt: "Looks at:",
    startLead: "You can make a free result from your birth date.",
    startLink: "Make my free result",
    sourcesTitle: "What we read",
    writtenBy: "Written by",
    firstWritten: "First published",
    lastEdited: "Last updated",
    topicCalculation: "How it's calculated",
    topicSigns: "Zodiac animals and types",
    topicFamily: "Korean family rites and holidays",
    topicKorean: "Korean names and phrases",
  },
  ...translatedUi,
};

const translatedIndexDescription = Object.fromEntries(
  Object.entries(GUIDE_TRANSLATIONS).map(([lang, { indexDescription }]) => [lang, indexDescription]),
) as Record<TranslatedGuideLang, string>;

/** 해설 목록의 검색·공유 설명이다. 화면에 나오지 않아 화면 고정 문구(`GUIDE_UI_COPY`)와 따로 둔다. */
export const GUIDE_INDEX_DESCRIPTION: Readonly<Record<GuideLang, string>> = {
  ko: "태어난 시간을 모를 때, 생일이 음력일 때, 띠가 바뀌는 날이 궁금할 때처럼 사주를 보다 막히는 물음을 하나씩 풀어 썼어요.",
  en: "Short answers for when you get stuck: no birth time, a lunar birthday, which zodiac year you belong to, and how saju differs from astrology.",
  ...translatedIndexDescription,
};
