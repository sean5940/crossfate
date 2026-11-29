// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 흔드는 세기만큼 통이 기우는지 보는 인수 시험이다. TC-svg-css-8-280ms-001 을 다룬다(oracle: widget).
 * 움직임을 켠 문맥(「센서 문맥」 available-android)에서 약한 표본 `WEAK` 와 강한 표본 `STRONG` 을 차례로 보내고
 * 표본마다 산통 Key 요소의 인라인 `transform` 각도(`rotationDeg`)를 읽는다. 사이에 정지 표본 `REST` 를 416ms 보내 통이 서는지도 본다.
 * 세기 식의 경계와 각도 값은 실기기에서 바뀔 수 있어 크다·작다와 범위만 본다(UXDR-0052 N절).
 * 표본은 시험 도움 `motionSample` 로 만든다. jsdom 에 `DeviceMotionEvent` 생성자가 없어서 그 도우미가 내는 `devicemotion` 이벤트를 그대로 보낸다.
 */

import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { motionSample, rotationDeg } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { PROD_ORIGIN, flushMount, one, press, renderPanel, resetWidgetWorld, softChecks } from "../epic-20261119/support/kit";

import { BUCKET, FRAME, SHAKE_START, TILT_MAX, TILT_MIN, openDrawWorld, tick } from "./support/kit";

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

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetResizeObserverStub();
});

/** 표본(테스트 안 독립 상수). 약은 중력 뺀 가속도 크기 3~3.5, 강은 17~20 이다. */
const WEAK = [{ x: 3 }, { x: -3 }, { x: 3.5 }, { x: -3.5 }, { x: 3 }];
const STRONG = [{ x: 17 }, { x: -18 }, { x: 20 }, { x: -19 }, { x: 18 }];
/** 정지 표본(가속도 크기 0.5)을 16ms 간격으로 26번(416ms) 보낸다. 정지 판정 300ms 를 넘는다. */
const REST = { x: 0.5 };
const REST_COUNT = 26;

/** 흔드는 동안 `data-*` 에 글자로 나오면 안 되는 표본 숫자다. */
const SAMPLE_NUMBERS = [...WEAK, ...STRONG].map((sample) => Math.abs(sample.x));

interface Reading {
  stage: string | null;
  deg: number;
}

/** 표본 하나를 `window` 에 보내고 16ms 앞당긴 뒤 통의 단계와 각도 절댓값을 읽는다. */
async function sendAndRead(root: HTMLElement, sample: { x: number }): Promise<Reading> {
  act(() => {
    window.dispatchEvent(motionSample(sample));
  });
  await tick(FRAME);
  const bucket = one(root, BUCKET, "산통") as HTMLElement;
  return { stage: bucket.getAttribute("data-stage"), deg: Math.abs(rotationDeg(bucket)) };
}

/** 통과 그 자손의 모든 `data-*` 값에 나온 숫자 조각이다. */
function dataNumbers(root: HTMLElement): number[] {
  const bucket = root.querySelector(`[data-ux-key="${BUCKET}"]`);
  if (bucket === null) return [];
  const numbers: number[] = [];
  for (const el of [bucket, ...bucket.querySelectorAll("*")]) {
    for (const attr of Array.from(el.attributes)) {
      if (!attr.name.startsWith("data-")) continue;
      for (const token of attr.value.match(/-?\d+(?:\.\d+)?/g) ?? []) numbers.push(Math.abs(Number(token)));
    }
  }
  return numbers;
}

describe("TC-svg-css-8-280ms-001 흔드는 세기만큼 기우는 통", () => {
  it("TC-svg-css-8-280ms-001 움직임을 켠 문맥에서 약하게 흔든 뒤 세게 흔들면 세게 흔든 동안 산통 Key 요소의 최대 기울기가 약하게 흔든 동안보다 크고 3°~14° 안이다", async () => {
    // 머리: 각도 읽기 도우미의 성질
    const probe = document.createElement("div");
    probe.style.transform = "rotate(-7.5deg)";
    expect(rotationDeg(probe), "머리: rotate(-7.5deg) 를 -7.5 로 읽는다").toBe(-7.5);
    expect(rotationDeg(document.createElement("div")), "머리: transform 이 없으면 0").toBe(0);
    expect(TILT_MIN, "머리: TILT_MIN").toBe(3);
    expect(TILT_MAX, "머리: TILT_MAX").toBe(14);

    openDrawWorld("available-android");
    const panel = await renderPanel({ remaining: 3 });
    await flushMount();
    const root = panel.container;
    // (가)
    await press(one(root, SHAKE_START, "흔들기 시작 버튼"));

    const seen: number[] = [];
    const counted = (readings: Reading[]): number[] => {
      const out: number[] = [];
      for (const reading of readings) {
        if (reading.stage !== "idle") break;
        out.push(reading.deg);
      }
      return out;
    };

    // (나)
    const weakReadings: Reading[] = [];
    for (const sample of WEAK) weakReadings.push(await sendAndRead(root, sample));
    seen.push(...dataNumbers(root));
    // (다)
    let restDeg = Number.NaN;
    for (let i = 0; i < REST_COUNT; i += 1) restDeg = (await sendAndRead(root, REST)).deg;
    // (라)
    const strongReadings: Reading[] = [];
    for (const sample of STRONG) {
      strongReadings.push(await sendAndRead(root, sample));
      seen.push(...dataNumbers(root));
    }

    const weak = counted(weakReadings);
    const strong = counted(strongReadings);
    const soft = softChecks();
    soft.check("(1)", () => {
      one(root, BUCKET, "(1) 산통");
      expect(weak.length, "(1) (나) 셈에 든 표본 수").toBeGreaterThanOrEqual(2);
      expect(strong.length, "(1) (라) 셈에 든 표본 수").toBeGreaterThanOrEqual(2);
    });
    const maxWeak = Math.max(0, ...weak);
    const maxStrong = Math.max(0, ...strong);
    soft.check("(3)", () => {
      for (const deg of [...weak, ...strong]) {
        expect(deg, `(3) 셈에 든 각도 ${deg} 는 0 보다 크다`).toBeGreaterThan(0);
        expect(deg, `(3) 셈에 든 각도 ${deg} 는 TILT_MAX 이하`).toBeLessThanOrEqual(TILT_MAX);
      }
      expect(maxWeak, "(3) maxWeak ≥ TILT_MIN").toBeGreaterThanOrEqual(TILT_MIN);
    });
    soft.check("(2)", () => {
      expect(maxStrong, `(2) maxStrong(${maxStrong}) > maxWeak(${maxWeak})`).toBeGreaterThan(maxWeak);
    });
    soft.check("(4)", () => {
      expect(restDeg, "(4) 정지 표본 뒤 각도").toBe(0);
    });
    soft.check("(5)", () => {
      const angles = [...weak, ...strong].filter((deg) => deg > 0);
      const leaked = seen.filter((n) => SAMPLE_NUMBERS.includes(n) || angles.includes(n));
      expect(leaked, "(5) 통과 자손 data-* 에 나온 표본·각도 숫자").toEqual([]);
    });
    soft.done();
  });
});
