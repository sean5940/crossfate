// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 움직임 줄이기 문맥 인수 시험이다. TC-svg-css-8-280ms-005 를 다룬다(oracle: widget).
 * `(prefers-reduced-motion: reduce)` 가 참인 문맥에서 흔드는 동안 통이 기울지 않는지 본다.
 * 확정하면 막대 하나가 선 자리에 바로 보인 뒤 `REDUCED_HOLD`(700ms)에 결과로 가는지 본다.
 * 결과 판은 처음부터 펼친 꼴이고 흐름 전체에 `animate` 호출이 없는지도 본다.
 * 움직임 줄이기 문맥은 센서 문맥을 놓은 뒤 앞 증분 도우미 `installMatchMedia({ reduceMotion: true })` 로 덧놓는다(테스트 계획 「움직임 문맥」 과 같은 뜻).
 * 화선지 판은 옛 원통 기록에만 남아(ADR-0069 2.6) 같은 결과 경로의 옛 기록으로 보고 방금 뽑은 새 쪽지도 이어서 본다.
 */

import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { motionSample, rotationDeg, stubAnimate } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import {
  PROD_ORIGIN,
  feedShake,
  flush,
  flushMount,
  installMatchMedia,
  one,
  press,
  renderPanel,
  renderResult,
  replaceSpy,
  resetWidgetWorld,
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
  READING,
  REDUCED_HOLD,
  SETTLE,
  SHAKE_START,
  SLIP_AT_ONCE,
  STICK,
  UNFOLD,
  countKey,
  firstKey,
  legacyResultWorld,
  openDrawWorld,
  readSlipResult,
  routeOnce,
  tick,
  unmountPanel,
  visible,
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

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** TC-001 의 강한 표본이다(테스트 안 독립 상수). */
const STRONG3 = [{ x: 17 }, { x: -18 }, { x: 20 }, { x: -19 }, { x: 18 }];
/** 막대가 선 자리(테스트 안 독립 상수, DESIGN.md motion PULL_RISE_PX 52). */
const STAND = "translateY(-52px)";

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

/** 막대 요소나 그 자손 가운데 인라인 `transform` 에 선 자리가 있는 요소다. */
function standingPart(stick: HTMLElement | null): HTMLElement | null {
  if (stick === null) return null;
  for (const el of [stick, ...stick.querySelectorAll<HTMLElement>("*")]) {
    if ((el.style?.transform ?? "").replace(/\s+/g, "").includes(STAND)) return el;
  }
  return null;
}

describe("TC-svg-css-8-280ms-005 움직임 줄이기", () => {
  it("TC-svg-css-8-280ms-005 움직임 줄이기 문맥에서 뽑기를 확정하면 움직임 애니메이션이 하나도 없고 막대 하나가 선 자리에 바로 보인 뒤 700ms 에 결과로 가며 결과 판은 처음부터 펼친 꼴이다", async () => {
    // 머리: animate 대역·각도 읽기 도우미의 성질
    const head = stubAnimate();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: stubAnimate 뒤 animate 는 함수").toBe("function");
    head.restore();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: restore 뒤 animate 는 undefined").toBe("undefined");
    const probe = document.createElement("div");
    probe.style.transform = "rotate(-7.5deg)";
    expect(rotationDeg(probe), "머리: rotate(-7.5deg) 를 -7.5 로 읽는다").toBe(-7.5);
    expect(rotationDeg(document.createElement("div")), "머리: transform 이 없으면 0").toBe(0);
    expect(REDUCED_HOLD, "머리: REDUCED_HOLD").toBe(700);

    const { world, server } = openDrawWorld("available-android");
    installMatchMedia({ reduceMotion: true });
    expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches, "머리: 움직임 줄이기 문맥").toBe(true);
    anim = stubAnimate();

    const panel = await renderPanel({ remaining: 3 });
    await flushMount();
    const root = panel.container;

    // (가)
    await press(one(root, SHAKE_START, "흔들기 시작 버튼"));
    const tilt: Array<{ deg: number; transition: string; motion: string | null }> = [];
    for (const sample of STRONG3) {
      act(() => {
        window.dispatchEvent(motionSample(sample));
      });
      await tick(FRAME);
      const bucket = one(root, BUCKET, "(가) 산통") as HTMLElement;
      tilt.push({ deg: Math.abs(rotationDeg(bucket)), transition: bucket.style.transition, motion: bucket.getAttribute("data-motion") });
    }

    // (나)
    feedShake(2 * SHAKE_TARGET_BASE);
    await flush(2);
    const sticksBeforePull: number[] = [];
    let pullAt: number | null = null;
    let stickAtPull = -1;
    let standing: HTMLElement | null = null;
    for (let waited = 0; waited <= SETTLE; waited += FRAME) {
      if (firstKey(root, BUCKET)?.getAttribute("data-stage") === "pull") {
        pullAt = Date.now();
        stickAtPull = countKey(root, STICK);
        standing = standingPart(firstKey(root, STICK));
        break;
      }
      sticksBeforePull.push(countKey(root, STICK));
      await tick(FRAME);
    }

    // (다)
    let movesEarly = -1;
    let movesAt = -1;
    if (pullAt !== null) {
      await tick(REDUCED_HOLD - FRAME);
      movesEarly = replaceSpy.mock.calls.length;
      await tick(2 * FRAME);
      movesAt = replaceSpy.mock.calls.length;
    }

    const soft = softChecks();
    soft.check("(2)", () => {
      for (const [i, reading] of tilt.entries()) {
        expect(reading.deg, `(2) 표본 ${i + 1} 뒤 각도`).toBe(0);
        expect(reading.transition.includes("transform"), `(2) 표본 ${i + 1} 뒤 인라인 transition 에 transform(${reading.transition})`).toBe(false);
        expect(reading.motion, `(2) 표본 ${i + 1} 뒤 data-motion`).toBe("reduced");
      }
    });
    soft.check("(3)", () => {
      expect(pullAt, "(3) pull 단계에 닿은 시각").not.toBeNull();
      expect(sticksBeforePull.filter((n) => n !== 0), "(3) pull 앞 막대 수가 0 이 아닌 프레임").toEqual([]);
      expect(stickAtPull, "(3) pull 첫 렌더 막대 수").toBe(1);
      expect(standing, `(3) 막대(또는 그 안 그림)의 인라인 transform 에 ${STAND}`).not.toBeNull();
      expect(standing?.style.transition ?? "", "(3) 선 자리 요소의 인라인 transition").toBe("");
    });
    soft.check("(4)", () => {
      expect(movesEarly, `(4) pull 뒤 ${REDUCED_HOLD - FRAME}ms 이동 횟수`).toBe(0);
      expect(movesAt, `(4) pull 뒤 ${REDUCED_HOLD + FRAME}ms 이동 횟수`).toBe(1);
    });

    // (라)
    if (movesAt === 1) {
      const route = routeOnce("(라)");
      const fresh = window.sessionStorage.getItem(FRESH_KEY);
      unmountPanel();
      const legacy = await legacyResultWorld(server.token(), route);
      await renderResult(legacy, server.token(), route);
      await flushMount();
      const read = () => ({
        paper: firstKey(document, ART)?.getAttribute("data-paper") ?? null,
        folds: [countKey(document, FOLD2), countKey(document, FOLD3)],
        grade: visible(firstKey(document, GRADE)),
        reading: visible(firstKey(document, READING)),
      });
      const atMount = read();
      await tick(UNFOLD + SETTLE);
      const later = read();
      const slip = await readSlipResult(world, server.token(), route, anim.calls, fresh);
      soft.check("(6)", () => {
        expect(slip, "(6) 새 쪽지 결과").toEqual(SLIP_AT_ONCE);
      });
      soft.check("(5)", () => {
        expect(atMount, "(5) 렌더 직후 판").toEqual({ paper: "open", folds: [0, 0], grade: true, reading: true });
        expect(later, "(5) 뒤 읽기 판").toEqual({ paper: "open", folds: [0, 0], grade: true, reading: true });
      });
    } else {
      soft.check("(5)", () => {
        expect(movesAt, "(5) 결과 화면으로 이어 그릴 이동이 없다").toBe(1);
      });
    }
    soft.check("(1)", () => {
      expect(anim?.calls.length ?? -1, "(1) 흐름 전체 animate 호출 수").toBe(0);
    });
    soft.done();
  });
});
