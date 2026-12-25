// @vitest-environment jsdom
import { TYPE_KEYS } from "@crossfate/axes";
import { domainCopy, typeNames, type Locale } from "@crossfate/narrate";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import TypePage, { generateMetadata } from "@/app/[locale]/type/[slug]/page";
import { TypeExamplesSection } from "@/components/type-pages/TypeExamplesSection";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { toSlug } from "@/lib/typeSlug";
import { publicPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

// 화면 명세의 Key 를 글자 그대로 옮겼다. 구현 상수를 읽지 않는다.
const KEY = {
  pageTitle: "ux.type_intro_pages_32.01.page_title",
  ctaTop: "ux.type_intro_pages_32.01.cta_top",
  systemsSection: "ux.type_intro_pages_32.01.systems_section",
  systemItem: "ux.type_intro_pages_32.01.system_item",
  systemName: "ux.type_intro_pages_32.01.system_name",
  ctaSystems: "ux.type_intro_pages_32.01.cta_systems",
  exampleSection: "ux.type_intro_pages_32.01.example_section",
  exampleItem: "ux.type_intro_pages_32.01.example_item",
  faqSection: "ux.type_intro_pages_32.01.faq_section",
  faqQuestion: "ux.type_intro_pages_32.01.faq_question",
  ctaBottom: "ux.type_intro_pages_32.01.cta_bottom",
  hubLink: "ux.type_intro_pages_32.01.hub_link",
} as const;

/** 네 체계 절 안에만 있는 Key 다. 절과 절 뒤 버튼 사이에서 이것 말고는 나오면 안 된다. */
const SYSTEMS_INNER_KEYS: readonly string[] = [
  KEY.systemsSection,
  "ux.type_intro_pages_32.01.systems_heading",
  KEY.systemItem,
  KEY.systemName,
  "ux.type_intro_pages_32.01.system_value",
  "ux.type_intro_pages_32.01.system_body",
];

const FIRST_TYPE = TYPE_KEYS[0]!;

afterEach(() => {
  vi.unstubAllEnvs();
});

async function typePageRoot(locale: Locale): Promise<HTMLElement> {
  const slug = toSlug(typeNames(locale)[FIRST_TYPE]!.name);
  const page = await TypePage({ params: Promise.resolve({ locale, slug }) });
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      {page}
    </I18nProvider>,
  );
  return root;
}

function byKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** 문서 순서대로 Key 를 읽어 `wanted` 에 든 것만 남긴다. 각 Key 가 한 번씩 그 순서로 나와야 `wanted` 와 같다. */
function keysInOrder(root: ParentNode, wanted: readonly string[]): string[] {
  return [...root.querySelectorAll("[data-ux-key]")]
    .map((el) => el.getAttribute("data-ux-key") ?? "")
    .filter((key) => wanted.includes(key));
}

function allKeys(root: ParentNode): string[] {
  return [...root.querySelectorAll("[data-ux-key]")].map((el) => el.getAttribute("data-ux-key") ?? "");
}

describe("한국어 유형 페이지", () => {
  it.each([KEY.ctaTop, KEY.ctaSystems, KEY.ctaBottom])("%s 버튼 하나가 「내 유형 확인하기」 글로 생년월일 입력 주소를 연다", async (key) => {
    const root = await typePageRoot("ko");
    const buttons = byKey(root, key);
    expect(buttons).toHaveLength(1);
    expect(buttons[0]!.tagName).toBe("A");
    expect(buttons[0]!.getAttribute("href")).toBe("/birth");
    expect(buttons[0]!.textContent).toBe("내 유형 확인하기");
  });

  it("네 체계 절과 절 뒤 버튼 사이에 절 밖 Key 요소가 없다", async () => {
    const keys = allKeys(await typePageRoot("ko"));
    const between = keys.slice(keys.indexOf(KEY.systemsSection), keys.indexOf(KEY.ctaSystems));
    expect(between.length).toBeGreaterThan(1);
    expect(between.filter((key) => !SYSTEMS_INNER_KEYS.includes(key))).toEqual([]);
  });

  it("생년월일 예시 절이 「YYYY년 M월 D일생」 꼴 예시 줄을 하나 이상 담는다", async () => {
    const sections = byKey(await typePageRoot("ko"), KEY.exampleSection);
    expect(sections).toHaveLength(1);
    const lines = byKey(sections[0]!, KEY.exampleItem).map((item) => item.textContent ?? "");
    expect(lines.length).toBeGreaterThanOrEqual(1);
    for (const line of lines) expect(line).toMatch(/^\d{4}년 \d{1,2}월 \d{1,2}일생( 여성| 남성)?$/);
  });

  it("네 체계 절 하나에 소절 넷이 사주·서양 점성술·수비학·태국 점성술 순서로 있다", async () => {
    const root = await typePageRoot("ko");
    const sections = byKey(root, KEY.systemsSection);
    expect(sections).toHaveLength(1);
    const items = byKey(sections[0]!, KEY.systemItem);
    expect(items.map((item) => byKey(item, KEY.systemName)[0]?.textContent)).toEqual([
      "사주",
      "서양 점성술",
      "수비학",
      "태국 점성술",
    ]);
  });

  it("FAQ 절이 펼친 질문 셋을 담고 마지막은 유형 확인 방법을 묻는다", async () => {
    const sections = byKey(await typePageRoot("ko"), KEY.faqSection);
    expect(sections).toHaveLength(1);
    const questions = byKey(sections[0]!, KEY.faqQuestion).map((question) => question.textContent);
    expect(questions).toHaveLength(3);
    expect(questions[2]).toBe("내 유형은 어떻게 확인하나요?");
  });

  it("안내 카드의 옛 버튼 없이 본문에서 생년월일 입력으로 가는 링크는 버튼 셋뿐이다", async () => {
    const root = await typePageRoot("ko");
    const birthLinks = [...root.querySelectorAll('main a[href="/birth"]')].map((link) => link.getAttribute("data-ux-key"));
    expect(birthLinks).toEqual([KEY.ctaTop, KEY.ctaSystems, KEY.ctaBottom]);
  });

  it("유형 이름 제목 뒤로 버튼·네 체계 절·예시 절·FAQ 절·허브 링크가 화면 명세 순서대로 한 번씩 나온다", async () => {
    const root = await typePageRoot("ko");
    const order = [
      KEY.pageTitle,
      KEY.ctaTop,
      KEY.systemsSection,
      KEY.ctaSystems,
      KEY.exampleSection,
      KEY.faqSection,
      KEY.ctaBottom,
      KEY.hubLink,
    ];
    expect(keysInOrder(root, order)).toEqual(order);
    expect(byKey(root, KEY.pageTitle)[0]!.textContent).toBe(typeNames("ko")[FIRST_TYPE]!.name);
  });
});

