// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 흔들기 문턱 인수 시험이다. TC-epic-20261119-005 를 다룬다(oracle: widget).
 * 센서로 흔든 누적이 앞 문턱의 2배에 못 미치면 뽑기 요청이 없고 2배에 닿으면 정확히 한 건이며 본문에 센서 값이 없는지 본다.
 *
 * 표본은 `shakeFeeder` 가 보낸다. 표본 하나가 게이지에 1 씩 쌓이므로 누적은 보낸 횟수다.
 * (라) 는 원문 문장이 모호해 「새 렌더에서 2배만큼의 표본을 쉬지 않고 한꺼번에 보내도 요청이 한 건」 으로 읽었다.
 * 관측 항목 (가)~(마) 는 `runSteps` 로 차례로 돌아 앞 항목이 실패해도 뒤 항목이 돈다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";

import { SENSOR_MARKS, T0, expectedGauge } from "./support/constants";
import {
  PROD_ORIGIN,
  allByKey,
  fakeServer,
  flush,
  flushMount,
  gaugeValue,
  installMotion,
  installNavigation,
  issueRequests,
  makeWorld,
  one,
  press,
  recordFetch,
  renderPanel,
  resetWidgetWorld,
  runSteps,
  shakeFeeder,
  useFakeClock,
  type ShakeFeeder,
} from "./support/kit";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

const E_SHAKE = "ux.epic_20261119_i2.01.shake_start";
const E_GAUGE = "ux.epic_20261119_i2.01.gauge";
const E_WAIT = "ux.epic_20261119_i2.01.waiting_message";

/** 요청 본문 JSON 의 키다. JSON 이 아니면 그 사실을 한 칸짜리 키로 낸다. */
function bodyKeys(bodyText: string): string[] {
  try {
    const parsed: unknown = JSON.parse(bodyText);
    return typeof parsed === "object" && parsed !== null ? Object.keys(parsed) : ["<객체 아님>"];
  } catch {
    return ["<JSON 아님>"];
  }
}

describe("TC-epic-20261119-005 흔들기 문턱", () => {
  it("TC-epic-20261119-005 센서로 흔든 누적이 앞 문턱의 2배에 못 미치면 뽑기 요청이 없고 2배에 닿으면 요청이 한 건 나가며 그 본문에 센서 값이 없다", async () => {
    // 머리: 앞 문턱은 1 이상의 정수다
    expect(Number.isInteger(SHAKE_TARGET_BASE) && SHAKE_TARGET_BASE >= 1, "머리: SHAKE_TARGET_BASE 는 1 이상의 정수").toBe(true);
    const base = SHAKE_TARGET_BASE;

    installMotion("available-android");
    installNavigation();
    useFakeClock();
    const world = makeWorld("memory", T0);
    const server = fakeServer({ world });
    const fetched = recordFetch();

    /** 새 패널을 그려 「흔들기 시작」 을 누른다. 센서 문맥이 `available-android` 라 권한 질문은 없다. */
    async function startShaking(): Promise<{ root: HTMLElement; feeder: ShakeFeeder }> {
      const panel = await renderPanel({ remaining: 3 });
      await flushMount();
      await press(one(panel.container, E_SHAKE, "흔들기 시작 버튼"));
      return { root: panel.container, feeder: shakeFeeder() };
    }

    const gaugeOf = (root: ParentNode): number => gaugeValue(one(root, E_GAUGE, "게이지"), "게이지");
    const sent = (): number => issueRequests(server).length;
    const issuedBodies: string[] = [];

    const first = await startShaking();

    await runSteps([
      [
        "(가) 앞 문턱만큼 흔든다",
        async () => {
          first.feeder.feed(base);
          await flush();
          expect(gaugeOf(first.root), "(가) 게이지").toBe(expectedGauge(base, 2 * base));
          expect(sent(), "(가) 요청 수").toBe(0);
        },
      ],
      [
        "(나) 2배보다 하나 모자라게 흔든다",
        async () => {
          first.feeder.feed(base - 1);
          await flush();
          expect(gaugeOf(first.root), "(나) 게이지").toBe(expectedGauge(2 * base - 1, 2 * base));
          expect(sent(), "(나) 요청 수").toBe(0);
          expect(allByKey(first.root, E_WAIT), "(나) 기다리는 중 안내 개수").toHaveLength(0);
        },
      ],
      [
        "(다) 2배에 닿게 하나 더 흔든다",
        async () => {
          first.feeder.feed(1);
          await flush();
          expect(gaugeOf(first.root), "(다) 게이지").toBe(expectedGauge(2 * base, 2 * base));
          expect(sent(), "(다) 요청 수").toBe(1);
          expect(allByKey(first.root, E_WAIT), "(다) 기다리는 중 안내 개수").toHaveLength(1);
          first.feeder.feed(10);
          await flush();
          expect(sent(), "(다) 표본을 더 보낸 뒤 요청 수").toBe(1);
          issuedBodies.push(...issueRequests(server).map((request) => request.bodyText));
        },
      ],
      [
        "(라) 새 렌더에서 2배만큼 쉬지 않고 보낸다",
        async () => {
          cleanup();
          const before = sent();
          const second = await startShaking();
          second.feeder.feed(2 * base);
          await flush();
          expect(sent() - before, "(라) 새 렌더의 요청 수").toBe(1);
          issuedBodies.push(...issueRequests(server).slice(before).map((request) => request.bodyText));
        },
      ],
      [
        "(마) 요청에 센서 값이 없다",
        async () => {
          expect(issuedBodies.length, "(마) 견줄 요청 본문 수").toBeGreaterThan(0);
          for (const body of issuedBodies) {
            expect(bodyKeys(body), "(마) 요청 본문 JSON 의 키").toEqual(["requestKey"]);
            for (const mark of SENSOR_MARKS) expect(body.includes(mark), `(마) 본문에 센서 값 ${mark} 이 있는가`).toBe(false);
          }
          const drawCalls = fetched.calls.filter((call) => call.url.includes("/api/omikuji/draws"));
          expect(drawCalls.length, "(마) 견줄 발급 요청 수").toBeGreaterThan(0);
          for (const call of drawCalls) {
            for (const mark of SENSOR_MARKS) {
              expect(call.url.includes(mark), `(마) 요청 주소에 센서 값 ${mark} 이 있는가`).toBe(false);
              expect(call.headers.includes(mark), `(마) 요청 머리에 센서 값 ${mark} 이 있는가`).toBe(false);
            }
          }
        },
      ],
    ]);
  });
});
