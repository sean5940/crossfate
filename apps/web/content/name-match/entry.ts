/** 다른 화면에 놓는 입구의 글이다. 첫 화면이 읽으므로 이 몇 줄만 담는다. */
import type { NameMatchLocale } from "@/i18n/name-match-locales";

export const NAME_MATCH_ENTRY: Readonly<Record<NameMatchLocale, { name: string; desc: string }>> = {
  ko: { name: "이름 궁합", desc: "두 이름의 획수를 더해 내려가 봐요" },
};
