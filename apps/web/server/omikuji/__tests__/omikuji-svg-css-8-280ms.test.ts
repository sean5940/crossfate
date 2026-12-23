// @vitest-environment node
/**
 * 뽑기 연출 키우기 증분의 필수 게이트 시험 아홉이다 (ADR-0056 6절, CIC-0001 둘째 명령 안에서 돈다).
 * 기대값은 DESIGN.md motion 과 ADR-0056 6절 숫자를 시험 안에 따로 적은 것이다. 구현 상수를 읽어 기대값을 만들지 않는다.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  MOTION_BUDGET_MS,
  STAGE_MOTION,
  STICK_PULL_KEYFRAMES,
  STICK_PULL_TIMING,
  plannedRevealMs,
  pullDurationMs,
  shakeEndDelayMs,
  stickPullPhases,
} from "@/components/omikuji/draw-stage";
import type { MotionSample } from "@/components/omikuji/gauge";
import { FRESH_UNFOLD_KEY, initialPaperState, paperTimeline, rememberFreshUnfold, takeFreshUnfold } from "@/components/omikuji/paper-unfold";
import { confirmShakeAngleDeg, createTiltHistory, liveTiltDeg, restDue, shakeMagnitude, shakeStrength } from "@/components/omikuji/shake-tilt";
import { EPIC_20261119_I2_KEYS, SVG_CSS_8_280MS_KEYS } from "@/components/omikuji/ux-key";
import { sanitizeEventParams } from "@/lib/analytics/events";

/** 가속도(중력 뺀 값) 표본이다. */
function accel(x: number, y = 0, z = 0): MotionSample {
  return { x, y, z };
}

/** 메모리 안 저장소 대역이다. */
function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, String(value)),
  };
}

