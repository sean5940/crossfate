// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * ADR-0056 6절이 정한 새 공개 이름이 모두 있는지 확인한다(선례 `adr-0055-exports.test.ts`).
 * 「실제」 는 몸체가 있는 심볼이고 「스텁」 은 꼴만 있는 심볼이며 「타입」 은 값이 없는 타입 이름이다.
 * 스텁 함수의 반환값은 여기서 단언하지 않는다. 동작은 뒤 task 의 시험과 인수 시험이 본다.
 * 시험 도움 셋(`stubAnimate`·`motionSample`·`rotationDeg`)은 인수 시험이 머리 단언으로 쓰므로 성질까지 본다.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

// jsdom 에서는 `new URL(..., import.meta.url)` 이 file 주소가 아니라서 `sqliteD1` 모듈이 불러오는 순간 던진다.
// 시험 도움 모듈(`@/test-support/omikuji`)이 그 모듈을 import 하므로 인수 시험과 같이 대체한다. 이 시험은 D1 을 쓰지 않는다.
vi.mock("@/lib/__tests__/sqliteD1", () => ({
  sqliteD1: () => {
    throw new Error("이 시험은 sqliteD1 을 쓰지 않는다");
  },
}));

import {
  MOTION_BUDGET_MS,
  STICK_PULL_KEYFRAMES,
  STICK_PULL_TIMING,
  plannedRevealMs,
  stickPullPhases,
  type StickPullPhase,
} from "../../components/omikuji/draw-stage";
import type { MotionSample } from "../../components/omikuji/gauge";
import {
  OmikujiPageViewTracker,
  omikujiPageLocation,
} from "../../components/omikuji/OmikujiPageViewTracker";
import {
  OmikujiPaperFigure,
  OmikujiRevealGroup,
  OmikujiRevealProvider,
} from "../../components/omikuji/OmikujiReveal";
import {
  CLIP_KEYFRAMES,
  FOLD_KEYFRAMES,
  FOLD_TIMING,
  FRESH_UNFOLD_KEY,
  PAPER_UNFOLD,
  REVEAL_KEYFRAMES,
  initialPaperState,
  paperTimeline,
  rememberFreshUnfold,
  takeFreshUnfold,
  type PaperState,
} from "../../components/omikuji/paper-unfold";
import {
  TILT_MOTION,
  confirmShakeAngleDeg,
  createTiltHistory,
  liveTiltDeg,
  restDue,
  shakeMagnitude,
  shakeStrength,
} from "../../components/omikuji/shake-tilt";
import {
  EPIC_20261119_I2_KEYS,
  SVG_CSS_8_280MS_KEYS,
  UX_KEY_FOLD_SECOND,
  UX_KEY_FOLD_THIRD,
} from "../../components/omikuji/ux-key";
import { motionSample, rotationDeg, stubAnimate } from "@/test-support/omikuji";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

type Status = "실제" | "스텁" | "타입";

