/** 24절기 쪽의 이름과 검색에 나가는 글이다. `{year}` 는 표의 해이고 그 밖의 자리는 그해 첫 세 절기의 날짜다. */
import type { JeolgiLocale } from "@/i18n/jeolgi-locales";

/** 글을 고친 날이다. 구조화 데이터의 `dateModified` 가 이 값이다. */
export const JEOLGI_UPDATED = "2026-12-25";

export interface JeolgiTexts {
  /** 바닥글처럼 해가 바뀌어도 그대로 둘 자리의 이름이다. */
  name: string;
  /** 빌드 때 한 번 만드는 목록(llms.txt)에 쓰는 이름이다. */
  listName: string;
  heading: string;
  title: string;
  description: string;
  shareTitle: string;
  shareLine: string;
  /** 다른 쪽이 이 쪽을 부르는 링크 글이다. */
  entry: string;
}

const TEXTS: Readonly<Record<JeolgiLocale, JeolgiTexts>> = {
  ko: {
    name: "24절기",
    listName: "24절기 날짜와 시간",
    heading: "{year}년 24절기 날짜와 시간",
    title: "{year}년 24절기 날짜와 시간, 오늘 절기",
    description:
      "{year}년 24절기가 드는 날짜와 시각을 분까지 적었어요. 오늘이 어느 절기인지와 다음 절기까지 남은 날도 바로 봐요. 소한은 {sohan}, 대한은 {daehan}, 입춘은 {ipchun}이에요.",
    shareTitle: "24절기 날짜와 시간",
    shareLine: "오늘은 어느 절기일까",
    entry: "오늘 절기와 절기마다의 뜻 보기",
  },
};

export const jeolgiTexts = (locale: JeolgiLocale): JeolgiTexts => TEXTS[locale];
