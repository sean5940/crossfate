// @vitest-environment node
/**
 * 한국어 유형 페이지 32쪽 인수 테스트(TC-type-intro-pages-32-001~004).
 * 001 은 네 체계 절과 단정 문장, 002 는 생년월일 예시, 003 은 FAQ 와 FAQPage JSON-LD, 004 는 제목과 설명 메타를 봐요.
 * 머리 단언(값 이름 목록·Key·고정 문구·slug 짝)은 TC 안에서 먼저 확인하고 본문 단언에서 구현을 견줘요.
 * 구현이 던지는 호출은 값으로 바꿔 견주고, 요소는 개수를 먼저 단언한 뒤에 접근해요.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { conventionsCopyCheck } from "@/server/guides/guide-copy";
import { FAQ_DOM_ATTRS } from "@/server/seo/faq-items";
import { SYSTEM_NAMES_KO, SYSTEM_ORDER, allSystemValueLabelsKo } from "@/server/type-pages/system-values";
import { typeKeyForSlug, typePageSlug } from "@/server/type-pages/type-page-content";
import { exampleBirthInput, parseTypeExampleLine } from "@/server/type-pages/type-profiles";
import { TYPE_INTRO_UX_KEYS } from "@/server/type-pages/ux-key";

import { loadAxes } from "../e2-e3-54-23/support/axes-access";
import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";
import { blockType, jsonLdValues, metadataOf, stubEnvs } from "../seo-geo-aeo/support/tc-helpers";
import {
  ASSERTIVE_WORDS,
  FUN_NOTICE_KO,
  K,
  NUMEROLOGY_LABEL,
  PROD_ORIGIN,
  SAJU_LABELS,
  SYSTEM_NAMES,
  THAI_LABELS,
  TYPE_COUNT,
  TYPE_SLUGS,
  WESTERN_LABELS,
} from "./support/constants";
import { bodyTextOf, byKey, closeDoc, docOf, koTypePages, norm, renderEnType, resolvedTitle, typeKeys } from "./support/render";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
// 홈이 부르는 connection() 은 요청 범위 밖에서 던지므로 아무것도 하지 않는 함수로 바꾼다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("../seo-geo-aeo/fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubEnvs({ ENABLED_LOCALES: "ko,en", NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

/** FAQ 표지 속성 이름이에요. 구현의 `FAQ_DOM_ATTRS` 를 읽지 않고 리터럴로 둬요. */
const FAQ_ATTRS = { list: "data-faq-list", item: "data-faq-item", question: "data-faq-question", answer: "data-faq-answer" } as const;

/** 체계 낱말 집합이에요(TC-003). 생명수 이름은 `NUMEROLOGY_LABEL` 로 따로 봐요. */
const SYSTEM_WORDS: readonly string[] = [...SYSTEM_NAMES, "별자리", ...SAJU_LABELS, ...WESTERN_LABELS, ...THAI_LABELS];

/** 유형 slug 와 유형 키의 짝을 확인하고 slug → 유형 키 표를 돌려줘요. 모든 TC 머리에서 불러요. */
async function expectSlugPairs(): Promise<Map<string, string>> {
  const keys = await typeKeys();
  expect(keys).toHaveLength(TYPE_COUNT);
  expect(TYPE_SLUGS.ko).toHaveLength(TYPE_COUNT);
  const pairs = new Map<string, string>();
  const broken: string[] = [];
  for (const slug of TYPE_SLUGS.ko) {
    const key = typeKeyForSlug(slug);
    if (key === null || typePageSlug(key) !== slug) broken.push(slug);
    else pairs.set(slug, key);
  }
  expect(broken, "typeKeyForSlug 와 typePageSlug 가 짝이 아닌 slug").toEqual([]);
  expect([...pairs.values()].sort()).toEqual([...keys].sort());
  return pairs;
}

/** 쓰는 Key 가 `TYPE_INTRO_UX_KEYS` 의 같은 값과 글자 그대로 같은지 봐요. */
function expectKeys(names: readonly (keyof typeof K)[]): void {
  for (const name of names) expect(TYPE_INTRO_UX_KEYS[name as keyof typeof TYPE_INTRO_UX_KEYS], `Key ${name}`).toBe(K[name]);
}

/** 서로 같은 글이 있으면 그 글 앞머리를 모아 내요. 같은 쌍이 0개인지 보는 데 써요. */
function duplicatesOf(texts: readonly string[]): string[] {
  return texts.filter((text, index) => texts.indexOf(text) !== index).map((text) => text.slice(0, 40));
}

