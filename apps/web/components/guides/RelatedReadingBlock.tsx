/**
 * 해설 글·체계 해설·비교 페이지 끝의 「이어서 읽기」 묶음이다 (ADR-0076 2.3·6절). 서버 컴포넌트다.
 * 지금은 스텁이라 아무것도 그리지 않는다.
 */
import type { JSX } from "react";

import type { RelatedReadingItem } from "@/server/guides/cluster-related";

export const RELATED_READING_UX_KEYS: {
  readonly list: "ux.global_reach_10k.02.related_list";
  readonly link: "ux.global_reach_10k.02.related_link";
} = {
  list: "ux.global_reach_10k.02.related_list",
  link: "ux.global_reach_10k.02.related_link",
};

export const RELATED_READING_TITLE: { readonly ko: "이어서 읽기"; readonly en: "Keep reading" } = {
  ko: "이어서 읽기",
  en: "Keep reading",
};

export function RelatedReadingBlock(props: {
  items: readonly RelatedReadingItem[];
  locale: "ko" | "en";
}): JSX.Element | null {
  void props;
  return null;
}