describe("한국어 유형 페이지 메타 제목", () => {
  it("32 유형 모두 문서 제목이 공개 페이지 목록의 제목과 같고 서로 다르다", async () => {
    const titles: string[] = [];
    for (const typeKey of TYPE_KEYS) {
      const slug = toSlug(typeNames("ko")[typeKey]!.name);
      const meta = await generateMetadata({ params: Promise.resolve({ locale: "ko", slug }) });
      const page = findPublicPage(`type:${typeKey}`);
      expect(page).not.toBeNull();
      expect(meta.title).toBe(publicPageTitle(page!, "ko"));
      titles.push(String(meta.title));
    }
    expect(new Set(titles).size).toBe(TYPE_KEYS.length);
  });
});

describe("생년월일 예시 절", () => {
  it("예시가 없으면 빈 절이나 안내 문구 없이 아무것도 그리지 않는다", () => {
    expect(renderToStaticMarkup(<TypeExamplesSection examples={[]} locale="ko" />)).toBe("");
  });
});

// 앞 증분 화면 명세의 성격·재물운 묶음 Key 와 그 묶음이 들어갈 영역이다. 구현 상수를 읽지 않는다.
const SECTION_GROUPS = [
  { key: "ux.epic_20261116_i2.02.personality_section", domain: "A" },
  { key: "ux.epic_20261116_i2.02.wealth_section", domain: "B" },
] as const;

async function typePageRootIn(locale: Locale): Promise<HTMLElement> {
  if (locale === "en") {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
  }
  return typePageRoot(locale);
}

describe("유형 페이지 성격·재물운 본문 묶음", () => {
  it.each(["ko", "en"] as const)("%s 유형 페이지에 성격 묶음과 재물운 묶음이 하나씩 있다", async (locale) => {
    const root = await typePageRootIn(locale);
    expect(SECTION_GROUPS.map(({ key }) => byKey(root, key).length)).toEqual([1, 1]);
  });

  it.each(["ko", "en"] as const)("%s 유형 페이지의 두 묶음은 절 제목을 담지 않고 성격·재물 절 제목 아래에 있다", async (locale) => {
    const root = await typePageRootIn(locale);
    for (const { key, domain } of SECTION_GROUPS) {
      const group = byKey(root, key)[0]!;
      expect(group.querySelector("h2")).toBeNull();
      expect(group.textContent).not.toBe("");
      const heading = group.closest("section")?.querySelector("h2")?.textContent;
      expect([1, -1].map((side) => domainCopy(domain, side, locale).title)).toContain(heading);
    }
  });
});

describe("영어 유형 페이지", () => {
  it("한국어 유형 페이지와 같은 제목·버튼·절 Key 가 같은 차례로 있다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const root = await typePageRoot("en");
    // 페이지가 실제로 그려졌는지 유형 이름 제목으로 먼저 확인한다.
    expect(root.querySelector("h1")?.textContent).toBe(typeNames("en")[FIRST_TYPE]!.name);
    const epicKeys = (el: HTMLElement) =>
      [...el.querySelectorAll("[data-ux-key]")]
        .map((node) => node.getAttribute("data-ux-key") ?? "")
        .filter((key) => key.startsWith("ux.type_intro_pages_32."));
    expect(epicKeys(root)).toEqual(epicKeys(await typePageRoot("ko")));
  });

  it("안내 카드의 옛 버튼 대신 맨 위와 맨 아래 버튼을 둔다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const root = await typePageRoot("en");
    const label = getMessages("en").ui.typePage.cta;
    const keys = [...root.querySelectorAll("a")].filter((link) => link.textContent === label).map((link) => link.getAttribute("data-ux-key"));
    expect(keys).toEqual([KEY.ctaTop, KEY.ctaSystems, KEY.ctaBottom]);
  });
});
