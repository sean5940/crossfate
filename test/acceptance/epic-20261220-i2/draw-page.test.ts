// @vitest-environment node
/**
 * 뽑기 화면 인수 시험(TC-001·006)이다. 운영 빌드 위 Playwright chromium 이다.
 * 서버 저장소는 작업 폴더의 파일이다(`support/slip-file.ts` 머리 설명).
 */
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import {
  KEYS,
  allGtagCalls,
  answerConsent,
  drawToken,
  holdDraw,
  kstToday,
  newToken,
  openTab,
  reachedResult,
  sel,
  stickRecord,
  tap,
  textOf,
  visible,
  visit,
  type KeyAlias,
  type TabOptions,
} from "../epic-20261220/support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "../epic-20261220/support/web";
import { launchChromium } from "../three-js-bucket/web-server";

import { BUCKET_ALT, DRAW_DOCUMENT_TITLE, GRADES, HIDDEN_TERMS, PAGE_TITLE, gradeOf, stickLabel, termsIn } from "./support/expected";
import { I2_KEYS, MOTION_DENIED_INIT, collectText, itemRows, leaks, settledEvents } from "./support/page";
import { insertSlips, linesV2, poemOf, readDrawFile, slipRows } from "./support/slip-file";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

let web: MeasuredWeb;
let browser: Browser;

beforeAll(async () => {
  web = await startMeasuredWeb();
  browser = await launchChromium({ webgl: true });
});

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  await web?.stop();
});

const DRAWS_API = "**/api/omikuji/draws";

interface DrawState {
  name: string;
  /** 그 상태에서만 보이는 요소다. */
  key: KeyAlias;
  options: TabOptions;
  /** 기록을 넣고 그 토큰을 낸다. 오늘 기록이라 화면을 열기 직전에 부른다. */
  seed?: () => string;
  /** 화면을 열기 전에 하는 일이다. */
  before?: (page: Page) => Promise<void>;
  /** 화면을 연 뒤 그 상태로 만드는 일이다. 못 하면 거짓이다. */
  act?: (page: Page) => Promise<boolean>;
}

/** 오늘 세 번을 다 뽑은 1판 기록이다. */
function seedExhausted(): string {
  const token = newToken();
  const today = kstToday();
  insertSlips(
    web.dataDir,
    slipRows(1, token)
      .slice(0, 3)
      .map((row, at) => ({ ...row, kstDay: today, drawIndex: at + 1, issuedAt: new Date().toISOString() })),
  );
  return token;
}

