// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 불러오기 실패·시간 한도 초과·넘겨받은 뒤 문맥 잃음에서 SVG 판으로 물러서고 꾹 눌러 뽑기가 결과 화면에 닿는지 보는 인수 시험이다.
 * TC-three-js-bucket-004 를 다룬다(oracle: widget, AC-three-js-bucket-004, observes: EVT-three-js-bucket-01).
 *
 * 경우 셋은 한 시험 안에서 차례로 돈다. 경우마다 렌더·`sessionStorage`·GA4 대역(`installGtagProbe` granted)을 새로 놓는다.
 * 「렌더 열」 은 `omikuji_render` 의 `render` 값을 나간 차례로 늘어놓은 배열이다(`support/kit.ts` 의 `renderSeq`).
 * 「실은 값」 은 gtag 제어 키와 공통 전송 문맥 키(`GA4_BASE_PARAMS`)를 뺀 나머지로 읽는다(앞 에픽 svg-css-8-280ms 해석). 이 TC 는 `render` 값만 읽는다.
 * 움직임 켬은 test-support 에 `stubMatchMedia` 가 없어 앞 증분 도우미 `installMatchMedia` 로 놓는다.
 */

import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fakeBucketSceneModule, isBucketShown, seedRenderArm } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import {
  PROD_ORIGIN,
  advanceMs,
  clearAllCookies,
  flushMount,
  freshDocument,
  ga4Calls,
  installGtagProbe,
  issueRequests,
  renderPanel,
  renderResult,
  replaceSpy,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetWidgetWorld,
  resultTargetOf,
  softChecks,
} from "../epic-20261119/support/kit";
import { confirmHold, countKey, firstKey, openDrawWorld, unmountPanel } from "../svg-css-8-280ms/support/kit";

import { advanceToHandover, enter3dContext, renderSeq, resetSceneMocks, shownBy, step } from "./support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));
vi.mock("@/components/omikuji/bucket-3d/load", async () => (await import("./support/scene-mocks")).loadModule);
vi.mock("@/components/omikuji/webgl-support", async () => (await import("./support/scene-mocks")).webglModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** Key(테스트 안 독립 상수, keys.md). */
const SLOT = "ux.three_js_bucket.01.bucket_slot";
const CANVAS = "ux.three_js_bucket.01.bucket_3d";
const BUCKET = "ux.epic_20261119_i2.01.bucket";
const GRADE = "ux.epic_20261119_i2.02.grade_name";
/** 값 표(테스트 안 독립 상수). */
const LOAD_TIMEOUT = 4000;
const HANDOVER = 200;
const FRAME = 16;
const SETTLE = 5000;

type Case = "A" | "B" | "C";
const OPTS: Record<Case, Parameters<typeof fakeBucketSceneModule>[0]> = {
  A: { failLoad: true },
  B: { neverResolve: true },
  C: { fps: 60 },
};
const EXPECTED_SEQ: Record<Case, string[]> = { A: ["fallback"], B: ["fallback"], C: ["webgl", "fallback"] };

let probe: ReturnType<typeof installGtagProbe> | null = null;

function teardown(): void {
  probe?.restore();
  probe = null;
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetSceneMocks();
  freshDocument();
  clearAllCookies();
  window.sessionStorage.clear();
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  window.sessionStorage.clear();
  resetSceneMocks();
});

afterEach(() => {
  teardown();
  vi.unstubAllEnvs();
  resetResizeObserverStub();
});

const renderOf = (): string | null => firstKey(document, SLOT)?.getAttribute("data-render") ?? null;
const shown = (key: string): boolean => shownBy(isBucketShown, firstKey(document, key));

interface Observed {
  kind: Case;
  mid: { render: string | null; seq: unknown[] } | null;
  fellBack: { render: string | null; bucketShown: boolean; canvasShown: boolean; seq: unknown[] };
  disposes: number;
  issued: number;
  replaces: number;
  grades: number;
  afterDraw: { render: string | null; seq: unknown[] };
}

