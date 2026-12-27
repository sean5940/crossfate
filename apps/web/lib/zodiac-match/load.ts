/**
 * 두 띠가 서로를 보는 글 144편이다. 언어마다 한 파일이고 첫 화면 묶음에 들어가지 않게 부를 때 받는다.
 * 브라우저는 띠를 처음 누를 때 부른다. 실패한 약속을 기억해 두지 않아 다시 부르면 다시 받는다.
 */
import type { ZodiacEyes } from "@/content/zodiac-match/types";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";

const EYES: Readonly<Record<ZodiacMatchLocale, () => Promise<{ default: ZodiacEyes }>>> = {
  ko: () => import("@/content/zodiac-match/eyes/ko.json"),
  en: () => import("@/content/zodiac-match/eyes/en.json"),
  ja: () => import("@/content/zodiac-match/eyes/ja.json"),
  "zh-hant": () => import("@/content/zodiac-match/eyes/zh-hant.json"),
  th: () => import("@/content/zodiac-match/eyes/th.json"),
};

export async function loadZodiacEyes(locale: ZodiacMatchLocale): Promise<ZodiacEyes> {
  return (await EYES[locale]()).default;
}