/** ADR-0056 6절 새 심볼과 TASK-0a 상태다(`context/TASK-0a.md` 4절 표). */
const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "apps/web/components/omikuji/shake-tilt.ts",
    [
      ["TILT_MOTION", "실제"],
      ["shakeMagnitude", "스텁"],
      ["shakeStrength", "스텁"],
      ["liveTiltDeg", "스텁"],
      ["restDue", "스텁"],
      ["TiltHistory", "타입"],
      ["createTiltHistory", "스텁"],
      ["confirmShakeAngleDeg", "스텁"],
    ],
  ],
  [
    "apps/web/components/omikuji/draw-stage.ts",
    [
      ["MOTION_BUDGET_MS", "실제"],
      ["STICK_PULL_KEYFRAMES", "스텁"],
      ["STICK_PULL_TIMING", "스텁"],
      ["StickPullPhase", "타입"],
      ["stickPullPhases", "스텁"],
      ["plannedRevealMs", "스텁"],
    ],
  ],
  [
    "apps/web/components/omikuji/paper-unfold.ts",
    [
      ["PaperState", "타입"],
      ["PAPER_UNFOLD", "실제"],
      ["FOLD_KEYFRAMES", "실제"],
      ["FOLD_TIMING", "실제"],
      ["CLIP_KEYFRAMES", "실제"],
      ["REVEAL_KEYFRAMES", "실제"],
      ["FRESH_UNFOLD_KEY", "실제"],
      ["rememberFreshUnfold", "스텁"],
      ["takeFreshUnfold", "스텁"],
      ["initialPaperState", "스텁"],
      ["paperTimeline", "스텁"],
    ],
  ],
  [
    "apps/web/components/omikuji/ux-key.ts",
    [
      ["UX_KEY_FOLD_SECOND", "실제"],
      ["UX_KEY_FOLD_THIRD", "실제"],
      ["SVG_CSS_8_280MS_KEYS", "실제"],
    ],
  ],
  [
    "apps/web/components/omikuji/OmikujiReveal.tsx",
    [
      ["OmikujiRevealProviderProps", "타입"],
      ["OmikujiRevealProvider", "스텁"],
      ["OmikujiPaperFigure", "스텁"],
      ["OmikujiRevealGroup", "스텁"],
    ],
  ],
  [
    "apps/web/components/omikuji/OmikujiPageViewTracker.tsx",
    [
      ["omikujiPageLocation", "스텁"],
      ["OmikujiPageViewTracker", "스텁"],
    ],
  ],
  [
    "apps/web/test-support/omikuji.ts",
    [
      ["stubAnimate", "실제"],
      ["motionSample", "실제"],
      ["rotationDeg", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|class|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0056 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(join(REPO_ROOT, file), "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("한 파일 안에서 표의 이름이 서로 겹치지 않는다", () => {
    const repeated = EXPORT_TABLE.flatMap(([file, names]) =>
      names.filter(([name], index) => names.findIndex(([other]) => other === name) !== index).map(([name]) => `${file}:${name}`),
    );
    expect(repeated).toEqual([]);
  });

  it("새 컴포넌트 두 파일은 클라이언트 컴포넌트다", () => {
    for (const file of ["apps/web/components/omikuji/OmikujiReveal.tsx", "apps/web/components/omikuji/OmikujiPageViewTracker.tsx"]) {
      const source = readFileSync(join(REPO_ROOT, file), "utf8");
      expect(source.trimStart().startsWith('"use client"'), file).toBe(true);
    }
  });

  it("함수 이름들이 함수다", () => {
    for (const fn of [
      shakeMagnitude,
      shakeStrength,
      liveTiltDeg,
      restDue,
      createTiltHistory,
      confirmShakeAngleDeg,
      stickPullPhases,
      plannedRevealMs,
      rememberFreshUnfold,
      takeFreshUnfold,
      initialPaperState,
      paperTimeline,
      OmikujiRevealProvider,
      OmikujiPaperFigure,
      OmikujiRevealGroup,
      omikujiPageLocation,
      OmikujiPageViewTracker,
      stubAnimate,
      motionSample,
      rotationDeg,
    ]) {
      expect(typeof fn).toBe("function");
    }
  });

  it("스텁 시그니처가 6절과 같다", () => {
    expectTypeOf(shakeMagnitude).parameters.toEqualTypeOf<[MotionSample]>();
    expectTypeOf(liveTiltDeg).parameters.toEqualTypeOf<[MotionSample, number]>();
    expectTypeOf(restDue).parameters.toEqualTypeOf<[number | null, number]>();
    expectTypeOf(confirmShakeAngleDeg).parameters.toEqualTypeOf<["shake" | "alt", number | null]>();
    expectTypeOf(stickPullPhases).returns.toEqualTypeOf<readonly StickPullPhase[]>();
    expectTypeOf<StickPullPhase>().toEqualTypeOf<"rise" | "pause">();
    expectTypeOf<PaperState>().toEqualTypeOf<"folded" | "unfolding" | "open">();
    expectTypeOf(initialPaperState).returns.toEqualTypeOf<PaperState>();
    expectTypeOf(takeFreshUnfold).returns.toEqualTypeOf<boolean>();
    expectTypeOf(OmikujiPageViewTracker).returns.toEqualTypeOf<null>();
  });
});

