/**
 * 해설 글 시험용 픽스처다. 정의는 테스트 계획 1절(글 출처)을 따른다.
 *
 * `G_PAIR` 는 slug `fixture-pair` 의 ko·en 두 판이고 `G_KO_ONLY`·`G_EN_ONLY` 는 한쪽 언어판뿐이다.
 * 네 글의 title·summary·shortAnswer 는 서로 다르고 title 이 targetQuery 를 담는다.
 * 날짜는 ISO 날짜 문자열 리터럴이다.
 *
 * vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. 이 값을 쓰는 시험 파일이 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/seo-geo-aeo/ 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/server/guides/guide-source", async () => (await import("./fixtures/guides")).guideSourceModule);
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { GuideArticle } from "@/server/guides/guide-types";

export const G_PAIR: { ko: GuideArticle; en: GuideArticle } = {
  ko: {
    slug: "fixture-pair",
    lang: "ko",
    title: "사주와 별자리는 무엇이 다른가요? 두 체계 비교",
    summary: "생년월일을 쓰는 두 체계가 무엇을 근거로 삼고 무엇을 보는지 나란히 놓았다.",
    shortAnswer: "사주는 태어난 시각까지, 별자리는 태어난 날의 태양 위치만 쓴다.",
    targetQuery: "사주와 별자리는 무엇이 다른가요",
    datePublished: "2026-11-02",
    dateModified: "2026-11-09",
    body: [
      { kind: "heading", text: "두 체계가 쓰는 재료" },
      { kind: "paragraph", text: "사주는 태어난 해와 달과 날과 시각을 모두 읽고 별자리는 태어난 날만 읽는다." },
      {
        kind: "compare",
        rows: [
          { system: "사주", basedOn: "생년월일과 태어난 시각", looksAt: "타고난 기질" },
          { system: "별자리", basedOn: "태어난 날의 태양 위치", looksAt: "성향" },
        ],
      },
      { kind: "paragraph", text: "어느 쪽이 맞는지 가리지 않고 둘이 겹치는 곳과 갈리는 곳을 함께 본다." },
    ],
  },
  en: {
    slug: "fixture-pair",
    lang: "en",
    title: "How is a saju reading different from a zodiac sign? Comparing the two",
    summary: "Both use a birth date. This lays out what each one starts from and what it looks at.",
    shortAnswer: "Saju uses the birth time too, while a zodiac sign uses only where the sun stood on the birth day.",
    targetQuery: "How is a saju reading different from a zodiac sign",
    datePublished: "2026-11-02",
    dateModified: "2026-11-09",
    body: [
      { kind: "heading", text: "What the two systems start from" },
      { kind: "paragraph", text: "Saju reads the year, month, day and hour of birth, while a zodiac sign reads only the day." },
      {
        kind: "compare",
        rows: [
          { system: "Saju", basedOn: "Birth date and birth time", looksAt: "Innate temperament" },
          { system: "Zodiac sign", basedOn: "Position of the sun on the birth day", looksAt: "Disposition" },
        ],
      },
      { kind: "paragraph", text: "It does not rule on which is right and looks at where the two overlap and where they part." },
    ],
  },
};

export const G_KO_ONLY: GuideArticle = {
  slug: "fixture-ko-only",
  lang: "ko",
  title: "태어난 시각을 모르면 사주를 볼 수 없나요?",
  summary: "시각을 모를 때 읽을 수 있는 부분과 없는 부분을 짧게 정리했다.",
  shortAnswer: "시각을 몰라도 연월일 세 기둥은 읽을 수 있다.",
  targetQuery: "태어난 시각을 모르면 사주를 볼 수 없나요",
  datePublished: "2026-11-02",
  dateModified: "2026-11-09",
  body: [
    { kind: "heading", text: "시각을 모를 때" },
    { kind: "paragraph", text: "연월일 세 기둥만으로 읽고 시각에서 나오는 부분은 비워 둔다." },
  ],
};

export const G_EN_ONLY: GuideArticle = {
  slug: "fixture-en-only",
  lang: "en",
  title: "Can I get a reading without knowing my birth time?",
  summary: "What can and cannot be read when the hour of birth is missing.",
  shortAnswer: "Yes. The year, month and day pillars can still be read.",
  targetQuery: "Can I get a reading without knowing my birth time",
  datePublished: "2026-11-02",
  dateModified: "2026-11-09",
  body: [
    { kind: "heading", text: "When the hour is unknown" },
    { kind: "paragraph", text: "Only three pillars are read and the part that comes from the hour is left empty." },
  ],
};

/** ko 쌍 · en 쌍 · ko 단독 · en 단독 순서다. */
export const GUIDE_FIXTURES: readonly GuideArticle[] = [G_PAIR.ko, G_PAIR.en, G_KO_ONLY, G_EN_ONLY];

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getGuideArticles` 를 대신한다. */
export const guideSourceModule = {
  getGuideArticles: (): readonly GuideArticle[] => GUIDE_FIXTURES,
};
