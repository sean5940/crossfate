/** 연말·새해 인사말 쪽의 언어별 글이다. 글 번호(`id`)는 연하장 주소에 쓰이므로 내보낸 뒤 바꾸지 않는다. 서버에서만 부른다. */
import type { NewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import type { GreetingKind } from "@/lib/newyear/card-link";

import ko from "./ko.json";

/** 글을 보이는 때다. `dec` 는 12월에만, `jan` 은 1월 1일부터, `seollal` 은 설날 구획에 쓴다. */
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

export type GreetingsCopy = Omit<KoCopy, "hero" | "groups" | "seollal" | "care"> & {
  hero: readonly GreetingLine[];
  /** `tile` 은 받는 사람을 고르는 칸의 이름이다. */
  groups: readonly (GreetingGroup & { tile: string })[];
  seollal: GreetingGroup;
  care: GreetingGroup & { lead: string };
};

const COPY: Readonly<Record<NewyearGreetingsLocale, GreetingsCopy>> = { ko: ko as GreetingsCopy };

export function greetingsCopy(locale: NewyearGreetingsLocale): GreetingsCopy {
  return COPY[locale];
}