async function runCase(kind: Case): Promise<Observed> {
  const { world, server, clock } = openDrawWorld("available-android");
  resetAnalyticsForTest();
  probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST0000" });
  const fake = fakeBucketSceneModule(OPTS[kind]);
  enter3dContext(fake, (arm) => seedRenderArm(arm));
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const seq = (): unknown[] => (probe === null ? [] : renderSeq(ga4Calls(probe)));

  let mid: Observed["mid"] = null;
  if (kind === "A") {
    await step(FRAME * 3);
  } else if (kind === "B") {
    await step(LOAD_TIMEOUT - FRAME);
    mid = { render: renderOf(), seq: seq() };
    await step(2 * FRAME);
  } else {
    await advanceToHandover(renderOf, { frame: FRAME, limitMs: LOAD_TIMEOUT - FRAME, handoverMs: HANDOVER });
    await act(async () => {
      fake.scenes[0]?.loseContext();
    });
    await step(FRAME);
  }
  const fellBack = { render: renderOf(), bucketShown: shown(BUCKET), canvasShown: shown(CANVAS), seq: seq() };

  const replaceBefore = replaceSpy.mock.calls.length;
  await confirmHold(panel.container, clock);
  await advanceMs(SETTLE);
  const afterDraw = { render: renderOf(), seq: seq() };
  const issued = issueRequests(server).length;
  const replaces = replaceSpy.mock.calls.length - replaceBefore;
  const target = replaces === 1 ? resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0])) : null;
  unmountPanel();
  let grades = 0;
  if (target !== null) {
    await renderResult(world, server.token(), target);
    await flushMount();
    grades = countKey(document, GRADE);
  }
  const disposes = (fake.scenes[0]?.calls ?? []).filter((call) => call.name === "dispose").length;
  return { kind, mid, fellBack, disposes, issued, replaces, grades, afterDraw };
}

describe("TC-three-js-bucket-004 물러서도 뽑기가 막히지 않는다", () => {
  it("TC-three-js-bucket-004 3D 문맥에서 불러오기 실패·시간 한도 초과·넘겨받은 뒤 문맥 잃음 세 경우 모두 SVG 산통이 보이고 꾹 눌러서 뽑기로 요청 1건이 나가 결과 화면에 닿으며 omikuji_render fallback 이 한 번 나간다", async () => {
    // 머리: 독립 상수끼리
    expect(LOAD_TIMEOUT - FRAME + 2 * FRAME, "머리: (B) 는 한도를 한 프레임 넘긴다").toBeGreaterThan(LOAD_TIMEOUT);

    const observed: Observed[] = [];
    for (const kind of ["A", "B", "C"] as const) {
      observed.push(await runCase(kind));
      teardown();
    }

    const soft = softChecks();
    const b = observed.find((o) => o.kind === "B");
    soft.check("(1)", () => {
      expect(b?.mid?.render, "(1) (B) 한도 앞 data-render").toBe("pending");
      expect(b?.mid?.seq, "(1) (B) 한도 앞 렌더 열").toEqual([]);
    });
    for (const o of observed) {
      soft.check(`(2) ${o.kind}`, () => {
        expect(o.fellBack.render, `(2) (${o.kind}) 물러선 뒤 data-render`).toBe("fallback");
        expect(o.fellBack.bucketShown, `(2) (${o.kind}) BUCKET 보임`).toBe(true);
        expect(o.fellBack.canvasShown, `(2) (${o.kind}) CANVAS 안 보임`).toBe(false);
      });
      soft.check(`(3) ${o.kind}`, () => {
        expect(o.fellBack.seq, `(3) (${o.kind}) 렌더 열`).toEqual(EXPECTED_SEQ[o.kind]);
      });
      soft.check(`(5) ${o.kind}`, () => {
        expect(o.issued, `(5) (${o.kind}) 뽑기 요청 수`).toBe(1);
        expect(o.replaces, `(5) (${o.kind}) replaceSpy 호출 수`).toBe(1);
        expect(o.grades, `(5) (${o.kind}) 결과 화면 GRADE 수`).toBe(1);
      });
      soft.check(`(6) ${o.kind}`, () => {
        expect(o.afterDraw.seq, `(6) (${o.kind}) 뽑은 뒤 렌더 열`).toEqual(EXPECTED_SEQ[o.kind]);
        expect(o.afterDraw.render, `(6) (${o.kind}) 뽑은 뒤 data-render`).toBe("fallback");
      });
    }
    soft.check("(4)", () => {
      expect(observed.find((o) => o.kind === "C")?.disposes, "(4) (C) dispose 호출 수").toBe(1);
    });
    soft.done();
  });
});
