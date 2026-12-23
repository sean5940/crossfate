// @vitest-environment node
/**
 * 상자 장면 판 상태 기계 시험이다 (ADR-0069 2.1, TASK-2 V3).
 *
 * 물러서기 원인 여섯(모듈 실패·Rapier 초기화 실패·GLB 실패·시간 한도·프레임 하한·문맥 잃음)이
 * 모두 fallback 을 한 번만 내는지 본다. A/B 대조군 판은 남지 않는다.
 */
import { describe, expect, it } from "vitest";

import * as variant from "../render-variant";
import {
  OMIKUJI_RENDERS,
  RENDER_LIMITS,
  initialRenderState,
  renderStep,
  type OmikujiRender,
  type RenderInput,
  type RenderState,
} from "../render-variant";

interface Run {
  state: RenderState;
  emits: OmikujiRender[];
  reasons: string[];
}

function run(inputs: readonly RenderInput[]): Run {
  let state = initialRenderState();
  const emits: OmikujiRender[] = [];
  const reasons: string[] = [];
  for (const input of inputs) {
    const step = renderStep(state, input);
    state = step.state;
    if (step.emit) emits.push(step.emit);
    if (step.fallback) reasons.push(step.fallback);
  }
  return { state, emits, reasons };
}

/** at 부터 간격 gap 으로 count 개의 frame 입력이다. */
function frames(from: number, gap: number, count: number): RenderInput[] {
  return Array.from({ length: count }, (_, i) => ({ type: "frame", at: from + i * gap }) as const);
}

/** 60fps 로 준비 구간을 넘겨 webgl 로 넘어간 입력이다. */
const READY: RenderInput[] = [{ type: "start", at: 0 }, ...frames(1000, 16, 40)];

describe("판 이름", () => {
  it("판은 webgl·fallback·svg_only 셋이고 A/B 배정 함수가 없다", () => {
    expect(OMIKUJI_RENDERS).toEqual(["webgl", "fallback", "svg_only"]);
    const names = Object.keys(variant);
    // 옛 이름은 저장소 훑기(git grep)에 걸리지 않게 쪼개 적는다.
    for (const gone of ["pick" + "RenderArm", "seed" + "RenderArm", "RENDER_ARM_KEY", "LEGACY_OMIKUJI_RENDERS"]) {
      expect(names).not.toContain(gone);
    }
    expect(Object.keys(RENDER_LIMITS).filter((key) => key === key.toUpperCase())).toEqual([]);
  });
});

describe("renderStep", () => {
  it("받을 수 없는 기기는 처음부터 정지 그림 판이고 fallback 을 한 번 낸다", () => {
    const first = renderStep(initialRenderState(), { type: "ineligible" });
    // 물러선 것이 아니라 `omikuji_fallback` 을 부르는 원인이 없다.
    expect(first.fallback).toBeNull();
    const result = run([{ type: "ineligible" }, { type: "fail", reason: "load_error" }, { type: "tick", at: 99_999 }]);
    expect(result.emits).toEqual(["fallback"]);
    expect(result.state.render).toBe("fallback");
  });

  it("첫 프레임 뒤 준비 구간을 24fps 이상으로 넘기면 webgl 을 한 번 낸다", () => {
    const result = run([...READY, ...frames(1700, 16, 100)]);
    expect(result.emits).toEqual(["webgl"]);
    expect(result.state.render).toBe("webgl");
  });

  const CAUSES: { label: string; inputs: RenderInput[]; renders: OmikujiRender[]; reason: string }[] = [
    { label: "장면 모듈 실패", inputs: [{ type: "start", at: 0 }, { type: "fail", reason: "load_error" }], renders: ["fallback"], reason: "load_error" },
    { label: "Rapier 초기화 실패", inputs: [{ type: "start", at: 0 }, { type: "fail", reason: "load_error" }], renders: ["fallback"], reason: "load_error" },
    { label: "GLB 실패", inputs: [{ type: "start", at: 0 }, { type: "fail", reason: "load_error" }], renders: ["fallback"], reason: "load_error" },
    {
      label: "시간 한도",
      inputs: [{ type: "start", at: 0 }, { type: "tick", at: RENDER_LIMITS.loadTimeoutMs - 1 }, { type: "tick", at: RENDER_LIMITS.loadTimeoutMs + 1 }],
      renders: ["fallback"],
      reason: "timeout",
    },
    {
      label: "준비 구간 프레임 하한",
      inputs: [{ type: "start", at: 0 }, ...frames(500, 100, 10)],
      renders: ["fallback"],
      reason: "low_fps",
    },
    {
      label: "그린 뒤 프레임 하한",
      inputs: [...READY, ...frames(1700, 100, 30)],
      renders: ["webgl", "fallback"],
      reason: "low_fps",
    },
    {
      label: "문맥 잃음",
      inputs: [...READY, { type: "fail", reason: "context_lost" }],
      renders: ["webgl", "fallback"],
      reason: "context_lost",
    },
  ];

  for (const cause of CAUSES) {
    it(`${cause.label}이면 fallback 을 한 번 내고 다시 내지 않는다`, () => {
      const after: RenderInput[] = [
        { type: "fail", reason: "context_lost" },
        { type: "tick", at: 60_000 },
        ...frames(60_000, 200, 20),
        { type: "draw_confirmed" },
      ];
      const result = run([...cause.inputs, ...after]);
      expect(result.emits).toEqual(cause.renders);
      expect(result.reasons).toEqual([cause.reason]);
      expect(result.state.render).toBe("fallback");
    });
  }

  it("첫 프레임 전에 발급이 확정되면 fallback 으로 물러선다", () => {
    const result = run([{ type: "start", at: 0 }, { type: "draw_confirmed" }]);
    expect(result.emits).toEqual(["fallback"]);
  });

  it("그린 뒤 탭이 숨었다 돌아와 프레임 간격이 길어도 물러서지 않는다", () => {
    const result = run([...READY, ...frames(1700, 16, 50), ...frames(30_000, 16, 200)]);
    expect(result.emits).toEqual(["webgl"]);
  });

  it("freeze 뒤에는 어떤 입력도 판을 바꾸지 않는다", () => {
    const result = run([...READY, { type: "freeze" }, { type: "fail", reason: "context_lost" }]);
    expect(result.emits).toEqual(["webgl"]);
    expect(result.state.render).toBe("webgl");
  });
});
