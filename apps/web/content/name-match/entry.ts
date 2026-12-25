/** 다른 화면에 놓는 입구의 글이다. 첫 화면이 읽으므로 이 몇 줄만 담는다. */
import type { NameMatchLocale } from "@/i18n/name-match-locales";

export const NAME_MATCH_ENTRY: Readonly<Record<NameMatchLocale, { name: string; desc: string }>> = {
  ko: { name: "이름 궁합", desc: "두 이름의 획수를 더해 내려가 봐요" },
  en: { name: "Korean name match", desc: "Write two names in Hangul and add up the strokes" },
  ja: { name: "\u30cf\u30f3\u30b0\u30eb\u76f8\u6027\u5360\u3044", desc: "\u4e8c\u4eba\u306e\u540d\u524d\u306e\u753b\u6570\u3092\u8db3\u3057\u3066\u3044\u304d\u307e\u3059" },
};
