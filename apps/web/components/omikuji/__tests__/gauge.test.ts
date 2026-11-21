// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import {
  HOLD_DURATION_MS,
  INITIAL_SHAKE,
  SHAKE_NOISE_FLOOR,
  SHAKE_TARGET,
  holdGauge,
  motionSupport,
  requestMotionPermission,
  shakeStep,
  type MotionSample,
  type ShakeState,
} from "../gauge";

const at = (x: number | null, y: number | null = 0, z: number | null = 0): MotionSample => ({ x, y, z });

/** 앞 표본이 원점이고 아직 쌓인 값이 없는 상태다. */
const fromOrigin: ShakeState = { last: at(0), total: 0, gauge: 0 };

/** 시험용 창이다. 움직임 센서 생성자와 `(pointer: coarse)` 결과만 흉내 낸다. */
function windowWith(motion: object | undefined, coarse: boolean): Window {
  const host: Record<string, unknown> = { matchMedia: (query: string) => ({ matches: query === "(pointer: coarse)" && coarse }) };
  if (motion !== undefined) host.DeviceMotionEvent = motion;
  return host as unknown as Window;
}

describe("shakeStep", () => {
  it("앞 표본과의 차이가 바닥값과 같으면 쌓이지 않고 바닥값보다 1 크면 1 만 쌓인다", () => {
    expect([shakeStep(fromOrigin, at(SHAKE_NOISE_FLOOR)).total, shakeStep(fromOrigin, at(SHAKE_NOISE_FLOOR + 1)).total]).toEqual([0, 1]);
  });

  it("쌓인 값이 목표에 조금 못 미치면 게이지 99 이고 목표에 닿거나 넘으면 100 이다", () => {
    const gaugeAfter = (excess: number) => shakeStep(fromOrigin, at(SHAKE_NOISE_FLOOR + excess)).gauge;

    expect([gaugeAfter(SHAKE_TARGET * 0.995), gaugeAfter(SHAKE_TARGET), gaugeAfter(SHAKE_TARGET * 2)]).toEqual([99, 100, 100]);
  });

  it("세 값이 모두 null 인 표본은 건너뛰고 다음 표본을 그 앞 표본과 견준다", () => {
    const first = shakeStep(INITIAL_SHAKE, at(0));
    const skipped = shakeStep(first, at(null, null, null));

    expect(skipped).toBe(first);
    expect(shakeStep(skipped, at(SHAKE_NOISE_FLOOR + 5)).total).toBe(5);
  });
});

describe("holdGauge", () => {
  it("누른 시간이 다 차기 1ms 전이면 99 이고 다 차면 100 이며 음수는 0 이다", () => {
    expect([holdGauge(HOLD_DURATION_MS - 1), holdGauge(HOLD_DURATION_MS), holdGauge(HOLD_DURATION_MS * 2), holdGauge(-1)]).toEqual([99, 100, 100, 0]);
  });
});

describe("motionSupport", () => {
  it("움직임 센서가 있고 손가락으로 누르는 화면일 때만 available 이다", () => {
    expect([
      motionSupport(windowWith(class {}, true)),
      motionSupport(windowWith(class {}, false)),
      motionSupport(windowWith(undefined, true)),
    ]).toEqual(["available", "unavailable", "unavailable"]);
  });
});

describe("requestMotionPermission", () => {
  it("권한 함수를 첫 await 앞에서 불러 누름 처리 안에서 권한을 묻는다", () => {
    const requestPermission = vi.fn(async () => "granted");

    void requestMotionPermission(windowWith({ requestPermission }, true));

    expect(requestPermission).toHaveBeenCalledTimes(1);
  });

  it("허용만 granted 이고 거부·오류는 denied 이며 권한 함수가 없으면 묻지 않고 granted 다", async () => {
    const answer = (requestPermission: (() => Promise<string>) | undefined) =>
      requestMotionPermission(windowWith(requestPermission === undefined ? class {} : { requestPermission }, true));

    expect(
      await Promise.all([
        answer(async () => "granted"),
        answer(async () => "denied"),
        answer(async () => {
          throw new Error("권한 창을 띄우지 못함");
        }),
        answer(undefined),
      ]),
    ).toEqual(["granted", "denied", "denied", "granted"]);
  });
});
