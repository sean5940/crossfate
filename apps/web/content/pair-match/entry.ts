/** 다른 화면에 놓는 입구의 글이다. 첫 화면이 읽으므로 이 몇 줄만 담는다. */
import type { MatchPageLocale } from "@/i18n/match-page-locales";

export const PAIR_MATCH_ENTRY: Readonly<Record<MatchPageLocale, { name: string; desc: string }>> = {
  ko: { name: "사주 궁합", desc: "두 사람 생일로 바로 보는 궁합" },
  en: { name: "Korean compatibility", desc: "Enter two birthdays and see it right away" },
  ja: {
    name: "\u97d3\u56fd\u306e\u76f8\u6027\u5360\u3044",
    desc: "\u4e8c\u4eba\u306e\u8a95\u751f\u65e5\u3060\u3051\u3067\u3001\u3059\u3050\u306b\u51fa\u307e\u3059",
  },
  "zh-hant": {
    name: "\u97d3\u570b\u516b\u5b57\u5408\u76e4",
    desc: "\u8f38\u5165\u5169\u500b\u4eba\u7684\u751f\u65e5\uff0c\u99ac\u4e0a\u5c31\u80fd\u770b",
  },
  th: { name: "ดวงสมพงษ์เกาหลี", desc: "ใส่วันเกิดของสองคนแล้วเห็นผลทันที" },
};