describe("ADR-0056 게이트", () => {
  it("omikuji shake strength and live tilt", () => {
    // 세기 경계: 크기 2 → 0, 18 → 1, 10 → 0.5. 범위 밖은 자른다.
    expect(shakeStrength(accel(2))).toBe(0);
    expect(shakeStrength(accel(18))).toBe(1);
    expect(shakeStrength(accel(10))).toBe(0.5);
    expect(shakeStrength(accel(0.5))).toBe(0);
    expect(shakeStrength(accel(40))).toBe(1);
    // 크기는 세 축을 합친 길이다.
    expect(shakeMagnitude(accel(6, 8, 0))).toBe(10);
    // 중력 포함 표본은 중력만큼 뺀 절댓값이다.
    expect(shakeMagnitude({ x: 0, y: 0, z: 19.81, gravity: true })).toBeCloseTo(10, 6);
    expect(shakeMagnitude({ x: 0, y: 0, z: 9.81, gravity: true })).toBeCloseTo(0, 6);
    // 값이 하나도 없으면 0 이다.
    expect(shakeMagnitude({ x: null, y: null, z: null })).toBe(0);

    // 각도는 3°~14° 안이고 세기에 따라 커진다.
    const degs = [2, 4, 8, 12, 16, 18, 30].map((m) => liveTiltDeg(accel(m), 0));
    for (const deg of degs) {
      expect(deg).toBeGreaterThanOrEqual(3);
      expect(deg).toBeLessThanOrEqual(14);
    }
    for (let i = 1; i < degs.length; i += 1) expect(degs[i] as number).toBeGreaterThanOrEqual(degs[i - 1] as number);
    expect(degs[0]).toBe(3);
    expect(degs.at(-1)).toBe(14);
    // 부호는 x 의 부호다. x 가 0 이면 앞 각도 반대쪽이고 앞 각도도 0 이면 + 다.
    expect(liveTiltDeg(accel(-10), 5)).toBe(-8.5);
    expect(liveTiltDeg(accel(10), -5)).toBe(8.5);
    expect(liveTiltDeg(accel(0, 10), 5)).toBe(-8.5);
    expect(liveTiltDeg(accel(0, 10), -5)).toBe(8.5);
    expect(liveTiltDeg(accel(0, 10), 0)).toBe(8.5);

    // 정지: 마지막으로 흔든 때에서 300ms 가 지나야 선다.
    expect(restDue(null, 1000)).toBe(false);
    expect(restDue(1000, 1299)).toBe(false);
    expect(restDue(1000, 1300)).toBe(true);
  });

  it("omikuji carried shake angle", () => {
    const history = createTiltHistory();
    expect(history.peakWithin(0)).toBeNull();
    history.push(0, 12);
    history.push(100, -7);
    history.push(300, 4);
    // 창 0.5초 안 절댓값 최대다.
    expect(history.peakWithin(400)).toBe(12);
    expect(history.peakWithin(500)).toBe(12);
    // 창 밖은 버린다.
    expect(history.peakWithin(501)).toBe(7);
    expect(history.peakWithin(801)).toBeNull();

    // 흔들기는 6°~14° 로 자르고 기록이 없거나 꾹 누르기면 8° 다.
    expect(confirmShakeAngleDeg("shake", 3)).toBe(6);
    expect(confirmShakeAngleDeg("shake", 10)).toBe(10);
    expect(confirmShakeAngleDeg("shake", 20)).toBe(14);
    expect(confirmShakeAngleDeg("shake", null)).toBe(8);
    expect(confirmShakeAngleDeg("alt", 12)).toBe(8);
    expect(confirmShakeAngleDeg("alt", null)).toBe(8);
  });

  it("omikuji stage motion values", () => {
    expect(STAGE_MOTION).toEqual({
      SHAKE_ANGLE_DEG: 8,
      SHAKE_PERIOD_MS: 280,
      SHAKE_JOLT_PX: 2,
      SHAKE_MIN_CYCLES: 2,
      PULL_PEEK_PX: 18,
      PULL_PEEK_MS: 140,
      PULL_PAUSE_MS: 200,
      PULL_POP_PX: 58,
      PULL_POP_MS: 240,
      PULL_SETTLE_MS: 80,
      PULL_RISE_PX: 52,
      PULL_RISE_MS: 660,
      PULL_HOLD_MS: 160,
      REDUCED_HOLD_MS: 700,
    });
    expect(STAGE_MOTION.PULL_RISE_MS).toBe(STAGE_MOTION.PULL_PEEK_MS + STAGE_MOTION.PULL_PAUSE_MS + STAGE_MOTION.PULL_POP_MS + STAGE_MOTION.PULL_SETTLE_MS);
    expect([0, 1, 560, 561, 1000].map(shakeEndDelayMs)).toEqual([560, 559, 0, 279, 120]);
    expect(pullDurationMs("full")).toBe(820);
    expect(pullDurationMs("reduced")).toBe(700);
  });

  it("omikuji stick pull pauses then rises", () => {
    expect(stickPullPhases(STICK_PULL_KEYFRAMES)).toEqual(["rise", "pause", "rise"]);
    expect(STICK_PULL_KEYFRAMES.map((frame) => frame.offset)).toEqual([0, 0.2121, 0.5152, 0.8788, 1]);
    expect(STICK_PULL_KEYFRAMES.map((frame) => frame.transform)).toEqual([
      "translateY(0px)",
      "translateY(-18px)",
      "translateY(-18px)",
      "translateY(-58px)",
      "translateY(-52px)",
    ]);
    expect(STICK_PULL_KEYFRAMES.at(-1)?.transform).toBe("translateY(-52px)");
    expect(STICK_PULL_TIMING).toEqual({ duration: 660, fill: "forwards" });
    // 멈춤이 없는 키프레임은 오름 하나로 접힌다.
    expect(stickPullPhases([{ transform: "translateY(0px)" }, { transform: "translateY(-52px)" }])).toEqual(["rise"]);
  });

  it("omikuji reveal fits motion budget", () => {
    expect(plannedRevealMs()).toBe(1860);
    expect(plannedRevealMs()).toBeLessThanOrEqual(MOTION_BUDGET_MS);
    expect(MOTION_BUDGET_MS).toBe(2380);
    expect(paperTimeline()).toEqual([
      { atMs: 0, state: "unfolding", start: ["fold_second", "clip"] },
      { atMs: 240, state: "unfolding", start: ["fold_third", "reveal"] },
      { atMs: 480, state: "open", start: [] },
    ]);
    expect(paperTimeline().at(-1)?.atMs).toBe(480);
  });

  it("omikuji paper starts open unless fresh", () => {
    expect(initialPaperState({ fresh: true, reducedMotion: false })).toBe("folded");
    expect(initialPaperState({ fresh: true, reducedMotion: true })).toBe("open");
    expect(initialPaperState({ fresh: false, reducedMotion: false })).toBe("open");
    expect(initialPaperState({ fresh: false, reducedMotion: true })).toBe("open");

    const storage = memoryStorage();
    rememberFreshUnfold("/omikuji/result/2026-11-29/1", storage);
    expect(storage.getItem(FRESH_UNFOLD_KEY)).toBe("/omikuji/result/2026-11-29/1");
    // 다른 경로면 거짓이고 남은 값은 지운다.
    expect(takeFreshUnfold("/omikuji/result/2026-11-29/2", storage)).toBe(false);
    expect(storage.getItem(FRESH_UNFOLD_KEY)).toBeNull();
    // 같은 경로면 한 번만 참이다.
    rememberFreshUnfold("/omikuji/result/2026-11-29/1", storage);
    expect(takeFreshUnfold("/omikuji/result/2026-11-29/1", storage)).toBe(true);
    expect(takeFreshUnfold("/omikuji/result/2026-11-29/1", storage)).toBe(false);
    // 저장소가 없거나 던지면 조용히 거짓이다.
    expect(() => rememberFreshUnfold("/x", null)).not.toThrow();
    expect(takeFreshUnfold("/x", null)).toBe(false);
    const broken = memoryStorage();
    broken.setItem = () => {
      throw new Error("막힘");
    };
    broken.getItem = () => {
      throw new Error("막힘");
    };
    expect(() => rememberFreshUnfold("/x", broken)).not.toThrow();
    expect(takeFreshUnfold("/x", broken)).toBe(false);
  });

  it("omikuji fold keys match registry", () => {
    expect(SVG_CSS_8_280MS_KEYS).toEqual(["ux.svg_css_8_280ms.02.fold_second", "ux.svg_css_8_280ms.02.fold_third"]);
    expect(SVG_CSS_8_280MS_KEYS.filter((key) => (EPIC_20261119_I2_KEYS as readonly string[]).includes(key))).toEqual([]);
  });

  it("omikuji page view params sanitized", () => {
    expect(sanitizeEventParams("page_view", { page_location: "https://x/omikuji?utm_source=a#b" })).toEqual({ page_location: "https://x/omikuji" });
    expect(sanitizeEventParams("page_view", { page_location: "https://crossfate.app/ko/omikuji?x=1" })).toEqual({
      page_location: "https://crossfate.app/ko/omikuji",
    });
    // 아이디가 따라붙는 경로는 sanitizePageUrl 과 같은 규칙으로 가린다.
    expect(sanitizeEventParams("page_view", { page_location: "https://crossfate.app/result/abc123" })).toEqual({
      page_location: "https://crossfate.app/result/_",
    });
    // 다른 키는 버린다.
    const extra = { page_location: "https://x/omikuji", strength: "0.5", tilt: "7" } as unknown as { page_location: string };
    expect(sanitizeEventParams("page_view", extra)).toEqual({ page_location: "https://x/omikuji" });
    // 주소로 읽히지 않으면 보내지 않는다.
    expect(sanitizeEventParams("page_view", { page_location: "omikuji" })).toBeNull();
    expect(sanitizeEventParams("page_view", { page_location: "" })).toBeNull();
  });

  it("omikuji motion adds no dependency", () => {
    const pkg = JSON.parse(readFileSync(fileURLToPath(new URL("../../../package.json", import.meta.url)), "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const names = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})];
    expect(names.length).toBeGreaterThan(0);
    const animation = /lottie|rive|gsap|framer-motion|^motion$|^anime|animejs|react-spring|popmotion|velocity-animate|mo-js/i;
    // 새 패키지는 없다. 이미 있는 lottie-web 을 신년 화면의 기다림 그림(ADR-0077 2.14)과 대길 그림 위 한 번 도는 층에만 쓴다.
    expect(names.filter((name) => animation.test(name))).toEqual(["lottie-web"]);
    const root = fileURLToPath(new URL("../../../", import.meta.url));
    const sources = ["components/omikuji", "components/home", "content/omikuji", "server/omikuji", "app/[locale]/omikuji"].flatMap((dir) =>
      readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })
        .filter((file) => /\.tsx?$/.test(file) && !file.includes("__tests__"))
        .map((file) => join(root, dir, file)),
    );
    expect(sources.length).toBeGreaterThan(0);
    // 뽑기 소스에서 로띠를 아는 파일은 대길 움직임 하나뿐이고 정적 import 로 묶음에 넣지 않는다.
    const motion = join(root, "components/omikuji/GradeMotion.tsx");
    expect(sources.filter((file) => /lottie/i.test(readFileSync(file, "utf8")))).toEqual([motion]);
    expect(readFileSync(motion, "utf8")).not.toMatch(/^import (?!type).*lottie/m);
  });
});
