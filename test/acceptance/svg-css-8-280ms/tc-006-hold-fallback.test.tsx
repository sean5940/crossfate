// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 센서가 없거나 권한을 거부한 문맥에서 꾹 눌러 뽑는 인수 시험이다. TC-svg-css-8-280ms-006 을 다룬다(oracle: widget).
 * 센서 문맥 둘(`unavailable`: 생성자 없음, `denied-ios`: `requestPermission` 이 `'denied'`)마다
 * `HOLD_MS - 1` 만 누르고 떼면 요청이 0건이고 `HOLD_MS` 를 누르면 요청 1건 뒤 펼쳐진 결과 화면에 닿는지 본다.
 * 움직임을 켠 문맥이라 꾹 눌러 뽑아도 막대 단계에 막대 하나와 `animate` 호출 하나가 있어야 한다.
 * 뽑기 요청은 가짜 서버의 발급 경로(`POST /api/omikuji/draws`)로 간 요청만 센다.
 * 누르기를 채운 뒤에는 손을 떼지 않은 채 시계를 `FRAME` 단위로 `SETTLE` 까지 앞당기며 막대 단계를 본다.
 * 펼치는 판은 옛 원통 기록에만 남아(ADR-0069 2.6) 같은 결과 경로의 옛 기록으로 보고 방금 뽑은 새 쪽지도 이어서 본다.
 */

import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubAnimate } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import {
  PROD_ORIGIN,
  advanceMs,
  flushMount,
  issueRequests,
  one,
  press,
  renderPanel,
  renderResult,
  replaceSpy,
  resetWidgetWorld,
  runSteps,
  softChecks,
} from "../epic-20261119/support/kit";

import {
  ART,
  BUCKET,
  FOLD2,
  FOLD3,
  FRAME,
  FRESH_KEY,
  GRADE,
  HOLD,
  HOLD_MS,
  READING,
  SAVE,
  SETTLE,
  SHAKE_START,
  SHARE,
  SLIP_AT_ONCE,
  STICK,
  UNFOLD,
  animOn,
  countKey,
  firstKey,
  legacyResultWorld,
  openDrawWorld,
  readSlipResult,
  routeOnce,
  tick,
  unmountPanel,
  visible,
  type SensorKind,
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

async function runContext(kind: Extract<SensorKind, "unavailable" | "denied-ios">, label: string): Promise<void> {
  const soft = softChecks();
  const { world, server } = openDrawWorld(kind);
  anim = stubAnimate();
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;

  // (가)
  if (kind === "denied-ios") await press(one(root, SHAKE_START, `${label} 흔들기 시작 버튼`));
  const holdCount = countKey(root, HOLD);
  soft.check(`${label} (1)`, () => {
    expect(holdCount, `${label} (1) 꾹 눌러서 뽑기 버튼 수`).toBe(1);
  });
  const hold = one(root, HOLD, `${label} 꾹 눌러서 뽑기 버튼`);
  fireEvent.pointerDown(hold);
  await tick(HOLD_MS - 1);
  fireEvent.pointerUp(hold);
  await advanceMs(SETTLE);
  const shortRequests = issueRequests(server).length;
  const shortMoves = replaceSpy.mock.calls.length;
  soft.check(`${label} (2)`, () => {
    expect(shortRequests, `${label} (2) ${HOLD_MS - 1}ms 누름 뒤 뽑기 요청 수`).toBe(0);
    expect(shortMoves, `${label} (2) ${HOLD_MS - 1}ms 누름 뒤 이동 횟수`).toBe(0);
  });

  // (나)
  fireEvent.pointerDown(one(root, HOLD, `${label} 꾹 눌러서 뽑기 버튼`));
  await tick(HOLD_MS);
  let maxStick = 0;
  let stickCallsInPull = 0;
  for (let waited = 0; waited < SETTLE && replaceSpy.mock.calls.length === 0; waited += FRAME) {
    if (firstKey(root, BUCKET)?.getAttribute("data-stage") === "pull") {
      maxStick = Math.max(maxStick, countKey(root, STICK));
      stickCallsInPull = Math.max(stickCallsInPull, animOn(anim.calls, firstKey(root, STICK)).length);
    }
    await tick(FRAME);
  }
  const heldButton = firstKey(root, HOLD);
  if (heldButton !== null) fireEvent.pointerUp(heldButton);
  const longRequests = issueRequests(server).length;
  soft.check(`${label} (3)`, () => {
    expect(longRequests, `${label} (3) ${HOLD_MS}ms 누름 뒤 뽑기 요청 수`).toBe(1);
    routeOnce(`${label} (3)`);
  });
  soft.check(`${label} (5)`, () => {
    expect(maxStick, `${label} (5) 막대 단계 막대 수`).toBe(1);
    expect(stickCallsInPull, `${label} (5) 막대 단계 막대 요소 animate 호출 수`).toBe(1);
  });

  // (다)
  if (replaceSpy.mock.calls.length === 1) {
    const route = routeOnce(`${label} (다)`);
    const fresh = window.sessionStorage.getItem(FRESH_KEY);
    unmountPanel();
    const legacy = await legacyResultWorld(server.token(), route);
    await renderResult(legacy, server.token(), route);
    await flushMount();
    const paperAtMount = firstKey(document, ART)?.getAttribute("data-paper") ?? null;
    await tick(FRAME + UNFOLD + FRAME);
    const end = {
      paper: firstKey(document, ART)?.getAttribute("data-paper") ?? null,
      folds: [countKey(document, FOLD2), countKey(document, FOLD3)],
      shown: [GRADE, READING, SAVE, SHARE].map((key) => visible(firstKey(document, key))),
    };
    soft.check(`${label} (4)`, () => {
      expect(paperAtMount, `${label} (4) 렌더 직후 data-paper`).toBe("folded");
      expect(end, `${label} (4) 끝 판`).toEqual({ paper: "open", folds: [0, 0], shown: [true, true, true, true] });
    });
    const slip = await readSlipResult(world, server.token(), route, anim.calls, fresh);
    soft.check(`${label} (6)`, () => {
      expect(slip, `${label} (6) 새 쪽지 결과`).toEqual(SLIP_AT_ONCE);
    });
  } else {
    soft.check(`${label} (4)`, () => {
      expect(replaceSpy.mock.calls.length, `${label} (4) 결과 화면으로 이어 그릴 이동 횟수`).toBe(1);
    });
  }
  soft.done();
}

describe("TC-svg-css-8-280ms-006 센서 없음·거부에서 꾹 눌러 뽑기", () => {
  it("TC-svg-css-8-280ms-006 센서가 없거나 권한을 거부한 문맥에서 꾹 눌러서 뽑기를 정해진 시간 누르면 요청이 1건 나가고 판이 펼쳐진 결과 화면에 닿으며 그 전에 떼면 요청이 0건이다", async () => {
    // 머리: 테스트 안 독립 상수
    expect(HOLD_MS, "머리: HOLD_MS").toBe(1500);
    const head = stubAnimate();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: stubAnimate 뒤 animate 는 함수").toBe("function");
    head.restore();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: restore 뒤 animate 는 undefined").toBe("undefined");

    await runSteps(
      [
        ["센서 없음", () => runContext("unavailable", "센서 없음")],
        ["iOS 권한 거부", () => runContext("denied-ios", "iOS 권한 거부")],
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
