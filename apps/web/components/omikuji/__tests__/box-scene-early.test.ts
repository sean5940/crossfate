// @vitest-environment jsdom
/** 장면 먼저 받기 시험이다. 받을 수 있는 기기의 뽑기 화면에서만 시작한다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
// 화면에서는 이 모듈이 먼저 떠 있어 `preload` 가 링크를 만든다.
import "react-dom/client";

const env = vi.hoisted(() => ({ webgl2: true }));
vi.mock("../webgl-support", () => ({ canUseWebGL2: () => env.webgl2, releaseWebGL2Canvas: () => {} }));

import { startSceneEarly } from "../box-3d/early";
import type { BoxSceneModule } from "../box-3d/scene";

const load = vi.fn(() => Promise.resolve({} as BoxSceneModule));

function stand(opts: { path?: string; reduced?: boolean; online?: boolean; webgl2?: boolean }): void {
  window.history.replaceState(null, "", opts.path ?? "/santong");
  vi.stubGlobal("matchMedia", () => ({ matches: opts.reduced ?? false }));
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(opts.online ?? true);
  env.webgl2 = opts.webgl2 ?? true;
}

beforeEach(() => load.mockClear());

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("장면 먼저 받기", () => {
  it.each(["/santong", "/ko/santong", "/santong/"])("3D 를 쓸 수 있으면 %s 에서 장면 코드와 모델을 함께 받는다", (path) => {
    stand({ path });
    expect(startSceneEarly(load)).toBe(true);
    expect(load).toHaveBeenCalledTimes(1);
    expect(document.head.querySelector('link[rel="preload"][href="/omikuji/santong/santong.glb"]')).not.toBeNull();
  });

  it.each([
    ["움직임 줄이기", { reduced: true }],
    ["오프라인", { online: false }],
    ["WebGL2 없음", { webgl2: false }],
    ["첫 화면", { path: "/" }],
    ["결과 화면", { path: "/santong/result/2026-12-24/1" }],
  ])("%s 이면 아무것도 받지 않는다", (_label, opts) => {
    stand(opts);
    expect(startSceneEarly(load)).toBe(false);
    expect(load).not.toHaveBeenCalled();
  });

  it("장면 코드를 받지 못해도 처리하지 않은 오류를 남기지 않는다", async () => {
    stand({});
    const failed = vi.fn(() => Promise.reject(new Error("끊김")));
    expect(startSceneEarly(failed)).toBe(true);
    await Promise.resolve();
    expect(failed).toHaveBeenCalledTimes(1);
  });
});
