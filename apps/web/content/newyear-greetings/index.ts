/** 연말·새해 인사말 쪽의 언어별 글이다. 글 번호(`id`)는 연하장 주소에 쓰이므로 내보낸 뒤 바꾸지 않는다. 서버에서만 부른다. */
import type { NewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import type { GreetingKind } from "@/lib/newyear/card-link";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import zhHant from "./zh-hant.json";

/** 글을 보이는 때다. `dec` 는 12월에만, `jan` 은 1월 1일부터, `seollal` 은 설 인사다. 설 연휴 뒤에는 모두 보인다. */
export type GreetingWhen = "any" | "dec" | "jan" | "seollal";

export interface GreetingLine {
  id: string;
  when: GreetingWhen;
  /** 연하장에서 고를 받는 사람이다. 연하장에 싣지 않는 글은 null 이다. */
  card: GreetingKind | null;
  /** 어떤 사이에 쓰는 글인지다. 첫 화면의 글에는 없다. */
  who?: string;
  text: string;
}

export interface GreetingGroup {
  id: string;
  title: string;
  lines: readonly GreetingLine[];
}

type KoCopy = typeof ko;

/** 한국어 쪽이다. 받는 사람마다 보낼 글을 모았다. */
export type GreetingsCopy = Omit<KoCopy, "hero" | "groups" | "seollal" | "care"> & {
  hero: readonly GreetingLine[];
  /** `tile` 은 받는 사람을 고르는 칸의 이름이다. */
  groups: readonly (GreetingGroup & { tile: string })[];
  /** `now` 는 설 무렵에 바꿔 다는 제목과 그때만 보이는 설명이다. 같은 말을 하는 문답(`skip`)은 그동안 뺀다. */
  seollal: GreetingGroup & { now: { title: string; lead: string } };
  care: GreetingGroup & { lead: string };
};

/** 한국말 인사 한 줄이다. `text` 는 한글이고 복사에는 이것만 담긴다. */
export interface KoreanLine extends GreetingLine {
  roman?: string;
  sound?: string;
  meaning: string;
  /** 답장일 때 먼저 받은 말이다. */
  got?: { text: string; meaning: string };
}

interface AbroadWords {
  title: string;
  paragraphs?: readonly string[];
  note?: string;
}

export interface AbroadBlock extends AbroadWords {
  id: string;
  lines?: readonly KoreanLine[];
  spellings?: readonly { text: string; sound: string; why: string }[];
  /** 1월 1일부터 설 연휴까지 제목과 설명을 이것으로 바꾼다. */
  january?: AbroadWords;
}

type EnCopy = typeof en;

/** 해외 쪽이다. 한국말 새해 인사의 소리와 뜻을 알려 준다. 연하장에 한글을 못 싣는 언어는 카드 문구가 null 이다. */
export type AbroadCopy = Omit<EnCopy, "cardEntry" | "ui" | "hero" | "blocks" | "cardPiece"> & {
  cardEntry: string | null;
  ui: Omit<EnCopy["ui"], "heroCard" | "card"> & { heroCard: string | null; card: string | null };
  hero: KoreanLine;
  blocks: readonly AbroadBlock[];
  cardPiece: { title: string; text: string } | null;
};

export type AbroadGreetingsLocale = Exclude<NewyearGreetingsLocale, "ko">;

export const KO_GREETINGS = ko as GreetingsCopy;

const ABROAD: Readonly<Record<AbroadGreetingsLocale, AbroadCopy>> = {
  en: en as AbroadCopy,
  ja: ja as AbroadCopy,
  "zh-hant": zhHant as AbroadCopy,
  th: th as AbroadCopy,
};

export function abroadGreetings(locale: AbroadGreetingsLocale): AbroadCopy {
  return ABROAD[locale];
}

/** 어느 언어에나 있는 글(제목, 메타, 다른 쪽에서 부르는 이름)을 읽을 때 쓴다. */
export function greetingsCopy(locale: NewyearGreetingsLocale): GreetingsCopy | AbroadCopy {
  return locale === "ko" ? KO_GREETINGS : abroadGreetings(locale);
}
