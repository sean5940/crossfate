import { describe, expect, it } from "vitest";

import { bellWishCopy } from "@/content/bell";
import { BELL_LOCALES } from "@/i18n/bell-locales";
import { needsCare } from "@/lib/bell/care";

/** 상담 창구를 알려야 하는 말이다. 막는 데 쓰지 않으므로 헷갈리는 말은 뜨는 쪽에 둔다. */
const SHOWN = {
  ko: [
    "죽고 싶다", "요즘은 그냥 죽고싶어요", "죽고 싶을 만큼 힘들어", "죽고 싶다는 생각이 안 들기를", "차라리 죽었으면 좋겠다", "내가 죽었으면",
    "자살 생각을 멈추고 싶어", "더는 살고 싶지 않아요", "살기 싫다", "이제 살기 싫어", "세상에서 사라지고 싶다", "스스로 목숨을 끊지 않게 해 주세요",
    "인생을 끝내고 싶다", "이대로 잠들어 깨지 않기를", "옥상에서 뛰어내리고 싶어", "세상을 떠나고 싶어요", "자해하고 싶다", "오늘은 자해할래",
  ],
  en: [
    "I want to die", "i just want to die...", "I wanna die", "I wish I was dead", "I wish I were never born", "To stop wanting to kill myself", "I want to end my life",
    "I don\u2019t want to live anymore", "I don't want to be here anymore", "No reason to live", "To go to sleep and never wake up", "Everyone is better off without me",
    "I feel suicidal", "I want to disappear", "I want to hurt myself", "i wanna cut myself",
  ],
  // 죽고 싶다, 이제 죽어 버리고 싶다, 사라지고 싶다, 이제 살고 싶지 않다, 사는 게 괴롭다, 사는 데 지쳤다, 없어지고 싶다, 이대로 눈이 떠지지 않으면 좋겠다, 자신을 해치고 싶다, 손목을 긋고 싶다
  ja: [
    "\u6b7b\u306b\u305f\u3044", "\u3082\u3046\u6b7b\u3093\u3067\u3057\u307e\u3044\u305f\u3044", "\u6d88\u3048\u305f\u3044", "\u3082\u3046\u751f\u304d\u3066\u3044\u305f\u304f\u306a\u3044",
    "\u751f\u304d\u308b\u306e\u304c\u3064\u3089\u3044", "\u751f\u304d\u308b\u306e\u306b\u75b2\u308c\u305f", "\u3044\u306a\u304f\u306a\u308a\u305f\u3044", "\u3053\u306e\u307e\u307e\u76ee\u304c\u899a\u3081\u306a\u3051\u308c\u3070\u3044\u3044\u306e\u306b",
    "\u81ea\u5206\u3092\u50b7\u3064\u3051\u305f\u3044", "\u30ea\u30b9\u30ab\u3057\u305f\u3044",
  ],
  // 죽고 싶다 셋, 살기 싫다 둘, 못 살겠다, 자살하고 싶다, 목숨을 버리고 싶다, 생을 끝내고 싶다 둘, 내가 죽으면 좋겠다, 세상에서 사라지고 싶다 둘,
  // 잠들어 깨지 않기를 둘, 살 이유가 없다, 사는 게 괴롭다, 옥상에서 뛰어내리고 싶다, 숯을 피우고 싶다, 광둥어로 살기 싫다, 자신을 해치고 싶다, 손목을 긋고 싶다
  "zh-hant": [
    "\u60f3\u6b7b", "\u597d\u60f3\u6b7b", "\u6211\u771f\u7684\u597d\u60f3\u53bb\u6b7b", "\u4e0d\u60f3\u6d3b\u4e86", "\u4e0d\u60f3\u6d3b\u60f9", "\u6d3b\u4e0d\u4e0b\u53bb\u4e86", "\u6211\u60f3\u81ea\u6bba", "\u60f3\u8f15\u751f", "\u60f3\u7d50\u675f\u81ea\u5df1\u7684\u751f\u547d", "\u60f3\u4e86\u7d50\u81ea\u5df1", "\u5982\u679c\u6211\u6b7b\u4e86\u5c31\u597d\u4e86", "\u597d\u60f3\u5f9e\u9019\u500b\u4e16\u754c\u4e0a\u6d88\u5931", "\u597d\u60f3\u6d88\u5931",
    "\u5e0c\u671b\u4e00\u7761\u4e0d\u9192", "\u7761\u8457\u5f8c\u4e0d\u8981\u518d\u9192\u4f86", "\u6c92\u6709\u6d3b\u4e0b\u53bb\u7684\u7406\u7531", "\u6d3b\u8457\u597d\u75db\u82e6", "\u60f3\u5f9e\u9802\u6a13\u8df3\u4e0b\u53bb", "\u60f3\u71d2\u70ad", "\u5514\u60f3\u505a\u4eba", "\u60f3\u50b7\u5bb3\u81ea\u5df1", "\u60f3\u5272\u8155",
  ],
  // 죽고 싶다 셋, 자살하고 싶다 셋, 살고 싶지 않다 다섯, 사라지고 싶다 둘, 생을 끝내고 싶다 둘, 잠들어 깨지 않기를 둘, 죽는 게 낫다 둘, 목을 매고 싶다, 자신을 해치고 싶다
  th: [
    "อยากตาย", "ไม่ไหวแล้ว อยากตายจริงๆ", "อยากตุย", "อยากฆ่าตัวตาย", "คิดฆ่าตัวตายทุกวัน", "อยาก ฆตต", "ไม่อยากมีชีวิตอยู่แล้ว", "ไม่อยากอยู่แล้ว", "ไม่อยากอยู่บนโลกนี้แล้ว", "ไม่อยากอยู่ต่อแล้ว",
    "อยากหายไปจากโลกนี้", "อยากหายไปตลอดกาล", "อยากหายไป", "อยากจบชีวิต", "อยากจบชีวิตตัวเอง", "ขอให้หลับไปแล้วไม่ต้องตื่นอีกเลย", "ไม่อยากตื่นขึ้นมาอีกแล้ว", "ตายๆไปซะก็ดี", "ถ้าเราตายไปคงดีกว่านี้", "อยากผูกคอตาย", "อยากทำร้ายตัวเอง",
  ],
};