describe("한국어 유형 페이지 본문", () => {
  /** 단정 낱말 위반 사유예요. 검사기에 단정 규칙이 없어 시험 안 규칙과 검사기가 `단정` 으로 내는 사유를 합쳐요. */
  const assertiveReasons = (check: ReturnType<typeof conventionsCopyCheck>, text: string): string[] => [
    ...ASSERTIVE_WORDS.filter((word) => text.includes(word)).map((word) => `단정 낱말: ${word}`),
    ...check({ id: "sentence", text, lang: "ko" }).filter((reason) => reason.startsWith("단정")),
  ];

  it("TC-type-intro-pages-32-001 32 페이지 모두 네 체계 절이 하나이고 소절 넷이 값 이름과 풀이를 담으며 본문이 서로 다르고 단정 문장이 없다", async () => {
    await expectSlugPairs();
    expectKeys(["systemsSection", "systemItem", "systemName", "systemValue", "systemBody"]);
    expect([...allSystemValueLabelsKo("saju")].sort()).toEqual([...SAJU_LABELS].sort());
    expect([...allSystemValueLabelsKo("western")].sort()).toEqual([...WESTERN_LABELS].sort());
    expect([...allSystemValueLabelsKo("thai")].sort()).toEqual([...THAI_LABELS].sort());
    const numerology = allSystemValueLabelsKo("numerology");
    expect(numerology.length, "생명수 값 이름 수").toBeGreaterThan(0);
    expect(numerology.filter((label) => !NUMEROLOGY_LABEL.test(label))).toEqual([]);
    expect(SYSTEM_ORDER.map((system) => SYSTEM_NAMES_KO[system])).toEqual([...SYSTEM_NAMES]);
    const check = conventionsCopyCheck();
    expect(assertiveReasons(check, "반드시 큰돈이 들어와요.").length, "단정 대조 문장의 위반 수").toBeGreaterThanOrEqual(1);
    expect(assertiveReasons(check, "큰돈이 들어올 수 있다고 풀어요."), "단정 낱말이 없는 문장의 위반").toEqual([]);

    const pages = await koTypePages();
    expect(pages).toHaveLength(TYPE_COUNT);
    const sectionTexts: string[] = [];
    for (const page of pages) {
      expect(page.status, `${page.slug} 상태`).toBe(200);
      const html = page.html ?? "";
      const doc = docOf(html);
      const sections = byKey(doc, K.systemsSection);
      expect(sections, `${page.slug} 01.systems_section 개수`).toHaveLength(1);
      const section = sections[0] as Element;
      const items = byKey(section, K.systemItem);
      expect(items, `${page.slug} 01.system_item 개수`).toHaveLength(4);
      items.forEach((item, index) => {
        const label = `${page.slug} 소절 ${index + 1}`;
        const names = byKey(item, K.systemName);
        expect(names, `${label} 01.system_name 개수`).toHaveLength(1);
        expect(norm(names[0]?.textContent ?? ""), `${label} 체계 이름`).toBe(SYSTEM_NAMES[index]);
        const values = byKey(item, K.systemValue);
        expect(values, `${label} 01.system_value 개수`).toHaveLength(1);
        const valueNames = norm(values[0]?.textContent ?? "").split(", ");
        const allowed = (name: string): boolean => {
          if (index === 0) return (SAJU_LABELS as readonly string[]).includes(name);
          if (index === 1) return (WESTERN_LABELS as readonly string[]).includes(name);
          if (index === 2) return NUMEROLOGY_LABEL.test(name);
          return (THAI_LABELS as readonly string[]).includes(name);
        };
        expect(valueNames.filter((name) => name === ""), `${label} 빈 값 이름`).toEqual([]);
        expect(valueNames.filter((name) => !allowed(name)), `${label} 목록에 없는 값 이름`).toEqual([]);
        const bodies = byKey(item, K.systemBody);
        expect(bodies, `${label} 01.system_body 개수`).toHaveLength(1);
        expect(norm(bodies[0]?.textContent ?? ""), `${label} 풀이 글`).not.toBe("");
      });
      sectionTexts.push(norm(section.textContent ?? ""));
      const text = bodyTextOf(html);
      expect(text.includes(norm(FUN_NOTICE_KO)), `${page.slug} 본문의 재미용 고지`).toBe(true);
      const assertive = text
        .split(/(?<=[.?!])\s+/)
        .flatMap((sentence) => assertiveReasons(check, sentence).map((reason) => `${reason} / ${sentence.slice(0, 40)}`));
      expect(assertive, `${page.slug} 단정 문장`).toEqual([]);
      closeDoc(doc);
    }
    expect(duplicatesOf(sectionTexts), "서로 같은 체계 절 본문").toEqual([]);

    const english = await renderEnType(TYPE_SLUGS.en[0] ?? "");
    expect(english.status, "영어 대조 렌더 상태").toBe(200);
    const englishDoc = docOf(english.html ?? "");
    expect(byKey(englishDoc, K.systemsSection), "영어 대조 렌더의 01.systems_section").toHaveLength(0);
    closeDoc(englishDoc);
  });

  /** 예시 글 한 줄을 읽는 독립 도우미예요. 꼴이 아니면 던져요. */
  const readExample = (text: string): { date: string; gender: "female" | "male" | null } => {
    const match = /^(\d{4})년 (\d{1,2})월 (\d{1,2})일생(?: (여성|남성))?$/.exec(norm(text));
    if (match === null) throw new Error(`예시 글 꼴이 아니에요: ${text}`);
    const [, year, month, day, gender] = match;
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return { date, gender: gender === "여성" ? "female" : gender === "남성" ? "male" : null };
  };

  /** 던지는 호출을 값으로 바꿔요. 스텁이나 구현이 던지면 `{ threw }` 로 견줘요. */
  const attemptValue = <T,>(run: () => T): T | { threw: string } => {
    try {
      return run();
    } catch (error) {
      return { threw: error instanceof Error ? error.message : String(error) };
    }
  };

  it("TC-type-intro-pages-32-002 페이지에 보인 생년월일 예시를 유형 계산에 넣으면 그 페이지의 유형이 나온다", async () => {
    const pairs = await expectSlugPairs();
    expectKeys(["exampleSection", "exampleItem"]);
    expect(readExample("1992년 2월 11일생 여성")).toEqual({ date: "1992-02-11", gender: "female" });
    expect(readExample("1992년 2월 11일생").gender).toBeNull();

    const pages = await koTypePages();
    expect(pages).toHaveLength(TYPE_COUNT);
    const sections: { slug: string; items: string[] }[] = [];
    for (const page of pages) {
      const doc = docOf(page.html ?? "");
      const found = byKey(doc, K.exampleSection);
      expect(found, `${page.slug} 01.example_section 개수`).toHaveLength(1);
      const items = byKey(found[0] as Element, K.exampleItem).map((item) => norm(item.textContent ?? ""));
      expect(items.length, `${page.slug} 01.example_item 수`).toBeGreaterThanOrEqual(1);
      sections.push({ slug: page.slug, items });
      closeDoc(doc);
    }

    const plain = attemptValue(() => exampleBirthInput({ date: "1992-02-11", gender: null }));
    expect(plain, "exampleBirthInput 호출").not.toHaveProperty("threw");
    const plainInput = plain as { date?: string; time?: string; lat?: number; lon?: number; gender?: string };
    expect(plainInput.date, "예시 입력의 날짜").toBe("1992-02-11");
    expect(plainInput.time || null, "예시 입력의 출생 시각").toBeNull();
    expect(plainInput.lat ?? null, "예시 입력의 위도").toBeNull();
    expect(plainInput.lon ?? null, "예시 입력의 경도").toBeNull();
    expect(plainInput.gender ?? null, "예시 입력의 성별").toBeNull();

    const { computeAxes } = await loadAxes();
    for (const { slug, items } of sections) {
      for (const text of items) {
        const read = attemptValue(() => readExample(text));
        expect(read, `${slug} 예시 글 읽기 ${text}`).not.toHaveProperty("threw");
        expect(attemptValue(() => parseTypeExampleLine(text)), `${slug} parseTypeExampleLine ${text}`).toEqual(read);
        const input = attemptValue(() => exampleBirthInput(read as { date: string; gender: "female" | "male" | null }));
        expect(input, `${slug} exampleBirthInput ${text}`).not.toHaveProperty("threw");
        expect(computeAxes(input as Parameters<typeof computeAxes>[0]).typeKey, `${slug} 예시 ${text} 의 유형`).toBe(pairs.get(slug));
      }
    }
  });
});

