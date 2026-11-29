// @vitest-environment jsdom
/**
 * 첫 화면 뽑기 입구가 한국어 첫 화면에만 있는지 보는 시험이다 (ADR-0055 2.1, 6절 필수 게이트 시험).
 * 입구 묶음은 기능 줄 목록 다음 형제이고 영어 첫 화면에는 입구 요소와 /omikuji 링크가 없다.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { HomeDashboard } from "../HomeDashboard";
import { HomeOmikujiEntry } from "../HomeOmikujiEntry";
import { getHomeMessages } from "../messages";
import { HOME_OMIKUJI_ENTRY_COPY_KO, HOME_OMIKUJI_ENTRY_UX_KEYS, homeOmikujiEntryHref } from "../omikuji-entry";

afterEach(cleanup);

function renderDashboard(locale: "ko" | "en") {
  return render(<HomeDashboard locale={locale} messages={getHomeMessages(locale)} readingCount={null} />).container;
}

describe("첫 화면 뽑기 입구", () => {
  it("omikuji entry only on korean home", () => {
    expect(homeOmikujiEntryHref("ko")).toBe("/omikuji");
    expect(homeOmikujiEntryHref("en")).toBeNull();

    // 한국어: 안내 하나와 링크 하나가 기능 줄 목록 바로 다음 묶음에 있다.
    const ko = renderDashboard("ko");
    const links = ko.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.link}"]`);
    const leads = ko.querySelectorAll(`[data-ux-key="${HOME_OMIKUJI_ENTRY_UX_KEYS.lead}"]`);
    expect(links).toHaveLength(1);
    expect(leads).toHaveLength(1);
    const link = links[0];
    const lead = leads[0];
    expect(link?.tagName).toBe("A");
    expect(link?.getAttribute("href")).toBe("/omikuji");
    expect(link?.textContent).toBe(HOME_OMIKUJI_ENTRY_COPY_KO.link);
    expect(lead?.tagName).toBe("P");
    expect(lead?.textContent).toBe(HOME_OMIKUJI_ENTRY_COPY_KO.lead);
    const list = ko.querySelector('[data-ux-key="ux.epic_20261102.01.card_list"]');
    expect(list?.nextElementSibling?.contains(link ?? null)).toBe(true);
    expect(list?.contains(link ?? null)).toBe(false);
    expect(ko.querySelectorAll('a[href="/omikuji"]')).toHaveLength(1);
    cleanup();

    // 영어: 입구 요소도 /omikuji 링크도 없다.
    const en = renderDashboard("en");
    expect(en.querySelectorAll(`[data-ux-key^="ux.ko_omikuji_2026_11.01."]`)).toHaveLength(0);
    expect(en.querySelectorAll('a[href*="omikuji"]')).toHaveLength(0);
    cleanup();

    // 입구 묶음 혼자 그려도 영어면 아무것도 없다.
    expect(render(<HomeOmikujiEntry locale="en" />).container.innerHTML).toBe("");
  });
});
