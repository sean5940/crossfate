// @vitest-environment jsdom
import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames, typePageSentences, type Locale } from "@crossfate/narrate";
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

  it("안내 카드의 옛 버튼 없이 생년월일 입력으로 가는 링크는 버튼 셋뿐이다", async () => {
    const root = await typePageRoot("ko");
    const birthLinks = [...root.querySelectorAll('a[href="/birth"]')].map((link) => link.getAttribute("data-ux-key"));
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

describe("유형 페이지 성격·재물운 문장 묶음 (UX-epic-20261116-i2-02)", () => {
  // 화면 명세의 Key 를 글자 그대로 옮겼다.
  const GROUP_KEYS = {
    personality: "ux.epic_20261116_i2.02.personality_section",
    wealth: "ux.epic_20261116_i2.02.wealth_section",
  } as const;

  async function pageRoot(typeKey: (typeof TYPE_KEYS)[number], locale: Locale): Promise<HTMLElement> {
    const slug = toSlug(typeNames(locale)[typeKey]!.name);
    const page = await TypePage({ params: Promise.resolve({ locale, slug }) });
    const root = document.createElement("div");
    root.innerHTML = renderToStaticMarkup(
      <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
        {page}
      </I18nProvider>,
    );
    return root;
  }

  /** 묶음 안 문장을 문서 순서(첫머리·설명·짚을 점)로 읽는다. */
  function sentencesIn(group: Element): string[] {
    return [...group.querySelectorAll("p, li")].map((el) => el.textContent ?? "");
  }

  it("ko 유형 페이지 32장마다 두 묶음이 정확히 하나씩 서고 절 제목을 담지 않으며 글이 typePageSentences 와 같다", async () => {
    for (const typeKey of TYPE_KEYS) {
      const root = await pageRoot(typeKey, "ko");
      for (const section of ["personality", "wealth"] as const) {
        const groups = byKey(root, GROUP_KEYS[section]);
        expect(groups, `${typeKey} ${section}`).toHaveLength(1);
        const group = groups[0]!;
        expect(group.className).toBe("contents");
        expect(group.querySelector("h1, h2, h3")).toBeNull();
        expect(sentencesIn(group)).toEqual(typePageSentences(typeKey, section, "ko"));
        // 절 제목은 묶음 밖 같은 절 안에 있다.
        expect(group.parentElement?.querySelector(":scope > h2")?.textContent).toBeTruthy();
      }
    }
  });

  it("성격 묶음이 재물운 묶음보다 앞에 나오고 둘은 서로 다른 글이다", async () => {
    const root = await pageRoot(FIRST_TYPE, "ko");
    const order = [GROUP_KEYS.personality, GROUP_KEYS.wealth];

    expect(keysInOrder(root, order)).toEqual(order);
    expect(sentencesIn(byKey(root, GROUP_KEYS.personality)[0]!)).not.toEqual(sentencesIn(byKey(root, GROUP_KEYS.wealth)[0]!));
  });

  it("en 유형 페이지도 두 묶음이 하나씩 서고 글이 typePageSentences 와 같다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    for (const typeKey of [TYPE_KEYS[0]!, TYPE_KEYS[1]!, TYPE_KEYS[31]!]) {
      const root = await pageRoot(typeKey, "en");
      for (const section of ["personality", "wealth"] as const) {
        const groups = byKey(root, GROUP_KEYS[section]);
        expect(groups).toHaveLength(1);
        expect(sentencesIn(groups[0]!)).toEqual(typePageSentences(typeKey, section, "en"));
      }
    }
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
    expect(renderToStaticMarkup(<TypeExamplesSection examples={[]} />)).toBe("");
  });
});

describe("영어 유형 페이지", () => {
  it("한국어 유형 페이지에만 있는 제목·버튼·절 Key 가 하나도 없다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const root = await typePageRoot("en");
    // 페이지가 실제로 그려졌는지 유형 이름 제목으로 먼저 확인한다.
    expect(root.querySelector("h1")?.textContent).toBe(typeNames("en")[FIRST_TYPE]!.name);
    const epicKeys = [...root.querySelectorAll("[data-ux-key]")]
      .map((el) => el.getAttribute("data-ux-key") ?? "")
      .filter((key) => key.startsWith("ux.type_intro_pages_32."));
    expect(epicKeys).toEqual([]);
  });

  it("안내 카드의 옛 버튼 하나를 그대로 둔다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const root = await typePageRoot("en");
    const oldLabel = getMessages("en").ui.typePage.cta;
    expect([...root.querySelectorAll("a")].filter((link) => link.textContent === oldLabel)).toHaveLength(1);
  });
});
