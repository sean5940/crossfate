/** 환갑·칠순·팔순 쪽의 글이다. 서버에서만 부른다. 브라우저에는 도구의 글만 넘긴다. */
import type { FeastId } from "@crossfate/engines/birth-year/korean-life";

import ko from "./ko.json";

export interface MessageLine {
  id: string;
  /** 누가 누구에게 하는 말인지다. */
  who: string;
  /** `**` 로 감싼 곳은 사람마다 바꿔 쓸 자리다. */
  text: string;
  /** 바꿀 말을 떠올리게 하는 물음이다. */
  ask?: string;
}

export interface MessageGroup {
  id: string;
  title: string;
  /** 글자 수를 함께 적는 묶음에만 있다. */
  count?: string;
  lines: readonly MessageLine[];
}

export interface NameItem {
  id: FeastId;
  name: string;
  hanja: string;
  age: number;
  /** 세는나이를 우리말로 읽은 말이다. */
  word: string;
  note: string;
}

type Ko = typeof ko;

export type HwangapCopy = Omit<Ko, "lines" | "party" | "faq" | "names"> & {
  lines: Omit<Ko["lines"], "groups"> & { groups: readonly MessageGroup[] };
  party: { groups: readonly MessageGroup[] };
  faq: { title: string; items: readonly { q: string; a: string; links?: readonly { label: string; href: string }[] }[] };
  names: Omit<Ko["names"], "items"> & { items: readonly NameItem[] };
};

export type HwangapToolCopy = HwangapCopy["tool"];
export type HwangapFamilyCopy = HwangapCopy["family"];

export const HWANGAP_COPY = ko as HwangapCopy;
