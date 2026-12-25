// @vitest-environment node
/** 첫 화면과 개인 결과에 놓인 입구의 인수 시험이다. */
import { beforeAll, expect, it, vi } from "vitest";

import { DESKTOP, PHONE } from "../crossfate-s3-design-md/support/browser";
import { seedRecords, type Seed } from "../crossfate-s3-design-md/support/seed";
import { sleep, visit } from "../epic-20261220/support/kit";
import { expectNothingSent, openWithConsent, sent, settledSent } from "./support/analytics";
import { enter, entryOf, EXPECTED_ENTRIES, expectedEntries, visibleEntries } from "./support/entries";
import { openContext, readForm, settle, statusOf, TOOLS, waitStatus } from "./support/screen";
import { useBrowser, useWeb } from "./support/suite";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const server = useWeb();
const chrome = useBrowser();
let seed: Seed;

beforeAll(() => {
  seed = seedRecords(server.web.dataDir);
});

const BLANK_FORM = { year: "", month: "", day: "", time: "", place: "", gender: "" };

it("TC-manse-daily-taekil-i2-001 한국어 첫 화면의 입구 셋이 각각 맞는 화면을 열고 영어 첫 화면의 입구는 영어 주소를 연다", async () => {
  const { baseUrl } = server.web;
  for (const viewport of [PHONE, DESKTOP]) {
    const { context, page, close } = await openContext(chrome.browser, { viewport });
    const label = `폭 ${viewport[0]}`;
    try {
      expect(await visit(page, `${baseUrl}/`), `${label}: 첫 화면`).toBe(200);
      expect(await settle(() => visibleEntries(page), [...EXPECTED_ENTRIES]), `${label}: 첫 화면의 입구`).toEqual(EXPECTED_ENTRIES);
      for (const tool of TOOLS) {
        await visit(page, `${baseUrl}/`);
        expect(await enter(page, tool), `${label}: ${tool} 입구가 연 주소`).toBe(`/${tool}`);
        expect(await waitStatus(page, tool, "input"), `${label}: ${tool} 화면`).toBe("input");
        expect(context.pages(), `${label}: 같은 탭에서 열린다`).toHaveLength(1);
      }
      expect(await visit(page, `${baseUrl}/en`), `${label}: 영어 첫 화면`).toBe(200);
      expect(await settle(() => visibleEntries(page), [...expectedEntries("/en")]), `${label}: 영어 첫 화면의 입구`).toEqual(expectedEntries("/en"));
    } finally {
      await close();
    }
  }
});

it("TC-manse-daily-taekil-i2-009 한국어 개인 결과 화면의 입구 셋이 각각 맞는 화면을 열고 영어 개인 결과의 입구는 영어 주소를 연다", async () => {
  const { baseUrl } = server.web;
  for (const viewport of [PHONE, DESKTOP]) {
    const { context, page, close } = await openContext(chrome.browser, { viewport });
    const label = `폭 ${viewport[0]}`;
    try {
      expect(await visit(page, `${baseUrl}/result/${seed.resultId}`), `${label}: 개인 결과`).toBe(200);
      expect(await settle(() => visibleEntries(page), [...EXPECTED_ENTRIES]), `${label}: 개인 결과의 입구`).toEqual(EXPECTED_ENTRIES);
      for (const tool of TOOLS) {
        await visit(page, `${baseUrl}/result/${seed.resultId}`);
        expect(await enter(page, tool), `${label}: ${tool} 입구가 연 주소`).toBe(`/${tool}`);
        expect(await waitStatus(page, tool, "input"), `${label}: ${tool} 화면`).toBe("input");
        await sleep(500);
        expect(await statusOf(page, tool), `${label}: ${tool} 는 저절로 계산하지 않는다`).toBe("input");
        expect(await readForm(page, tool), `${label}: ${tool} 입력 칸이 비어 있다`).toEqual(BLANK_FORM);
        expect(context.pages(), `${label}: 같은 탭에서 열린다`).toHaveLength(1);
      }
      expect(await visit(page, `${baseUrl}/en/result/${seed.resultId}`), `${label}: 영어 개인 결과`).toBe(200);
      const body = await page.locator("main").first().innerText().catch(() => "");
      expect(body.length, `${label}: 영어 결과 본문의 길이`).toBeGreaterThan(200);
      expect(await settle(() => visibleEntries(page), [...expectedEntries("/en")]), `${label}: 영어 개인 결과의 입구`).toEqual(expectedEntries("/en"));
    } finally {
      await close();
    }
  }
});

it("TC-manse-daily-taekil-i2-014 첫 화면과 개인 결과의 입구가 보일 때와 누를 때 이벤트를 한 번씩 보내고 home_card_click 과 동의 없는 전송이 없다", async () => {
  const { baseUrl } = server.web;
  const places = [
    { place: "home", path: "/" },
    { place: "result", path: `/result/${seed.resultId}` },
  ] as const;
  for (const { place, path } of places) {
    for (const tool of TOOLS) {
      for (const choice of ["accept", "reject"] as const) {
        const label = `${place} ${tool} ${choice}`;
        const opened = await openWithConsent(chrome.browser, baseUrl, choice);
        try {
          const { page } = opened;
          await visit(page, `${baseUrl}${path}`);
          for (let round = 0; round < 2; round += 1) {
            for (const each of TOOLS) {
              await entryOf(page, each).first().scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => undefined);
              await sleep(200);
            }
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
            await sleep(200);
            await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
            await sleep(200);
          }
          if (choice === "accept") {
            expect(await settledSent(opened, "date_tool_entry_view"), `${label}: 입구가 보일 때`).toEqual([{ place }]);
            expect(sent(opened, "date_tool_entry_click"), `${label}: 누르기 전`).toEqual([]);
          }
          expect(await enter(page, tool), `${label}: 연 주소`).toBe(`/${tool}`);
          expect(await waitStatus(page, tool, "input"), `${label}: 연 화면`).toBe("input");
          if (choice === "reject") {
            await expectNothingSent(opened, label);
            continue;
          }
          expect(await settledSent(opened, "date_tool_open"), `${label}: 새 화면이 열릴 때`).toEqual([{ tool }]);
          expect(sent(opened, "date_tool_entry_click"), `${label}: 입구를 누를 때`).toEqual([{ place, tool }]);
          expect(sent(opened, "date_tool_entry_view"), `${label}: 입구 보임은 한 번이다`).toEqual([{ place }]);
          expect(sent(opened, "home_card_click"), `${label}: 첫 화면 카드 이벤트`).toEqual([]);
        } finally {
          await opened.close();
        }
      }
    }
  }
});
