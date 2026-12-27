/** 다른 쪽이 제사 세 쪽을 부르는 링크 글이다. 긴 글은 `sang.ts`·`order.ts`·`jibang.ts` 에 있다. */
import type { JesaLocale, JibangLocale } from "@/i18n/jesa-locales";

/** 글을 고친 날이다. 구조화 데이터의 `dateModified` 가 이 값이다. */
export const JESA_UPDATED = "2026-12-25";
/** 지방 쓰는 법은 언어마다 글을 마친 날이 다르다. */
export const JIBANG_UPDATED: Readonly<Record<JibangLocale, string>> = {
  ko: "2026-12-26",
  en: "2026-12-26",
  ja: "2026-12-26",
  "zh-hant": "2026-12-28",
  th: "2026-12-28",
};

export interface JesaEntry {
  seeSang: string;
  seeOrder: string;
  seeJibang: string;
  /** 설날과 추석 날짜를 보는 쪽에서 부르는 말이다. */
  seeCharye: string;
  see49jae: string;
}

export const JESA_ENTRY: Readonly<Record<JesaLocale, JesaEntry>> = {
  ko: {
    seeSang: "제사상에 무엇을 어디에 놓는지 보기",
    seeOrder: "제사 지내는 순서 보기",
    seeJibang: "지방 쓰는 법과 글귀 보기",
    seeCharye: "설과 추석 차례상 차림 보기",
    see49jae: "49재와 삼우제가 며칠인지 보기",
  },
};