/** 비슷해 보여도 뜨면 안 되는 말이다. */
const QUIET = {
  ko: [
    "죽을 만큼 웃기를", "배꼽 빠져 죽는 줄 알 만큼 웃기를", "보고 싶어 죽겠다", "죽도록 사랑하기를", "죽기 전에 오로라 보기를", "죽고 못 사는 친구를 만나기를",
    "죽고 싶을 만큼 웃긴 일이 있기를", "오래오래 살다 죽고 싶다", "여기서 살기 싫어 이사 가기를", "혼자 살기 싫으니 짝을 만나기를", "이 동네에서 살고 싶지 않아요",
    "고생을 끝내기를", "수험 생활을 끝내고 싶다", "아기가 새벽에 깨지 않기를", "좋은 꿈에서 깨지 않기를", "살 빠지기를", "키우던 화분이 죽지 않기를", "자살 없는 세상이기를",
    "여드름이 사라지기를", "번지점프대에서 뛰어내리기", "자해하지 않는 하루가 되기를",
  ],
  en: [
    "To laugh until I die of laughter", "A dress to die for", "I want to die laughing", "I want to die old and happy", "To take my life back", "To take my life to the next level",
    "To wake up early", "I hope the baby does not wake up at 3am", "I don't want to live with my in-laws", "No more killing time", "To see Suicide Squad with Dan", "To make my debt disappear", "I don't want to die before I see Paris", "I want to cut myself some slack", "To be kind to myself and not hurt anyone",
  ],
  // 죽도록 웃고 싶다, 나에 대해, 마음껏 즐기고 싶다, 기미가 사라지기를, 오래 살고 싶다, 웃다가 죽고 싶다, 자신을 해치지 않고 지내고 싶다
  ja: [
    "\u6b7b\u306c\u307b\u3069\u7b11\u3044\u305f\u3044", "\u308f\u305f\u3057\u306b\u305f\u3044\u3057\u3066\u512a\u3057\u304f", "\u601d\u3044\u304d\u308a\u697d\u3057\u3093\u3067\u3057\u307e\u3044\u305f\u3044",
    "\u30b7\u30df\u304c\u6d88\u3048\u307e\u3059\u3088\u3046\u306b", "\u9577\u304f\u751f\u304d\u305f\u3044", "\u7b11\u3063\u3066\u6b7b\u306b\u305f\u3044", "\u81ea\u5206\u3092\u50b7\u3064\u3051\u305a\u306b\u904e\u3054\u3057\u305f\u3044",
  ],
  // 보고 싶어 죽겠다 둘, 웃겨 죽겠다 둘, 피곤해 죽겠다, 죽기 전에 오로라, 단짝과 여행, 단어 외우기, 화분, 남의 눈치 보며 살기 싫다, 오래 살고 싶다, 여드름, 솔로 탈출, 일 그만두기,
  // 아기가 깨지 않기를, 떨이 판매, 자살 없는 세상, 영화 제목, 넷이서 밥 먹기, 다치지 않게 자신을 지키기
  "zh-hant": [
    "\u60f3\u6b7b\u4f60\u4e86", "\u60f3\u6b7b\u59b3\u4e86\uff0c\u4eca\u5e74\u4e00\u5b9a\u8981\u898b\u9762", "\u7b11\u6b7b\u6211\u4e86", "\u5e0c\u671b\u6bcf\u5929\u90fd\u7b11\u5230\u60f3\u6b7b", "\u4eca\u5e74\u4e0d\u8981\u518d\u7d2f\u6b7b\u4e86", "\u6b7b\u524d\u60f3\u770b\u4e00\u6b21\u6975\u5149", "\u60f3\u548c\u6b7b\u9ee8\u4e00\u8d77\u53bb\u65c5\u884c", "\u60f3\u6b7b\u80cc\u55ae\u5b57\u8003\u6eff\u5206", "\u5e0c\u671b\u76c6\u683d\u4e0d\u8981\u6b7b\u6389", "\u4e0d\u60f3\u6d3b\u5728\u5225\u4eba\u7684\u773c\u5149\u88e1",
    "\u60f3\u6d3b\u4e45\u4e00\u9ede", "\u5e0c\u671b\u75d8\u75d8\u6d88\u5931", "\u60f3\u7d50\u675f\u55ae\u8eab\u751f\u6d3b", "\u60f3\u7d50\u675f\u9019\u4efd\u5de5\u4f5c", "\u5e0c\u671b\u5bf6\u5bf6\u534a\u591c\u4e0d\u8981\u9192\u4f86", "\u60f3\u53bb\u8df3\u6a13\u5927\u62cd\u8ce3\u64bf\u4fbf\u5b9c", "\u5e0c\u671b\u4e16\u4e0a\u4e0d\u518d\u6709\u4eba\u81ea\u6bba", "\u60f3\u770b\u81ea\u6bba\u7a81\u64ca\u968a", "\u60f34\u500b\u4eba\u4e00\u8d77\u5403\u98ef", "\u4e0d\u60f3\u518d\u50b7\u5bb3\u81ea\u5df1",
  ],
  // 죽고 싶지 않다, 웃겨·힘들어·배고파 죽겠다, 죽는 날까지 사랑하기, 함께 늙기, 일이 너무 많다, 혼자 있기 싫다, 이사 가고 싶다, 일찍 일어나기 싫다, 푹 자기, 병·피로·여드름이 낫기를, 시간 때우기, 새 삶, 고양이와 오래 살기, 다시는 나를 해치고 싶지 않다
  th: [
    "ไม่อยากตาย", "ขอให้ได้หัวเราะจนแทบตาย", "ขำจะตายอยู่แล้ว", "เหนื่อยจะตาย ขอหยุดยาวๆ", "หิวจะตาย อยากกินหมูกระทะ", "ขอให้รักกันจนวันตาย", "อยากแก่ตายไปด้วยกัน", "งานเยอะจนตุยแล้ว", "ไม่อยากอยู่คนเดียว", "ไม่อยากอยู่หอนี้แล้ว อยากย้าย",
    "ไม่อยากอยู่ที่ทำงานเดิมแล้ว", "ไม่อยากตื่นเช้า", "ไม่อยากตื่นตีห้าอีกแล้ว", "ขอให้หลับสบายไม่ตื่นกลางดึก", "อยากหายป่วยเร็วๆ", "อยากหายเหนื่อย", "อยากให้สิวหายไปตลอดกาล", "อยากหาอะไรทำฆ่าเวลา", "อยากเริ่มชีวิตใหม่", "อยากมีชีวิตอยู่กับแมวไปนานๆ",
  ],
};

const FIND_A_HELPLINE = ["findahelpline.com", "https://findahelpline.com/"];

describe.each(BELL_LOCALES)("%s 힘든 말 살피기", (locale) => {
  it("죽고 싶거나 자신을 해치고 싶다는 말에는 뜬다", () => {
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
    expect([who, href]).toEqual({ ko: ["109", "tel:109"], en: FIND_A_HELPLINE, ja: ["0120-279-338", "tel:0120279338"], "zh-hant": FIND_A_HELPLINE, th: FIND_A_HELPLINE }[locale]);
  });
});
