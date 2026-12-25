/** 지방 쓰는 법(`/jesa/jibang`) 한 언어의 글이다. `tool` 만 브라우저로 간다. */
import type { JibangKin } from "@crossfate/engines/jibang";

import type { JesaTexts } from "@/content/jesa/seo";
import type { JesaSourceKey } from "@/content/jesa/sources";
import type { JibangWho, Script } from "@/lib/jibang/who";

type ByWho = Readonly<Partial<Record<JibangWho, string>>>;

/** 글귀를 소리 내어 읽는 법이다. */
export interface JibangReading {
  /** 글귀의 낱말마다 적는 소리다. null 이면 로마자로 적는다. */
  words: Readonly<Record<string, string>> | null;
  /** 본관과 성의 소리다. `{place}`, `{family}`, `{hanja}` 를 쓴다. null 이면 한글 소리를 글자마다 잇는다. */
  clan: string | null;
  /** 본관을 고르기 전에 그 자리에 적는 말이다. */
  gap: string;
}

/** 본관과 성을 한글로 받는 칸의 말이다. */
export interface ClanByHangul {
  seat: string;
  seatHint: string;
  /** 열쇠는 `readClan` 이 돌려준 상태다. */
  notes: Readonly<Record<"not_hangul" | "seat_with_surname" | "unknown", string>>;
  /** 본관을 헷갈리기 쉬운 쪽이다. */
  husbands: Readonly<Partial<Record<JibangKin, string>>>;
  /** 한글이 같은 본관이 따로 있어 헷갈리는 땅이다. */
  places: Readonly<Record<string, string>>;
}

/** 성을 넣고 본관을 목록에서 고르는 칸의 말이다. */
export interface ClanByList {
  place: string;
  placeHint: string;
  /** 목록 한 줄에 적는 로마자 이름이다. `{place}`, `{family}` 를 쓴다. null 이면 한글만 적고 표의 차례를 따른다. */
  row: string | null;
  /** 옛 표기다. */
  old: string | null;
  count: string;
  unknown: string;
}

export interface JibangToolCopy {
  question: string;
  whose: string;
  /** 고르는 칸의 글이다. 이름이 없는 분은 그 언어의 도구에 없다. */
  labels: ByWho;
  /** 문장에 넣는 이름이다. */
  names: ByWho;
  /** 친가와 외가를 같은 말로 부르는 언어에서 줄 앞에 적는 말이다. */
  sides: Readonly<Record<"father" | "mother", string>> | null;
  /** 글귀 전체의 뜻이다. */
  meanings: ByWho;
  elder: string;
  empty: string;
  hangulOnly: string;
  office: string;
  scripts: Readonly<Record<Script, string>>;
  reading: JibangReading;
  readingNote: string | null;
  clan: Readonly<Record<"title" | "lead" | "surname" | "surnameHint" | "own" | "privacy" | "pick" | "not", string>>;
  byHangul: ClanByHangul | null;
  byList: ClanByList | null;
  gap: string;
  gapLocked: string;
  noHanja: string;
  left: string;
  right: string;
  copy: string;
  copyLabel: string;
  print: string;
  printLabel: string;
  scale: string;
  loading: string;
  failed: string;
  retry: string;
  inApp: Readonly<Record<"note" | "kakao" | "other" | "open", string>>;
  sheet: Readonly<Record<"whose" | "sides" | "cut" | "ruler", string>>;
  writing: Readonly<Record<"title" | "at" | "line" | "height" | "before" | "after" | "close", string>>;
}

/** 제사 쪽들이 함께 쓰는 틀의 말이다. */
export interface JesaFrameCopy {
  crumbs: string;
  home: string;
  basis: string;
  more: string;
  toLunar: string;
  sources: string;
  /** `{date}` 를 쓰면 `JESA_CHECKED` 의 날짜가 든다. */
  checked: string;
  send: Readonly<Record<"title" | "send" | "copy" | "copied" | "copyFailed", string>>;
}

export interface JibangBlock {
  title: string;
  basis: string;
  items: readonly string[];
}

/** 헷갈리기 쉬운 두 글자다. `right` 가 지방에 쓰는 글자다. */
export type MixupPair = Readonly<Record<"right" | "rightNote" | "wrong" | "wrongNote", string>>;

export interface JibangCopy {
  seo: JesaTexts;
  /** 다른 쪽이 이 쪽을 부르는 링크 글이다. */
  entry: string;
  common: JesaFrameCopy;
  tool: JibangToolCopy;
  page: {
    /** H1 아래 한 줄이다. 이 종이가 무엇인지 모르는 사람이 있는 언어에만 둔다. */
    lead: string | null;
    jumps: Readonly<Record<"make" | "phrases" | "faq", string>>;
    mixup: (JibangBlock & { use: string; avoid: string; pairs: readonly MixupPair[] }) | null;
    phrases: {
      title: string;
      intro: string;
      head: { who: string; phrase: string };
      hangul: string;
      basis: string;
      clanSlot: string;
      nameSlot: string;
      names: Readonly<Record<JibangKin, string>>;
      named: readonly { who: string; hanja: readonly string[]; sound: readonly string[]; hangul: string }[];
      notes: readonly string[];
      missing: { title: string; items: readonly string[] } | null;
    };
    meanings: { title: string; basis: string; rows: readonly (readonly string[])[] };
    first: (JibangBlock & { steps: JibangBlock & { note: string } }) | null;
    write: JibangBlock;
    place: JibangBlock;
    photo: JibangBlock;
    faq: { title: string; basis: string; items: readonly { q: string; a: string }[] };
    /** 이 쪽이 기댄 출처와 그 언어의 이름이다. 주소는 `sources.ts` 에 있다. */
    sourceNames: Readonly<Partial<Record<JesaSourceKey, string>>>;
  };
}
