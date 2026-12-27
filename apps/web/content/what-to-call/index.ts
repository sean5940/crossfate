/** 한국어로 서로 부르는 말의 언어별 글이다. 두 언어의 글이 함께 딸려 오므로 서버에서만 부른다. */
import type { WhatToCallLocale } from "@/i18n/what-to-call-locales";

import en from "./en.json";
import ja from "./ja.json";

/** 한 줄에 두 방향이 있거나(`you`, `they`) 서로 같은 말을 쓴다(`both`). */
export type CallRow = { who: string } & ({ you: string; they: string } | { both: string });

/** `or` 는 한글로 적는 법이 둘인 이름의 다른 꼴이다. */
export interface CalledName {
  name?: string;
  call: string;
  sound: string;
  or?: { call: string; sound: string };
}

export interface CopyPhrase {
  ko: string;
  sound: string;
  meaning: string;
  note?: string;
}

type Same = typeof en;

export interface WhatToCallCopy extends Omit<Same, "close" | "work" | "met" | "copy" | "ahOrYa"> {
  close: Omit<Same["close"], "rows"> & { rows: readonly CallRow[] };
  work: { rows: readonly CallRow[]; notes: readonly string[] };
  met: { rows: readonly CallRow[]; notes: readonly string[] };
  copy: Omit<Same["copy"], "lines"> & { lines: readonly CopyPhrase[] };
  /** `spelling` 은 영어 이름의 철자와 소리가 다르다는 줄이라 영어에만 있다. */
  ahOrYa: Omit<Same["ahOrYa"], "koreanNames" | "yourNames" | "spelling"> & { koreanNames: readonly CalledName[]; yourNames: readonly CalledName[]; spelling?: string };
}

const COPY = { en, ja } as const satisfies Readonly<Record<WhatToCallLocale, WhatToCallCopy>>;

export function whatToCallCopy(locale: WhatToCallLocale): WhatToCallCopy {
  return COPY[locale];
}

/** 공유 그림에 크게 쓰는 글이다. 일본어는 큰 제목과 같은 말이고, 그림 글꼴에 없는 한자 둘만 가나로 적는다. */
export const WHAT_TO_CALL_SHARE: Readonly<Record<WhatToCallLocale, string>> = {
  en: "What would we call each other in Korean?",
  ja: "\u97d3\u56fd\u8a9e\u3067\u3001\u304a\u305f\u304c\u3044\u3092\u4f55\u3068\u3088\u3076\uff1f",
};

const answer = (id: number): string => `https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&qna_seq=${id}`;

/** `sources.items` 와 같은 차례다. 사전만 언어마다 주소가 다르다. */
export function sourceUrls(locale: WhatToCallLocale): readonly string[] {
  return [
    `https://krdict.korean.go.kr/${locale === "ja" ? "jpn" : "eng"}/`,
    answer(339615),
    answer(334872),
    answer(320324),
    answer(324430),
    answer(330818),
    "https://www.korea.kr/news/policyNewsView.do?newsId=148652811",
  ];
}
