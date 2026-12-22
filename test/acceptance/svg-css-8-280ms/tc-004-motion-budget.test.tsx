// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 연출 길이가 예산 안인지 보는 인수 시험이다. TC-svg-css-8-280ms-004 를 다룬다(oracle: widget).
 * 서버가 바로 답하는 문맥에서 움직임을 켜고 확정 시각 `t0` 부터 결과 이동 `t1` 까지, 결과 화면 마운트 `t2` 부터 판이 `open` 이 되는 `t3` 까지를 잰다.
 * 시계는 `FRAME`(16ms) 단위로 앞당긴다. 그래서 여유 `FRAME` 은 측정 눈금이다.
 * 실제 화면 전환 몫(520ms)은 jsdom 이 재지 못해 「전환 몫을 뺀 연출 합 ≤ 1,860ms」 로 본다(ADR-0056 N절 판단 (3)).
 * TASK-0a 가 확인한 브라우저 실행기(Playwright Chromium, CI CIC-0002 가 받는다)로 같은 흐름을 실측하는 시험은 이 task 에서 더하지 않았다.
 * 개발 서버와 실제 결과 데이터가 드는 흐름이라 인수 시험 실행 환경(jsdom·가짜 서버)만으로는 서지 않는다. 구현 문서 「판정 요약」 에 적었다.
 * 펼치는 판은 옛 원통 기록에만 남아(ADR-0069 2.6) `t2`·`t3` 은 같은 결과 경로의 옛 기록으로 잰다. 새 쪽지는 펼침이 0ms 인지 따로 본다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubAnimate } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { PROD_ORIGIN, flushMount, renderPanel, renderResult, replaceSpy, resetWidgetWorld, runSteps, softChecks } from "../epic-20261119/support/kit";

import {
  ART,
  BUDGET,
  FRAME,
  FRESH_KEY,
  MIN_SHAKE,
  PLANNED,
  PULL_FULL,
  SETTLE,
  SLIP_AT_ONCE,
  UNFOLD,
  confirmHold,
  confirmShake,
  firstKey,
  frameUntil,
  legacyResultWorld,
  openDrawWorld,
  readSlipResult,
  routeOnce,
  unmountPanel,
} from "./support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

let anim: ReturnType<typeof stubAnimate> | null = null;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  window.sessionStorage.clear();
});

afterEach(() => {
  anim?.restore();
  anim = null;
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetResizeObserverStub();
});

async function measure(kind: "shake" | "hold", label: string): Promise<void> {
  const soft = softChecks();
  const { world, server, clock } = openDrawWorld(kind === "shake" ? "available-android" : "unavailable");
  anim = stubAnimate();
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();

  // (가)
  const t0 = kind === "shake" ? await confirmShake(panel.container, clock) : await confirmHold(panel.container, clock);
  const t1 = await frameUntil(() => replaceSpy.mock.calls.length > 0, SETTLE);
  const route = routeOnce(`${label} (가)`);
  const fresh = window.sessionStorage.getItem(FRESH_KEY);
  unmountPanel();

  // (나) 같은 결과 경로의 옛 기록을 그린다.
  const legacy = await legacyResultWorld(server.token(), route);
  await renderResult(legacy, server.token(), route);
  await flushMount();
  const t2 = Date.now();
  const paperAtMount = firstKey(document, ART)?.getAttribute("data-paper") ?? null;
  const t3 = await frameUntil(() => firstKey(document, ART)?.getAttribute("data-paper") === "open", SETTLE);

  const toMove = t1 === null ? Number.NaN : t1 - t0;
  const toOpen = t3 === null ? Number.NaN : t3 - t2;
  soft.check(`${label} (1)`, () => {
    expect(t1, `${label} (1) 결과 이동 시각 t1`).not.toBeNull();
    expect(toMove, `${label} (1) t1 - t0 ≤ MIN_SHAKE + PULL_FULL + FRAME`).toBeLessThanOrEqual(MIN_SHAKE + PULL_FULL + FRAME);
  });
  soft.check(`${label} (2)`, () => {
    expect(paperAtMount, `${label} (2) 결과 화면 마운트 직후 data-paper`).toBe("folded");
    expect(t3, `${label} (2) 판이 open 이 된 시각 t3`).not.toBeNull();
    expect(toOpen, `${label} (2) t3 - t2 ≤ UNFOLD + 2 × FRAME`).toBeLessThanOrEqual(UNFOLD + 2 * FRAME);
  });
  soft.check(`${label} (3)`, () => {
    expect(toMove + toOpen, `${label} (3) 연출 합(${toMove} + ${toOpen}) ≤ PLANNED + 3 × FRAME`).toBeLessThanOrEqual(PLANNED + 3 * FRAME);
    expect(toMove + toOpen + (BUDGET - PLANNED), `${label} (3) 연출 합 + 전환 몫 ≤ BUDGET + 3 × FRAME`).toBeLessThanOrEqual(BUDGET + 3 * FRAME);
  });

  const slip = await readSlipResult(world, server.token(), route, anim.calls, fresh);
  soft.check(`${label} (4)`, () => {
    expect(slip, `${label} (4) 새 쪽지 결과는 펼침 없이 처음부터 보인다`).toEqual(SLIP_AT_ONCE);
  });
  soft.done();
}

describe("TC-svg-css-8-280ms-004 연출 길이 예산", () => {
  it("TC-svg-css-8-280ms-004 서버가 바로 답하는 문맥에서 움직임을 켜고 뽑기를 확정하면 확정부터 결과 이동까지와 결과 화면 마운트부터 펼침 끝까지를 더한 연출 길이가 1,860ms 이하라 화면 전환 몫 520ms 를 더해도 2,380ms 이하다", async () => {
    // 머리: 테스트 안 독립 상수끼리
    expect(PLANNED, "머리: PLANNED").toBe(1860);
    expect(BUDGET - PLANNED, "머리: BUDGET - PLANNED").toBe(520);
    expect(MIN_SHAKE + PULL_FULL + FRAME, "머리: 이동 상한").toBe(1396);
    expect(UNFOLD + 2 * FRAME, "머리: 펼침 상한").toBe(512);

    await runSteps(
      [
        ["(가)(나) 흔들어 뽑기", () => measure("shake", "흔들기")],
        ["(다) 꾹 눌러 뽑기", () => measure("hold", "꾹 누르기")],
      ],
      () => {
        anim?.restore();
        anim = null;
        resetWidgetWorld();
        window.sessionStorage.clear();
      },
    );
  });
});
