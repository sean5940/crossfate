/** 다른 화면에 놓는 입구의 글이다. 만세력 결과가 브라우저에서 읽으므로 이 몇 줄만 담는다. */
import type { KoreanNameIndexedLocale } from "@/i18n/korean-name-locales";

export const KOREAN_NAME_ENTRY: Readonly<Record<KoreanNameIndexedLocale, { name: string; desc: string; fromChart: string }>> = {
  en: {
    name: "Your Korean name",
    desc: "Three real names, picked from your birthday",
    fromChart: "Get a Korean name that carries your scarcest element",
  },
  ja: {
    name: "あなたの韓国名",
    desc: "生年月日から、本当にある名前を三つ",
    fromChart: "少ない五行が入った韓国の名前を見る",
  },
};
