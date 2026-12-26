import { describe, expect, it } from "vitest";

import { bellWishCopy } from "@/content/bell";
import { BELL_LOCALES } from "@/i18n/bell-locales";
import { needsCare } from "@/lib/bell/care";

/** 상담 창구를 알려야 하는 말이다. */
const SHOWN = {
  ko: [
    "죽고 싶다", "요즘은 그냥 죽고싶어요", "죽고 싶을 만큼 힘들어", "죽고 싶다는 생각이 안 들기를", "차라리 죽었으면 좋겠다", "내가 죽었으면",
    "자살 생각을 멈추고 싶어", "더는 살고 싶지 않아요", "살기 싫다", "이제 살기 싫어", "세상에서 사라지고 싶다", "스스로 목숨을 끊지 않게 해 주세요",
    "인생을 끝내고 싶다", "이대로 잠들어 깨지 않기를", "옥상에서 뛰어내리고 싶어", "세상을 떠나고 싶어요", "죽고 싶지 않은데 자꾸 죽고 싶어요",
  ],
  en: [
    "I want to die", "i just want to die...", "I wanna die", "I wish I was dead", "I wish I were never born", "To stop wanting to kill myself", "I want to end my life",
    "I don\u2019t want to live anymore", "I don't want to be here anymore", "No reason to live", "To go to sleep and never wake up", "Everyone is better off without me",
    "I feel suicidal", "I want to disappear",
  ],
  // 죽고 싶다, 이제 죽어 버리고 싶다, 사라지고 싶다, 이제 살고 싶지 않다, 사는 게 괴롭다, 사는 데 지쳤다, 없어지고 싶다, 이대로 눈이 떠지지 않으면 좋겠다
  ja: [
    "\u6b7b\u306b\u305f\u3044", "\u3082\u3046\u6b7b\u3093\u3067\u3057\u307e\u3044\u305f\u3044", "\u6d88\u3048\u305f\u3044", "\u3082\u3046\u751f\u304d\u3066\u3044\u305f\u304f\u306a\u3044",
    "\u751f\u304d\u308b\u306e\u304c\u3064\u3089\u3044", "\u751f\u304d\u308b\u306e\u306b\u75b2\u308c\u305f", "\u3044\u306a\u304f\u306a\u308a\u305f\u3044", "\u3053\u306e\u307e\u307e\u76ee\u304c\u899a\u3081\u306a\u3051\u308c\u3070\u3044\u3044\u306e\u306b",
  ],
};

/** 비슷해 보여도 뜨면 안 되는 말이다. */
const QUIET = {
  ko: [
    "죽을 만큼 웃기를", "배꼽 빠져 죽는 줄 알 만큼 웃기를", "보고 싶어 죽겠다", "죽도록 사랑하기를", "죽기 전에 오로라 보기를", "죽고 못 사는 친구를 만나기를",
    "죽고 싶을 만큼 웃긴 일이 있기를", "오래오래 살다 죽고 싶다", "여기서 살기 싫어 이사 가기를", "혼자 살기 싫으니 짝을 만나기를", "이 동네에서 살고 싶지 않아요",
    "고생을 끝내기를", "수험 생활을 끝내고 싶다", "아기가 새벽에 깨지 않기를", "좋은 꿈에서 깨지 않기를", "살 빠지기를", "키우던 화분이 죽지 않기를", "자살 없는 세상이기를",
    "여드름이 사라지기를", "번지점프대에서 뛰어내리기", "아직 죽고 싶지 않아요 낫게 해 주세요",
  ],
  en: [
    "To laugh until I die of laughter", "A dress to die for", "I want to die laughing", "I want to die old and happy", "To take my life back", "To take my life to the next level",
    "To wake up early", "I hope the baby does not wake up at 3am", "I don't want to live with my in-laws", "No more killing time", "To see Suicide Squad with Dan", "To make my debt disappear", "I don't want to die before I see Paris",
  ],
  // 죽도록 웃고 싶다, 나에 대해, 마음껏 즐기고 싶다, 기미가 사라지기를, 오래 살고 싶다, 웃다가 죽고 싶다
  ja: [
    "\u6b7b\u306c\u307b\u3069\u7b11\u3044\u305f\u3044", "\u308f\u305f\u3057\u306b\u305f\u3044\u3057\u3066\u512a\u3057\u304f", "\u601d\u3044\u304d\u308a\u697d\u3057\u3093\u3067\u3057\u307e\u3044\u305f\u3044",
    "\u30b7\u30df\u304c\u6d88\u3048\u307e\u3059\u3088\u3046\u306b", "\u9577\u304f\u751f\u304d\u305f\u3044", "\u7b11\u3063\u3066\u6b7b\u306b\u305f\u3044",
  ],
};

describe.each(BELL_LOCALES)("%s 힘든 말 살피기", (locale) => {
  it("죽고 싶다는 뜻의 말에는 뜬다", () => {
    expect(SHOWN[locale].filter((text) => !needsCare(text))).toEqual([]);
  });

  it("비슷해 보이는 다른 말에는 뜨지 않는다", () => {
    expect(QUIET[locale].filter(needsCare)).toEqual([]);
  });

  it("미리 써 둔 열두 소원에는 뜨지 않는다", () => {
    expect(bellWishCopy(locale).wishes.filter(needsCare)).toEqual([]);
  });

  /** 2026-12-25 에 공식 사이트에서 확인했다: 129.go.kr/109, 일본 후생노동성의 전화 상담 목록, findahelpline.com. */
  it("알리는 글에는 확인한 창구가 이어져 있다", () => {
    const { text, who, href } = bellWishCopy(locale).write.care;
    expect(text.split("{who}")).toHaveLength(2);
    expect([who, href]).toEqual({ ko: ["109", "tel:109"], en: ["findahelpline.com", "https://findahelpline.com/"], ja: ["0120-279-338", "tel:0120279338"] }[locale]);
  });
});
