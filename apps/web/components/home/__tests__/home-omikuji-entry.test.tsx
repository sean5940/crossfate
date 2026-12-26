// @vitest-environment jsdom
/**
 * 첫 화면 뽑기 입구가 산통 화면을 연 언어에만 있는지 보는 시험이다 (ADR-0055 2.1, 6절 필수 게이트 시험).
 * 입구 묶음은 진입 조각 목록보다 뒤에 있고 저마다 자기 언어의 산통 화면으로 간다.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/[locale]/page";

import { HOME_OMIKUJI_ENTRY_COPY_KO, HOME_OMIKUJI_ENTRY_UX_KEYS, homeOmikujiEntryCopy, homeOmikujiEntryHref } from "../omikuji-entry";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.setConfig({ testTimeout: 60_000 });

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

/** 본문만 본다. 내비게이션의 오늘의 운세 항목은 입구 묶음이 아니다. */
async function renderHomeMain(locale: "ko" | "en" | "ja" | "zh-hant" | "th" | "vi"): Promise<Element> {
  const { container } = render(await Home({ params: Promise.resolve({ locale }) }));
  const main = container.querySelector("main");
  if (main === null) throw new Error("첫 화면에 main 이 없다");
  return main;
}

describe("첫 화면 뽑기 입구", () => {
  it("omikuji entry on korean and english home", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
    expect(homeOmikujiEntryHref("ko")).toBe("/santong");
    expect(homeOmikujiEntryHref("en")).toBe("/en/santong");
    expect(homeOmikujiEntryHref("ja")).toBe("/ja/santong");
    for (const locale of ["zh-hant", "th", "vi"] as const) expect(homeOmikujiEntryHref(locale)).toBe(`/${locale}/santong`);

    // 한국어: 안내 하나와 링크 하나가 진입 조각 목록 뒤 묶음에 있다.
    const ko = await renderHomeMain("ko");
    const links = ko.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.link}"]`);
    const leads = ko.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.lead}"]`);
    expect(links).toHaveLength(1);
    expect(leads).toHaveLength(1);
    const link = links[0]!;
    const lead = leads[0]!;
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/santong");
    expect(link.textContent).toBe("흔들어 오늘의 운세 뽑기");
    expect(lead.tagName).toBe("P");
    expect(lead.textContent).toBe(HOME_OMIKUJI_ENTRY_COPY_KO.lead);
    const list = ko.querySelector('[data-ux-key="ux.epic_20261102.01.card_list"]')!;
    expect(list.compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(ko.querySelectorAll('a[href="/santong"]')).toHaveLength(1);
    cleanup();

    // 영어: 같은 자리에 영어 글과 영어 주소의 입구가 하나 있다.
    const en = await renderHomeMain("en");
    const enLink = en.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.link}"]`);
    expect([...enLink].map((a) => [a.getAttribute("href"), a.textContent])).toEqual([["/en/santong", homeOmikujiEntryCopy("en").link]]);
    expect(en.querySelector(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.lead}"]`)?.textContent).toMatch(/Korean box of fortune sticks/);
    expect(en.querySelectorAll('a[href="/santong"]')).toHaveLength(0);
    cleanup();

    // 다른 언어: 같은 자리에 그 언어 글과 그 언어 주소의 입구가 하나 있다.
    for (const locale of ["ja", "zh-hant", "th", "vi"] as const) {
      const main = await renderHomeMain(locale);
      const { link: label, lead: text } = homeOmikujiEntryCopy(locale);
      const entry = main.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.link}"]`);
      expect([...entry].map((a) => [a.getAttribute("href"), a.textContent])).toEqual([[`/${locale}/santong`, label]]);
      expect(main.querySelector(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.lead}"]`)?.textContent).toBe(text);
      cleanup();
    }
  });
});
