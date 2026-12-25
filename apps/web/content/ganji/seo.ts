/** 육십갑자 표의 이름과 검색에 나가는 글이다. 해마다 고칠 일이 없게 지금 해를 넣지 않는다. */
import type { GanjiLocale } from "@/i18n/ganji-locales";

/** 글을 고친 날이다. 구조화 데이터의 `dateModified` 가 이 값이다. */
export const GANJI_UPDATED = "2026-12-26";

export interface GanjiTexts {
  heading: string;
  title: string;
  description: string;
  shareLine: string;
  /** 다른 쪽이 이 쪽을 부르는 링크 글이다. */
  entry: string;
}

const TEXTS: Readonly<Record<GanjiLocale, GanjiTexts>> = {
  ko: {
    heading: "육십갑자 표",
    title: "육십갑자 표와 갑을병정 순서, 천간 지지 한자",
    description:
      "갑자부터 계해까지 60갑자를 번호와 한자로 한눈에 봐요. 천간 열 글자와 지지 열두 글자의 차례와 오행, 색도 있어요. 1592 같은 연도를 넣으면 그해 이름이 나오고 A4 한 장으로 뽑을 수 있어요.",
    shareLine: "1592년은 임진년이에요",
    entry: "육십갑자 표에서 해 이름 찾기",
  },
};

export const ganjiTexts = (locale: GanjiLocale): GanjiTexts => TEXTS[locale];