it("TC-epic-20261220-i2-001 뽑기 화면이 두 주소에서 200 으로 열리고 모든 상태의 보이는 글·제목·설명에 숨길 낱말이 0개다", async () => {
  for (const width of [1280, 375] as const) {
    for (const path of ["/omikuji", "/ko/omikuji"]) {
      const where = `${path} 폭 ${width}`;
      const tab = await openTab(browser, web.baseUrl, { width });
      try {
        const page = tab.page;
        expect(await visit(page, `${web.baseUrl}${path}`), where).toBe(200);
        expect(["/omikuji", "/ko/omikuji"], where).toContain(new URL(page.url()).pathname);
        expect(await visible(page.locator(sel(I2_KEYS.pageTitle))), `${where} 제목`).toBe(true);
        expect(await textOf(page.locator(sel(I2_KEYS.pageTitle))), where).toBe(PAGE_TITLE);
        const title = await page.title();
        expect(title, where).toBe(DRAW_DOCUMENT_TITLE);
        expect(title, where).not.toContain("산통점");
        const description = await page
          .locator('meta[name="description"]')
          .first()
          .getAttribute("content", { timeout: 3000 })
          .catch(() => null);
        expect(description ?? "", where).toContain("산통");
        expect(description ?? "", where).toContain("산가지");
        expect(await collectText(page, sel(I2_KEYS.bucketSlot)), `${where} 상자 대체 글`).toContain(BUCKET_ALT);
        expect(termsIn(await collectText(page), HIDDEN_TERMS), where).toEqual([]);
      } finally {
        await tab.close();
      }
    }
  }

  // 붙잡은 뽑기 요청이다. 글을 모은 뒤 끊어 준다.
  const held: (() => void)[] = [];
  const states: DrawState[] = [
    {
      name: "denied",
      key: I2_KEYS.deniedNotice,
      options: { width: 375, extraInit: [MOTION_DENIED_INIT] },
      act: (page) => tap(page.locator(sel(KEYS.shakeStart)), 15_000),
    },
    { name: "fallback", key: KEYS.fallbackBox, options: { width: 1280, reducedMotion: true } },
    {
      name: "loading",
      key: I2_KEYS.waitingMessage,
      options: { width: 1280 },
      before: (page) =>
        page.route(DRAWS_API, async (route) => {
          await new Promise<void>((release) => held.push(release));
          await route.abort().catch(() => undefined);
        }),
      act: (page) => holdDraw(page),
    },
    {
      name: "error",
      key: I2_KEYS.failMessage,
      options: { width: 1280 },
      before: (page) => page.route(DRAWS_API, (route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" })),
      act: (page) => holdDraw(page),
    },
    { name: "empty", key: KEYS.exhaustedMessage, options: { width: 1280 }, seed: seedExhausted },
  ];
  for (const state of states) {
    const options = state.seed === undefined ? state.options : { ...state.options, token: state.seed() };
    const tab = await openTab(browser, web.baseUrl, options);
    try {
      const page = tab.page;
      await state.before?.(page);
      expect(await visit(page, `${web.baseUrl}/ko/omikuji`), state.name).toBe(200);
      if (state.act !== undefined) expect(await state.act(page), `${state.name} 동작`).toBe(true);
      expect(await visible(page.locator(sel(state.key)), 20_000), `${state.name} 상태 요소`).toBe(true);
      expect(termsIn(await collectText(page), HIDDEN_TERMS), state.name).toEqual([]);
    } finally {
      for (const release of held.splice(0)) release();
      await tab.close();
    }
  }
});

it("TC-epic-20261220-i2-006 실제 뽑기의 결과 화면이 2판으로 그려지고 `omikuji_draw` 의 `grade` 가 발급 행 등급과 같다", async () => {
  const tab = await openTab(browser, web.baseUrl, { width: 1280 });
  try {
    const page = tab.page;
    await visit(page, `${web.baseUrl}/ko/omikuji`);
    expect(await answerConsent(page, "accept"), "동의 띠").toBe(true);

    const answered = page
      .waitForResponse((response) => response.request().method() === "POST" && response.url().endsWith("/api/omikuji/draws"), {
        timeout: 60_000,
      })
      .then((response) => response.json() as Promise<{ stickNo?: number; kstDay?: string; drawIndex?: number }>)
      .catch(() => null);
    expect(await holdDraw(page), "꾹 누르기").toBe(true);
    const issued = await answered;
    expect(issued, "뽑기 응답").not.toBeNull();
    expect(await reachedResult(page, 40_000), "결과 화면으로 이동").toBe(true);
    expect(await visible(page.locator(sel(KEYS.gradeName))), "등급 이름").toBe(true);

    const token = (await drawToken(tab.context)) ?? "";
    expect(token).not.toBe("");
    const rows = readDrawFile(web.dataDir).slips.filter(
      (row) => row.drawToken === token && row.kstDay === issued?.kstDay && row.drawIndex === issued?.drawIndex,
    );
    expect(rows, "발급 행").toHaveLength(1);
    const [row] = rows;
    if (row === undefined) return;
    expect(row.stickNo).toBe(issued?.stickNo);
    expect(row.itemLines).toHaveLength(8);
    expect(row.copyEdition, "문구 판").toBe(2);
    expect(row.extraItemLines, "새 두 항목의 줄 번호").toHaveLength(2);

    expect((await stickRecord(page)).texts).toEqual([stickLabel(row.stickNo)]);
    const { v2 } = gradeOf(row.grade);
    expect(await textOf(page.locator(sel(KEYS.gradeName)))).toBe(v2.ko);
    expect(await textOf(page.locator(sel(KEYS.gradeHanja)))).toBe(v2.hanja);
    expect(await textOf(page.locator(sel(KEYS.stickLine)))).toBe(stickLabel(row.stickNo));
    const lines = linesV2(row);
    const shown = await itemRows(page, KEYS.itemList);
    expect(shown).toHaveLength(10);
    expect(shown.map(({ line }) => line)).toEqual(lines);

    const read = () => allGtagCalls(page);
    const draws = await settledEvents(read, "omikuji_draw", 1);
    expect(draws.map((params) => params.grade)).toEqual([row.grade]);
    expect(GRADES.map(({ grade }) => grade)).toContain(draws[0]?.grade);
    // 회차 값은 막대 번호와 우연히 같을 수 있어 값을 따로 견주고 새는 값 찾기에서 뺀다
    expect(draws.map((params) => params.draw_index)).toEqual([String(row.drawIndex)]);
    const secrets = {
      texts: [...lines, ...poemOf(2, row.grade, row.poemNo)],
      stickNo: row.stickNo,
      ids: [row.drawId, token],
    };
    expect(leaks(draws.map((params) => ({ ...params, draw_index: "" })), secrets)).toEqual([]);

    await page.reload({ waitUntil: "load" }).catch(() => null);
    expect(await visible(page.locator(sel(KEYS.gradeName))), "새로고침 뒤 등급 이름").toBe(true);
    expect(await settledEvents(read, "omikuji_draw", 1), "새로고침 뒤").toHaveLength(1);
  } finally {
    await tab.close();
  }
});
