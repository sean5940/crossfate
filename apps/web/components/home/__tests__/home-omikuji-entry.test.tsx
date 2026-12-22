// @vitest-environment jsdom
/**
 * 첫 화면 뽑기 입구가 한국어 첫 화면에만 있는지 보는 시험이다 (ADR-0055 2.1, 6절 필수 게이트 시험).
 * 입구 묶음은 진입 조각 목록보다 뒤에 있고 영어 첫 화면에는 입구 요소와 /omikuji 링크가 없다.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/[locale]/page";

import { HomeOmikujiEntry } from "../HomeOmikujiEntry";
import { HOME_OMIKUJI_ENTRY_COPY_KO, HOME_OMIKUJI_ENTRY_UX_KEYS, homeOmikujiEntryHref } from "../omikuji-entry";

vi.mock("server-only", () => ({}));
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
async function renderHomeMain(locale: "ko" | "en"): Promise<Element> {
  const { container } = render(await Home({ params: Promise.resolve({ locale }) }));
  const main = container.querySelector("main");
  if (main === null) throw new Error("첫 화면에 main 이 없다");
  return main;
}

describe("첫 화면 뽑기 입구", () => {
  it("omikuji entry only on korean home", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    expect(homeOmikujiEntryHref("ko")).toBe("/omikuji");
    expect(homeOmikujiEntryHref("en")).toBeNull();

    // 한국어: 안내 하나와 링크 하나가 진입 조각 목록 뒤 묶음에 있다.
    const ko = await renderHomeMain("ko");
    const links = ko.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.link}"]`);
    const leads = ko.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.lead}"]`);
    expect(links).toHaveLength(1);
    expect(leads).toHaveLength(1);
    const link = links[0]!;
    const lead = leads[0]!;
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/omikuji");
    expect(link.textContent).toBe("흔들어 오늘의 운세 뽑기");
    expect(lead.tagName).toBe("P");
    expect(lead.textContent).toBe(HOME_OMIKUJI_ENTRY_COPY_KO.lead);
    const list = ko.querySelector('[data-ux-key="ux.epic_20261102.01.card_list"]')!;
    expect(list.compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(ko.querySelectorAll('a[href="/omikuji"]')).toHaveLength(1);
    cleanup();

    // 영어: 입구 요소도 /omikuji 링크도 없다.
    const en = await renderHomeMain("en");
    expect(en.querySelector("h1")).not.toBeNull();
    expect(en.querySelectorAll(`[data-ux-key^="ux.ko_omikuji_2026_11.01."]`)).toHaveLength(0);
    expect(en.querySelectorAll('a[href*="omikuji"]')).toHaveLength(0);
    cleanup();

    // 입구 묶음 혼자 그려도 영어면 아무것도 없다.
    expect(render(<HomeOmikujiEntry locale="en" />).container.innerHTML).toBe("");
  });
});
