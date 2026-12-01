// @vitest-environment jsdom
/**
 * three-js-bucket jsdom 갈래 실행 환경 확인이다(이름 앞머리 `env:`). TC 가 아니다.
 * 시험 도움 셋(`fakeBucketSceneModule`·`isBucketShown`·`seedRenderArm`)을 import 할 수 있고 jsdom 에 `WebGL2RenderingContext` 가 없는지 본다.
 * `@/test-support/omikuji` 가 sqlite 세계를 불러오므로 TASK-0a 확인 기록대로 `@/lib/__tests__/sqliteD1` 를 대체한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fakeBucketSceneModule, isBucketShown, seedRenderArm } from "@/test-support/omikuji";

import { mulberry32, memoryStorage } from "./support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);

afterEach(() => {
  window.sessionStorage.clear();
});

describe("env: three-js-bucket jsdom 갈래", () => {
  it("env: 시험 도움 셋을 import 할 수 있고 jsdom 에 WebGL2RenderingContext 가 없다", async () => {
    const fake = fakeBucketSceneModule({ failLoad: true });
    await expect(fake.load()).rejects.toBeInstanceOf(Error);
    expect(fake.scenes).toEqual([]);

    const plain = document.createElement("div");
    document.body.append(plain);
    expect(isBucketShown(plain)).toBe(true);
    plain.remove();

    seedRenderArm("svg_control");
    expect(window.sessionStorage.getItem("omikuji:render-arm")).toBe("svg_control");

    expect("WebGL2RenderingContext" in window).toBe(false);
  });

  it("env: 새 저장소와 시드 난수 도우미가 결정적이다", () => {
    const s = memoryStorage();
    s.setItem("a", "1");
    expect(s.getItem("a")).toBe("1");
    expect(s.length).toBe(1);
    const a = mulberry32(20261201);
    const b = mulberry32(20261201);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    // TC-006 이 쓰는 씨의 첫 1,000개가 반 경계로 고르게 갈리는지(시험 도구 성질)
    const c = mulberry32(20261201);
    const low = Array.from({ length: 1000 }, () => c()).filter((v) => v < 0.5).length;
    expect(low).toBeGreaterThanOrEqual(450);
    expect(low).toBeLessThanOrEqual(550);
  });
});
