// @vitest-environment node
/**
 * 뽑기 흐름 인수 시험(TC-001·002·003·018). 운영 빌드(`next build && next start`) 위 Playwright chromium 이다.
 *
 * 시험용 저장소는 서버마다 따로 둔 파일 `DrawStore`(`<작업 폴더>/.data/omikuji-draws.json`)다.
 * 로컬 next start 에는 D1 바인딩이 없어 서버가 같은 파일 구현을 쓴다. 시험은 같은 파일을 `createFileDrawStore` 로 읽고 쓴다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Browser } from "playwright";

import { createFileDrawStore } from "@/server/omikuji/file-draw-store";
import type { DrawStore, IssueDrawInput, SlipRecord } from "@/server/omikuji/draw-store";

import { launchChromium } from "../three-js-bucket/web-server";
import {
  DISCLAIMER_TEXT,
  GA_HOSTS,
  KEYS,
  OPEN_AT_MS,
  SCENE_WAIT_MS,
  SENSOR_VALUES,
  SLOW_HOLD_MS,
  allGtagCalls,
  allMarks,
  answerConsent,
  drawToken,
  eventsNamed,
  gradeRowV2,
  holdDraw,
  kstToday,
  newToken,
  openTab,
  ownParams,
  reachedResult,
  sel,
  sleep,
  startShake,
  stickLabel,
  stickRecord,
  textOf,
  visible,
  visit,
  type Tab,
} from "./support/kit";
import { pageMs } from "./support/slow-clock";
import { startMeasuredWeb, type MeasuredWeb } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

let web: MeasuredWeb;
let browser: Browser;
let store: DrawStore;

beforeAll(async () => {
  web = await startMeasuredWeb();
  browser = await launchChromium({ webgl: true });
  store = createFileDrawStore(web.dataDir);
});

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  await web?.stop();
});

/** 스텁이 던져도 시험이 예외로 끝나지 않게 null 로 바꾼다. */
async function safely<T>(run: () => Promise<T>): Promise<T | null> {
  try {
    return await run();
  } catch {
    return null;
  }
}

/** 뽑기 이벤트 매개변수에 허용된 키다(EVT-epic-20261220-01·02). */
const DRAW_EVENT_KEYS = new Set(["grade", "draw_index", "input", "visit", "render"]);

/** 시계를 늦춘 탭에서 뽑는다. */
async function drawFromPage(tab: Tab, input: "shake" | "alt"): Promise<boolean> {
  const started = input === "shake" ? await startShake(tab.page) : await holdDraw(tab.page, SLOW_HOLD_MS);
  if (!started) return false;
  return reachedResult(tab.page, 60_000);
}

async function runFirstDraw(input: "shake" | "alt"): Promise<void> {
  const tab = await openTab(browser, web.baseUrl, { width: input === "shake" ? 375 : 1280, shake: input === "shake", slowClock: true });
  try {
    await visit(tab.page, `${web.baseUrl}/ko/santong`);
    await answerConsent(tab.page, "accept");

    // 머리 단언: 상자 장면 Key 가 보인다.
    expect(await visible(tab.page.locator(sel(KEYS.boxScene)), SCENE_WAIT_MS)).toBe(true);

    const reached = await drawFromPage(tab, input);
    expect(reached).toBe(true);
    await sleep(pageMs(OPEN_AT_MS + 1000));

    const draws = tab.draws.filter((draw) => draw.status === 200);
    expect(draws).toHaveLength(1);
    const body = draws[0]?.body ?? {};
    const stickNo = body.stickNo;
    expect(typeof stickNo).toBe("number");
    const kstDay = String(body.kstDay ?? "");
    const drawIndex = Number(body.drawIndex ?? 0);

    const token = (await drawToken(tab.context)) ?? "";
    const row = await safely(() => store.findSlipByDay(token, kstDay, drawIndex as SlipRecord["drawIndex"]));
    expect(row).not.toBeNull();
    expect(row?.stickNo).toBe(stickNo);

    const marks = await allMarks(tab.page);
    expect(marks.filter((mark) => mark.name === "omikuji:stick-exit")).toHaveLength(1);

    const stick = await stickRecord(tab.page);
    expect(stick.max).toBe(1);
    expect(stick.texts[0] ?? "").toBe(stickLabel(Number(stickNo)));

    expect(await textOf(tab.page.locator(sel(KEYS.stickLine)))).toBe(stickLabel(Number(stickNo)));
    const expected = gradeRowV2(row?.grade ?? "");
    expect(await textOf(tab.page.locator(sel(KEYS.gradeName)))).toContain(expected?.ko ?? "?");
    expect(await textOf(tab.page.locator(sel(KEYS.gradeHanja)))).toContain(expected?.hanja ?? "?");

    const calls = await allGtagCalls(tab.page);
    const renders = eventsNamed(calls, "omikuji_render");
    const drawEvents = eventsNamed(calls, "omikuji_draw");
    expect(renders.map((params) => params.render)).toEqual(["webgl"]);
    expect(drawEvents).toHaveLength(1);
    expect(drawEvents[0]?.grade).toBe(row?.grade);
    expect(drawEvents[0]?.render).toBe("webgl");
    expect(drawEvents[0]?.input).toBe(input);

    // 막대 번호는 숫자라 회차 값과 겹칠 수 있다. 번호는 키 이름으로 보고 토큰·뽑기 ID·센서 값은 값으로 견준다.
    const forbidden = [token, row?.drawId ?? "", ...SENSOR_VALUES].filter((value) => value.length > 0);
    for (const params of [...renders, ...drawEvents]) {
      const own = ownParams(params);
      expect(Object.keys(own).filter((key) => !DRAW_EVENT_KEYS.has(key))).toEqual([]);
      for (const value of Object.values(own).map((item) => String(item))) {
        expect(forbidden.filter((bad) => value.includes(bad))).toEqual([]);
        expect(value.length).toBeLessThanOrEqual(16);
      }
      expect(own).not.toHaveProperty("stickNo");
      expect(own).not.toHaveProperty("stick_no");
    }
  } finally {
    await tab.close();
  }
}

