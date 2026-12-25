/** 띠 궁합 글의 모양이다. 글은 언어마다 `eyes`·`hub`·`ui` 세 파일에 있다. */
import type { ZodiacTie, ZodiacVerdict } from "@crossfate/engines/zodiac-match";

import type { DdiSlug } from "@/server/newyear/constants";

import type ui from "./ui/ko.json";

/** 한 띠가 다른 띠를 보는 글 한 편이다. */
export interface ZodiacEye {
  title: string;
  body: readonly string[];
}

export interface ZodiacSignText {
  /** 띠 쪽 맨 위의 답이다. 앞의 두 문장은 검색 설명으로도 나간다. */
  lead: readonly string[];
  best: string;
  careful: readonly string[];
  eyes: Readonly<Record<DdiSlug, ZodiacEye>>;
}

export type ZodiacEyes = Readonly<Record<DdiSlug, ZodiacSignText>>;

/** `none` 은 표에 이름이 없는 사이다. */
export type ZodiacWordKey = ZodiacTie | "none";

export interface ZodiacWord {
  key: ZodiacWordKey;
  /** 화면에서 부르는 말이다. */
  word: string;
  /** 옛 이름이다. */
  old: string;
  meaning: string;
  /** 실의 모양이다. */
  thread: string;
}

/** 둥근 판에 줄로 잇는 사이다. */
export type RingKey = "yukhap" | "samhap" | "chung" | "wonjin" | "hae";

export interface ZodiacHubText {
  verdicts: Readonly<Record<ZodiacVerdict, string>>;
  whyTitle: string;
  whyIntro: string;
  why: readonly { a: DdiSlug; b: DdiSlug; title: string; body: readonly string[] }[];
  whyClosing: readonly string[];
  gapsTitle: string;
  gapsIntro: string;
  gaps: readonly { gap: number; title: string; body: readonly string[] }[];
  gapsOver12: string;
  familyTitle: string;
  family: readonly string[];
  familyQa: readonly { q: string; a: string }[];
  heardTitle: string;
  heard: readonly { q: string; a: readonly string[] }[];
  ringTitle: string;
  ringIntro: string;
  ring: readonly { key: RingKey; label: string; body: string }[];
  wordsTitle: string;
  words: readonly ZodiacWord[];
  wordsNote: string;
  tableTitle: string;
  tableNote: string;
  birthLine: string;
}

export interface ZodiacHub {
  /** 짝마다의 까닭이다. 열쇠는 `rat-ox` 꼴이고 번호가 작은 띠가 앞에 온다. */
  lines: Readonly<Record<string, string>>;
  hub: ZodiacHubText;
}

export type ZodiacUi = typeof ui;
