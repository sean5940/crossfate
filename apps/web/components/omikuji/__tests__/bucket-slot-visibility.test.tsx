// @vitest-environment jsdom

/**
 * 탭이 숨었다 돌아온 뒤 산통 슬롯이 숨기 전 프레임으로 빠르기를 재지 않는지 본다(ADR-0057 2.6).
 * 설계는 탭이 보이지 않는 동안의 프레임을 버리고 준비 구간을 다시 재라고 한다.
 * 숨은 탭은 rAF 가 멈춰 프레임 사이가 크게 벌어지므로 숨기 전 기록이 남으면 빠른 장면도 느리다고 판정된다.
 * 프레임은 시험이 손으로 보낸다. 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { BucketSceneModule } from "../bucket-3d/load";
import type { BucketScene } from "../bucket-3d/scene";
import type { DrawStage } from "../draw-stage";
import { OmikujiBucketSlot } from "../OmikujiBucketSlot";
import { RENDER_ARM_KEY } from "../render-variant";

const SLOT = "ux.three_js_bucket.01.bucket_slot";
const FRAME_MS = 1000 / 60;

let visibility: DocumentVisibilityState = "visible";

beforeEach(() => {
  visibility = "visible";
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
  window.sessionStorage.clear();
  window.sessionStorage.setItem(RENDER_ARM_KEY, "webgl");
});

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
});

/** 프레임을 손으로 보내는 장면 대역이다. */
function manualScene(): { sceneModule: BucketSceneModule; emit: (t: number) => void } {
  const frames = new Set<(t: number) => void>();
  const scene: BucketScene = {
    renderFrame: () => {},
    setLiveTilt: () => {},
    playShake: () => {},
    settleAndPull: () => {},
    standStill: () => {},
    onFrame: (cb) => {
      frames.add(cb);
      return () => frames.delete(cb);
    },
    onContextLost: () => () => {},
    dispose: () => frames.clear(),
  };
  const sceneModule = { createBucketScene: () => scene } as unknown as BucketSceneModule;
  return { sceneModule, emit: (t) => frames.forEach((cb) => cb(t)) };
}

async function mountSlot(stage: DrawStage) {
  const fake = manualScene();
  const props = {
    motion: "full" as const,
    shakeAngleDeg: 8,
    gauge: 0,
    holding: false,
    pulledGrade: null,
    storage: window.sessionStorage,
    random: () => 0,
    detectWebGL2: () => true,
    online: () => true,
    loadScene: () => Promise.resolve(fake.sceneModule),
  };
  const view = render(<OmikujiBucketSlot {...props} stage={stage} />);
  await act(async () => {});
  const renderOf = () => view.container.querySelector(`[data-ux-key="${SLOT}"]`)?.getAttribute("data-render") ?? null;
  const rerender = async (next: DrawStage) => {
    view.rerender(<OmikujiBucketSlot {...props} stage={next} />);
    await act(async () => {});
  };
  return { emit: fake.emit, renderOf, rerender };
}

/** from 부터 ms 동안 60fps 로 프레임을 보낸다. 마지막 시각을 돌려준다. */
function run(emit: (t: number) => void, from: number, ms: number): number {
  let t = from;
  act(() => {
    for (; t <= from + ms; t += FRAME_MS) emit(t);
  });
  return t;
}

function hideAndShow(): void {
  act(() => {
    visibility = "hidden";
    document.dispatchEvent(new Event("visibilitychange"));
  });
  act(() => {
    visibility = "visible";
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

describe("탭이 숨었다 돌아온 뒤의 산통 슬롯 빠르기 재기", () => {
  it("준비 구간 중 탭이 숨었다 돌아와도 60fps 장면은 넘겨받는다", async () => {
    const slot = await mountSlot("idle");
    expect(slot.renderOf()).toBe("pending");

    run(slot.emit, 0, 300);
    hideAndShow();
    run(slot.emit, 5000, 700);

    expect(slot.renderOf()).toBe("webgl");
  });

  it("넘겨받은 뒤 흔드는 중에 탭이 숨었다 돌아와도 60fps 장면은 물러서지 않는다", async () => {
    const slot = await mountSlot("idle");
    run(slot.emit, 0, 700);
    expect(slot.renderOf()).toBe("webgl");

    await slot.rerender("shake");
    run(slot.emit, 1000, 300);
    hideAndShow();
    run(slot.emit, 9000, 2500);

    expect(slot.renderOf()).toBe("webgl");
  });
});
