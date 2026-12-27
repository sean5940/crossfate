/** 다른 화면에 놓는 입구의 글이다. 첫 화면이 읽으므로 이 몇 줄만 담는다. */
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";

export const ZODIAC_MATCH_ENTRY: Readonly<Record<ZodiacMatchLocale, { name: string; desc: string }>> = {
  ko: { name: "띠 궁합", desc: "두 사람의 띠만 고르면 바로 나와요" },
  en: { name: "Zodiac compatibility", desc: "Pick two signs and the answer appears" },
  ja: { name: "\u5e72\u652f\u306e\u76f8\u6027", desc: "\u4e8c\u3064\u306e\u5e72\u652f\u3092\u9078\u3076\u3060\u3051\u3067\u5206\u304b\u308a\u307e\u3059" },
  "zh-hant": { name: "\u97d3\u570b\u751f\u8096\u914d\u5c0d", desc: "\u9078\u5169\u500b\u751f\u8096\uff0c\u99ac\u4e0a\u770b\u7d50\u679c" },
  th: { name: "ดวงสมพงษ์ปีนักษัตรเกาหลี", desc: "แค่เลือกปีนักษัตรของสองคนก็รู้ผล" },
};