describe("ADR-0056 실제 상수의 값", () => {
  it("기울임 상수가 6절 값과 같다", () => {
    expect(TILT_MOTION).toEqual({
      STRENGTH_FLOOR: 2,
      STRENGTH_CEIL: 18,
      GRAVITY: 9.81,
      TILT_MIN_DEG: 3,
      TILT_RANGE_DEG: 11,
      FOLLOW_MS: 120,
      REST_AFTER_MS: 300,
      REST_MS: 200,
      CARRY_WINDOW_MS: 500,
      CARRY_MIN_DEG: 6,
      CARRY_MAX_DEG: 14,
      HOLD_SHAKE_DEG: 8,
      PIVOT: "50% 92%",
    });
  });

  it("연출 예산은 2380ms 다", () => {
    expect(MOTION_BUDGET_MS).toBe(2380);
  });

  it("판 펼침 상수가 6절 값과 같다", () => {
    expect(PAPER_UNFOLD).toEqual({ FOLD_MS: 240, FOLDS: 2, TOTAL_MS: 480 });
    expect(FOLD_KEYFRAMES).toEqual([{ transform: "rotateX(-90deg)" }, { transform: "rotateX(0deg)" }]);
    expect(FOLD_TIMING).toEqual({ duration: 240, easing: "ease-out", fill: "forwards" });
    expect(CLIP_KEYFRAMES).toHaveLength(3);
    expect(REVEAL_KEYFRAMES).toEqual([{ opacity: 0 }, { opacity: 1 }]);
    expect(FRESH_UNFOLD_KEY).toBe("omikuji:unfold");
  });

  it("접힌 겹 Key 둘이 레지스트리 값이고 앞 에픽 목록과 겹치지 않는다", () => {
    expect(UX_KEY_FOLD_SECOND).toBe("ux.svg_css_8_280ms.02.fold_second");
    expect(UX_KEY_FOLD_THIRD).toBe("ux.svg_css_8_280ms.02.fold_third");
    expect(SVG_CSS_8_280MS_KEYS).toEqual(["ux.svg_css_8_280ms.02.fold_second", "ux.svg_css_8_280ms.02.fold_third"]);
    expect(SVG_CSS_8_280MS_KEYS.filter((key) => EPIC_20261119_I2_KEYS.includes(key))).toEqual([]);
  });

  it("스텁 막대 키프레임·타이밍도 키프레임 꼴의 값이다", () => {
    expect(Array.isArray(STICK_PULL_KEYFRAMES)).toBe(true);
    expect(typeof STICK_PULL_TIMING).toBe("object");
  });
});

describe("시험 도움 stubAnimate", () => {
  const restores: (() => void)[] = [];
  afterEach(() => {
    while (restores.length > 0) restores.pop()?.();
  });

  it("놓으면 Element.prototype.animate 가 함수이고 restore 뒤 원래 값으로 돌아간다", () => {
    const before = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
    const stub = stubAnimate();
    restores.push(() => stub.restore());
    expect(typeof Element.prototype.animate).toBe("function");
    stub.restore();
    restores.pop();
    expect(Object.getOwnPropertyDescriptor(Element.prototype, "animate")).toEqual(before);
  });

  it("부를 때마다 요소·키프레임·옵션을 기록하고 finished 가 이미 풀린 Animation 을 낸다", async () => {
    const stub = stubAnimate();
    restores.push(() => stub.restore());
    const el = document.createElement("div");
    const keyframes: Keyframe[] = [{ transform: "translateY(0px)" }, { transform: "translateY(-52px)" }];
    const animation = el.animate(keyframes, { duration: 660, fill: "forwards" });
    el.animate(keyframes, 240);
    expect(stub.calls).toHaveLength(2);
    expect(stub.calls[0]?.el).toBe(el);
    expect(stub.calls[0]?.keyframes).toEqual(keyframes);
    expect(stub.calls[0]?.options).toEqual({ duration: 660, fill: "forwards" });
    expect(stub.calls[1]?.options).toBe(240);
    await expect(animation.finished).resolves.toBe(animation);
  });
});

describe("시험 도움 rotationDeg", () => {
  it("style.transform 의 rotate(Ndeg) 에서 N 을 낸다", () => {
    const el = document.createElement("div");
    el.style.transform = "rotate(-7.5deg)";
    expect(rotationDeg(el)).toBe(-7.5);
    el.style.transform = "rotate(12deg)";
    expect(rotationDeg(el)).toBe(12);
  });

  it("회전이 없으면 0 이다", () => {
    const el = document.createElement("div");
    expect(rotationDeg(el)).toBe(0);
    el.style.transform = "translateY(-52px)";
    expect(rotationDeg(el)).toBe(0);
  });
});

describe("시험 도움 motionSample", () => {
  it("window 에 보낼 수 있는 devicemotion 이벤트이고 가속도 칸에 값을 싣는다", () => {
    const sample = motionSample({ x: 5, y: 1, z: 2 });
    expect(sample).toBeInstanceOf(Event);
    expect(sample.type).toBe("devicemotion");
    expect(sample.acceleration).toEqual({ x: 5, y: 1, z: 2 });
    expect(sample.accelerationIncludingGravity).toBeNull();
    const seen: Event[] = [];
    const listener = (event: Event) => seen.push(event);
    window.addEventListener("devicemotion", listener);
    window.dispatchEvent(sample);
    window.removeEventListener("devicemotion", listener);
    expect(seen).toEqual([sample]);
  });

  it("y·z 를 빼면 0 이다", () => {
    expect(motionSample({ x: -3 }).acceleration).toEqual({ x: -3, y: 0, z: 0 });
  });

  it("gravity 면 중력 포함 칸에만 값을 싣는다", () => {
    const sample = motionSample({ x: 1, y: 2, z: 9.81, gravity: true });
    expect(sample.acceleration).toBeNull();
    expect(sample.accelerationIncludingGravity).toEqual({ x: 1, y: 2, z: 9.81 });
  });
});