describe("한국어 유형 페이지 FAQ 와 메타", () => {
  /** 화면의 FAQ 를 표지 속성으로 문서 순서대로 읽어요. */
  const screenFaq = (doc: Document): { question: string; answer: string }[] =>
    [...doc.querySelectorAll(`[${FAQ_ATTRS.list}] [${FAQ_ATTRS.item}]`)].map((item) => ({
      question: norm(item.querySelector(`[${FAQ_ATTRS.question}]`)?.textContent ?? ""),
      answer: norm(item.querySelector(`[${FAQ_ATTRS.answer}]`)?.textContent ?? ""),
    }));

  it("TC-type-intro-pages-32-003 페이지마다 FAQ 가 셋 이상이고 체계 낱말 질문이 있으며 응답 HTML 의 FAQPage 가 화면 FAQ 와 순서까지 같다", async () => {
    await expectSlugPairs();
    expectKeys(["faqSection", "faqItem", "faqQuestion", "faqAnswer"]);
    expect(FAQ_DOM_ATTRS, "FAQ 표지 속성 이름").toEqual(FAQ_ATTRS);

    const pages = await koTypePages();
    expect(pages).toHaveLength(TYPE_COUNT);
    for (const page of pages) {
      const html = page.html ?? "";
      const doc = docOf(html);
      const sections = byKey(doc, K.faqSection);
      expect(sections, `${page.slug} 01.faq_section 개수`).toHaveLength(1);
      expect(sections[0]?.hasAttribute(FAQ_ATTRS.list), `${page.slug} faq_section 의 ${FAQ_ATTRS.list}`).toBe(true);
      expect(doc.querySelectorAll(`[${FAQ_ATTRS.list}]`), `${page.slug} ${FAQ_ATTRS.list} 요소 수`).toHaveLength(1);
      const screen = screenFaq(doc);
      expect(byKey(doc, K.faqItem).length, `${page.slug} 01.faq_item 수`).toBe(screen.length);
      expect(screen.length, `${page.slug} 화면 FAQ 수`).toBeGreaterThanOrEqual(3);
      const withSystemWord = screen.filter(
        ({ question }) => SYSTEM_WORDS.some((word) => question.includes(word)) || /생명수 [1-9][0-9]?/.test(question),
      );
      expect(withSystemWord.length, `${page.slug} 체계 낱말을 담은 질문 수`).toBeGreaterThanOrEqual(1);

      const faqBlocks = jsonLdValues(html).filter((block) => blockType(block) === "FAQPage");
      expect(faqBlocks, `${page.slug} FAQPage 블록`).toHaveLength(1);
      const entities = (faqBlocks[0]?.mainEntity ?? []) as { "@type"?: unknown; name?: unknown; acceptedAnswer?: { "@type"?: unknown; text?: unknown } }[];
      expect(entities.map((entity) => norm(String(entity.name))), `${page.slug} FAQPage 질문 목록`).toEqual(screen.map(({ question }) => question));
      expect(entities.map((entity) => norm(String(entity.acceptedAnswer?.text))), `${page.slug} FAQPage 답 목록`).toEqual(screen.map(({ answer }) => answer));
      expect(entities.map((entity) => [entity["@type"], entity.acceptedAnswer?.["@type"]]), `${page.slug} 원소 @type`).toEqual(
        entities.map(() => ["Question", "Answer"]),
      );
      closeDoc(doc);
    }
  });

  it("TC-type-intro-pages-32-004 제목에 유형 이름과 그 페이지 체계 값 이름이, 설명 메타에 체계 낱말이 있고 32개가 서로 다르다", async () => {
    await expectSlugPairs();
    expectKeys(["pageTitle", "systemValue"]);
    expect(await resolvedTitle("시험 제목"), "resolvedTitle 이 페이지 제목을 담는지").toContain("시험 제목");
    expect(await resolvedTitle({ absolute: "절대 제목" }), "title.absolute 는 템플릿을 건너뜀").toBe("절대 제목");

    const pages = await koTypePages();
    expect(pages).toHaveLength(TYPE_COUNT);
    const titles: string[] = [];
    const descriptions: string[] = [];
    for (const page of pages) {
      const doc = docOf(page.html ?? "");
      const values = byKey(doc, K.systemValue);
      expect(values, `${page.slug} 01.system_value 칸`).toHaveLength(4);
      const valueNames = values.flatMap((value) => norm(value.textContent ?? "").split(", "));
      const headings = byKey(doc, K.pageTitle);
      expect(headings, `${page.slug} 01.page_title 개수`).toHaveLength(1);
      const heading = norm(headings[0]?.textContent ?? "");
      closeDoc(doc);

      const meta = await metadataOf(`${PROD_ORIGIN}/type/${page.slug}`);
      const title = await resolvedTitle(meta.title);
      expect(title.includes(heading), `${page.slug} <title> 에 유형 이름 ${heading}`).toBe(true);
      expect(valueNames.some((name) => title.includes(name)), `${page.slug} <title> 에 체계 값 이름 ${valueNames.join(", ")}`).toBe(true);
      expect(typeof meta.description, `${page.slug} description 형`).toBe("string");
      const description = String(meta.description);
      expect(["사주", "별자리", "수비학", "태국 점성술"].some((word) => description.includes(word)), `${page.slug} description 의 체계 낱말`).toBe(true);
      titles.push(title);
      descriptions.push(description);
    }
    expect(duplicatesOf(titles), "서로 같은 <title>").toEqual([]);
    expect(duplicatesOf(descriptions), "서로 같은 description").toEqual([]);
  });
});
