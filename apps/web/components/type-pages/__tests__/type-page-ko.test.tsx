// @vitest-environment jsdom
import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames, type Locale } from "@crossfate/narrate";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import TypePage from "@/app/[locale]/type/[slug]/page";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { toSlug } from "@/lib/typeSlug";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

// 화면 명세의 Key 를 글자 그대로 옮겼다. 구현 상수를 읽지 않는다.
const KEY = {
  pageTitle: "ux.type_intro_pages_32.01.page_title",
  ctaTop: "ux.type_intro_pages_32.01.cta_top",
  systemsSection: "ux.type_intro_pages_32.01.systems_section",
  systemItem: "ux.type_intro_pages_32.01.system_item",
  systemName: "ux.type_intro_pages_32.01.system_name",
  hubLink: "ux.type_intro_pages_32.01.hub_link",
} as const;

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

describe("한국어 유형 페이지", () => {
  it("맨 위 버튼 하나가 「내 유형 확인하기」 글로 생년월일 입력 주소를 연다", async () => {
    const root = await typePageRoot("ko");
    const buttons = byKey(root, KEY.ctaTop);
    expect(buttons).toHaveLength(1);
    expect(buttons[0]!.tagName).toBe("A");
    expect(buttons[0]!.getAttribute("href")).toBe("/birth");
    expect(buttons[0]!.textContent).toBe("내 유형 확인하기");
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

  it("유형 이름 제목 뒤로 맨 위 버튼·네 체계 절·허브 링크가 차례로 한 번씩 나온다", async () => {
    const root = await typePageRoot("ko");
    const order = [KEY.pageTitle, KEY.ctaTop, KEY.systemsSection, KEY.hubLink];
    expect(keysInOrder(root, order)).toEqual(order);
    expect(byKey(root, KEY.pageTitle)[0]!.textContent).toBe(typeNames("ko")[FIRST_TYPE]!.name);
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
});