describe("epic-20261220 뽑기 흐름", () => {
  it("TC-epic-20261220-001 폰 흔들기와 데스크톱 꾹 누르기 모두 게이지 100% 에서 상자가 뒤집혀 서버 응답과 같은 막대가 하나 나온다 (갈래 A 폭 375 흔들기)", async () => {
    await runFirstDraw("shake");
  });

  it("TC-epic-20261220-001 폰 흔들기와 데스크톱 꾹 누르기 모두 게이지 100% 에서 상자가 뒤집혀 서버 응답과 같은 막대가 하나 나온다 (갈래 B 폭 1280 꾹 누르기)", async () => {
    await runFirstDraw("alt");
  });

  it("TC-epic-20261220-002 분석 쿠키에 동의하지 않으면 뽑기를 해도 gtag 호출이 0건이다", async () => {
    const tab = await openTab(browser, web.baseUrl, { width: 1280 });
    try {
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      expect(await answerConsent(tab.page, "reject")).toBe(true);
      expect(await visible(tab.page.locator(sel(KEYS.holdButton)))).toBe(true);

      expect(await holdDraw(tab.page)).toBe(true);
      expect(await reachedResult(tab.page, 40_000)).toBe(true);
      expect(await visible(tab.page.locator(sel(KEYS.gradeName)), 15_000)).toBe(true);
      await sleep(2000);

      expect(await allGtagCalls(tab.page)).toEqual([]);
      expect(tab.requests.filter((request) => GA_HOSTS.test(request.url)).map((request) => request.url)).toEqual([]);
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-003 뽑기 요청에 센서 값이 실리지 않고 오락 목적 안내가 그대로 보인다", async () => {
    const tab = await openTab(browser, web.baseUrl, { width: 375, reducedMotion: true, shake: true });
    try {
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      await answerConsent(tab.page, "reject");
      expect(await visible(tab.page.locator(sel(KEYS.shakeStart)))).toBe(true);
      expect(await visible(tab.page.getByText(DISCLAIMER_TEXT))).toBe(true);

      expect(await startShake(tab.page)).toBe(true);
      expect(await reachedResult(tab.page, 40_000)).toBe(true);
      expect(await visible(tab.page.locator(sel(KEYS.gradeName)), 15_000)).toBe(true);
      expect(await visible(tab.page.getByText(DISCLAIMER_TEXT))).toBe(true);

      const drawPosts = tab.requests.filter((request) => request.method === "POST" && request.url.includes("/api/omikuji/draws"));
      expect(drawPosts.length).toBeGreaterThanOrEqual(1);
      const leaked = tab.requests.flatMap((request) =>
        SENSOR_VALUES.filter((value) => request.body.includes(value)).map((value) => `${request.url} ${value}`),
      );
      expect(leaked).toEqual([]);
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-018 옛 기록 세 번이 있는 날에는 네 번째 뽑기가 막히고 옛 기록이 바뀌지 않는다", async () => {
    const token = newToken();
    const kstDay = kstToday();
    const grades: IssueDrawInput["grade"][] = ["daeun", "botong", "sohyung"];
    for (const [index, grade] of grades.entries()) {
      const seeded = await store.issueDraw({
        drawId: crypto.randomUUID(),
        requestKey: `tc018-seed-${index}-${crypto.randomUUID()}`,
        token,
        kstDay,
        grade,
        verseNo: index + 1,
        issuedAt: new Date(Date.now() - (3 - index) * 60_000),
      });
      expect(seeded.kind).toBe("issued");
    }
    const snapshot = async () =>
      (await store.listDrawRows())
        .filter((row) => row.token === token)
        .map((row) => ({ drawId: row.drawId, drawIndex: row.drawIndex, grade: row.grade, verseNo: row.verseNo, issuedAt: row.issuedAt.toISOString() }))
        .sort((a, b) => a.drawIndex - b.drawIndex);
    const before = await snapshot();
    expect(before).toHaveLength(3);

    const tab = await openTab(browser, web.baseUrl, { width: 1280, token });
    try {
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      expect(await visible(tab.page.locator(sel(KEYS.exhaustedMessage)), 15_000)).toBe(true);
      expect(await visible(tab.page.locator(sel(KEYS.lastResultLink)))).toBe(true);

      const response = await tab.page.request.post(`${web.baseUrl}/api/omikuji/draws`, {
        headers: { "content-type": "application/json" },
        data: { requestKey: crypto.randomUUID() },
      });
      expect(response.status()).toBe(409);
      const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      expect(body.status).toBe("exhausted");

      expect(await snapshot()).toEqual(before);
    } finally {
      await tab.close();
    }
  });
});
