/** 이름 궁합의 언어별 글이다. 모든 언어의 글이 딸려 오므로 서버에서만 부르고 브라우저에는 고른 언어의 글만 넘긴다. */
import type { NameMatchLocale } from "@/i18n/name-match-locales";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import zhHant from "./zh-hant.json";

interface Faq {
  q: string;
  a: string;
  /** 아래 `NAME_MATCH_MEMOIRS` 의 차례대로 붙이는 링크 글이다. */
  links?: readonly string[];
}

type Guide = (typeof ko)["guide"];

/** 다른 글자로 친 이름을 한글로 옮기는 화면에만 있는 글이다. */
interface AbroadCopy {
  /** 한글 후보 묶음의 이름이다. */
  pick: string;
  /** 목록에 없어 소리대로 지은 후보라는 표시다. */
  sounded: string;
  /** 한국 이름이나 한국 성으로 읽은 후보라는 표시다. */
  korean: string;
  /** 한자를 한국 한자음으로 읽었다는 표시다. 한자를 받는 번체 글에만 있다. */
  hanja?: string;
  load: string;
  /** 첫 두 칸을 더하는 셈을 판 아래에 늘 보인다. */
  sumBelow: boolean;
}

/** 한국어 글이 기준이다. 다른 언어에 빠진 글은 타입 오류로 드러난다. */
export interface NameMatchCopy extends Omit<typeof ko, "guide" | "desk"> {
  desk: (typeof ko)["desk"] & { abroad?: AbroadCopy };
  guide: Omit<Guide, "why" | "faq"> & {
    why: Omit<Guide["why"], "items"> & { items: readonly { name: string; text: string; link?: string }[] };
    faq: { title: string; items: readonly Faq[] };
  };
}

/** 화면이 브라우저에 넘기는 글이다. 설명 글은 서버만 그린다. */
export type NameMatchDeskCopy = Omit<NameMatchCopy, "seo" | "guide" | "home" | "here">;

/** 번체 글에는 한자를 어떻게 읽었는지 밝히는 글이 꼭 있어야 한다. */
type HanjaCopy = NameMatchCopy & { desk: { abroad: { hanja: string } } };

const COPY: { readonly [L in NameMatchLocale]: L extends "zh-hant" ? HanjaCopy : NameMatchCopy } = { ko, en, ja, "zh-hant": zhHant, th };

export const nameMatchCopy = (locale: NameMatchLocale): NameMatchCopy => COPY[locale];

/** 글을 마지막으로 고친 날이다. */
export const NAME_MATCH_UPDATED = "2026-12-26";

/** 자음의 획수를 묻는 말에 국립국어원이 답한 쪽이다. */
export const STROKE_ANSWER_URL =
  "https://korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=319090&searchCondition=&searchKeyword=";

/** 어릴 때 이 놀이를 했다고 적은 글이다. 차례는 자주 묻는 것의 `links` 와 같다. */
export const NAME_MATCH_MEMOIRS = ["https://bluewings.github.io/name-compatibility/", "https://brunch.co.kr/@bluerain079/179"] as const;
