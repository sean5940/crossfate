/** 다른 화면에 놓는 입구의 글이다. 첫 화면이 읽으므로 이 몇 줄만 담는다. */
import type { NameMatchLocale } from "@/i18n/name-match-locales";

export const NAME_MATCH_ENTRY: Readonly<Record<NameMatchLocale, { name: string; desc: string }>> = {
  ko: { name: "이름 궁합", desc: "두 이름의 획수를 더해 내려가 봐요" },
  en: { name: "Korean name match", desc: "Write two names in Hangul and add up the strokes" },
  ja: { name: "\u30cf\u30f3\u30b0\u30eb\u76f8\u6027\u5360\u3044", desc: "\u4e8c\u4eba\u306e\u540d\u524d\u306e\u753b\u6570\u3092\u8db3\u3057\u3066\u3044\u304d\u307e\u3059" },
  "zh-hant": { name: "\u97d3\u6587\u7b46\u756b\u914d\u5c0d", desc: "\u628a\u5169\u500b\u540d\u5b57\u5beb\u6210\u97d3\u6587\uff0c\u518d\u628a\u7b46\u756b\u52a0\u8d77\u4f86" },
  th: { name: "\u0e08\u0e31\u0e1a\u0e04\u0e39\u0e48\u0e0a\u0e37\u0e48\u0e2d\u0e14\u0e49\u0e27\u0e22\u0e02\u0e35\u0e14\u0e2e\u0e31\u0e19\u0e01\u0e36\u0e25", desc: "\u0e40\u0e1b\u0e25\u0e35\u0e48\u0e22\u0e19\u0e2a\u0e2d\u0e07\u0e0a\u0e37\u0e48\u0e2d\u0e40\u0e1b\u0e47\u0e19\u0e2e\u0e31\u0e19\u0e01\u0e36\u0e25\u0e41\u0e25\u0e49\u0e27\u0e1a\u0e27\u0e01\u0e08\u0e33\u0e19\u0e27\u0e19\u0e02\u0e35\u0e14" },
};
