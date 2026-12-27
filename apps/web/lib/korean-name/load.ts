/**
 * 이름을 고를 때와 카드를 그릴 때 쓰는 자료를 받는다. 첫 화면 묶음에 들어가지 않게 누른 뒤에 처음 부른다.
 * 실패한 약속을 기억해 두지 않아 다시 부르면 다시 받는다.
 */
import type { NameTexts } from "@/content/korean-name";
import { nameCardLocale, type KoreanNameLocale } from "@/i18n/korean-name-locales";

const TEXTS: Readonly<Record<KoreanNameLocale, () => Promise<{ default: NameTexts }>>> = {
  ko: () => import("@/content/korean-name/names/ko.json"),
  en: () => import("@/content/korean-name/names/en.json"),
  ja: () => import("@/content/korean-name/names/ja.json"),
  "zh-hant": () => import("@/content/korean-name/names/zh-hant.json"),
  th: async () => {
    // 공유 그림의 지문에는 나눌 자리가 들지 않는다. breaks/th.json 만 고쳤으면 `share:previews` 에 `--all` 을 붙인다.
    const [{ default: texts }, { default: breaks }] = await Promise.all([import("@/content/korean-name/names/th.json"), import("@/content/korean-name/breaks/th.json")]);
    return { default: { ...texts, breaks } };
  },
};

export type NameEngine = typeof import("@crossfate/engines/korean-name");

/** 고르는 규칙과 그 언어의 뜻이다. */
export async function loadNames(locale: KoreanNameLocale): Promise<{ engine: NameEngine; texts: NameTexts }> {
  const [engine, { default: texts }] = await Promise.all([import("@crossfate/engines/korean-name"), TEXTS[locale]()]);
  return { engine, texts };
}

/** 글자 윤곽선과 카드를 그리는 부품이다. 이름을 고른 뒤에만 쓴다. 한국어 화면은 영어 카드를 만들어 영어 뜻도 함께 받는다. */
export async function loadCards(locale: KoreanNameLocale) {
  const [{ default: glyphs }, { CardDesk }, { default: cardTexts }] = await Promise.all([
    import("@/content/korean-name/glyphs.json"),
    import("@/components/korean-name/CardDesk"),
    TEXTS[nameCardLocale(locale)](),
  ]);
  return { glyphs, CardDesk, cardTexts };
}

export type NameCards = Awaited<ReturnType<typeof loadCards>>;
