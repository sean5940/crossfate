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
  "zh-hant": {
    name: "\u4f60\u7684\u97d3\u6587\u540d\u5b57",
    desc: "\u7528\u751f\u65e5\u6311\u51fa\u4e09\u500b\u771f\u7684\u6709\u4eba\u7528\u7684\u540d\u5b57",
    fromChart: "\u6311\u4e00\u500b\u97d3\u6587\u540d\u5b57\uff0c\u5e36\u6709\u4f60\u6700\u5c11\u7684\u90a3\u500b\u4e94\u884c",
  },
  th: {
    name: "ชื่อเกาหลีของคุณ",
    desc: "สามชื่อที่คนเกาหลีใช้จริง เลือกจากวันเกิดของคุณ",
    fromChart: "ดูชื่อเกาหลีที่มีธาตุที่คุณมีน้อยที่สุด",
  },
};
