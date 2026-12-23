/**
 * 산통 장면 상수와 브라우저 없이 도는 뽑기 시뮬레이션을 본다(ADR-0078 2.8).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";

import * as physics from "../box-3d/santong-physics";
import { SANTONG_SCENE, escapedSticks, simulateDraw, stickGlyphText } from "../santong-scene";

vi.mock("../box-3d/santong-physics", { spy: true });
vi.setConfig({ testTimeout: 120_000 });

afterEach(() => {
  vi.clearAllMocks();
});

const upright = [0, 0, 0, 1] as const;
const box = { position: [0, 0, 0], rotation: upright } as const;
const at = (x: number, y = 0, z = 0) => ({ position: [x, y, z] as const, rotation: upright });

describe("산가지 번호 글자", () => {
  it.each([
    [1, "제일첨"],
    [10, "제십첨"],
    [15, "제십오첨"],
    [20, "제이십첨"],
    [24, "제이십사첨"],
    [99, "제구십구첨"],
    [100, "제백첨"],
  ])("%i 번은 %s 이다", (no, text) => {
    expect(stickGlyphText(no)).toBe(text);
  });
});

describe("통 밖 막대 세기", () => {
  it("통 안에 똑바로 선 막대는 세지 않는다", () => {
    expect(escapedSticks({ box, sticks: [at(0), at(0.1), at(-0.1)] })).toBe(0);
  });

  it("옆벽·바닥 밖에 있는 막대를 센다", () => {
    expect(escapedSticks({ box, sticks: [at(0), at(1.5)] })).toBe(1);
    expect(escapedSticks({ box, sticks: [at(0, -0.6), at(0, 0, 0.6)] })).toBe(2);
  });

  it("윗구멍으로 나온 막대는 세지 않고 구멍 옆 윗판을 뚫은 막대는 센다", () => {
    expect(escapedSticks({ box, sticks: [at(0, 1)] })).toBe(0);
    expect(escapedSticks({ box, sticks: [at(0.3, 1)] })).toBe(1);
  });

  it("통이 뒤집히거나 옮겨져도 통 기준으로 센다", () => {
    const flipped = { position: [2, 1, 0], rotation: [1, 0, 0, 0] } as const;
    const inside = { position: [2.1, 1, 0], rotation: [1, 0, 0, 0] } as const;
    expect(escapedSticks({ box: flipped, sticks: [inside, at(0)] })).toBe(1);
  });
});

describe("뽑기 시뮬레이션", () => {
  it.each(["rapier", "spring"] as const)("%s 판은 seed 20개에서 막대 하나만 내고 하나도 새지 않는다", async (engine) => {
    const problems: string[] = [];
    for (const action of ["shake", "hold"] as const) {
      for (let seed = 1; seed <= 20; seed += 1) {
        const result = await simulateDraw({ engine, action, seed });
        if (result.sticksOut !== 1 || result.escaped !== 0) problems.push(`${action} ${seed}: ${JSON.stringify(result)}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("장면과 시뮬레이션이 같은 갱신 함수로 막대를 움직인다", async () => {
    await simulateDraw({ engine: "spring", seed: 1 });
    expect(vi.mocked(physics.createSantongSim)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(physics.advanceSantongSim).mock.calls.length).toBeGreaterThan(60);

    const scene = readFileSync(fileURLToPath(new URL("../box-3d/scene.ts", import.meta.url)), "utf8");
    expect(/import \{[^}]*\badvanceSantongSim\b[^}]*\} from "\.\/santong-physics";/.test(scene)).toBe(true);
    expect(/\badvanceSantongSim\(/.test(scene)).toBe(true);
    // 장면이 따로 물리를 돌리면 시험한 길과 화면의 길이 갈라진다.
    expect(scene.match(/\.step\(|createRigidBody|createCollider/g)).toBeNull();
  });

  it("벽은 확정 값대로 14장이다", () => {
    expect(SANTONG_SCENE.rapier.walls).toBe(14);
    const poses = physics.santongWallPoses(SANTONG_SCENE.box.APO_IN);
    expect(poses).toHaveLength(14);
  });

  it("벽은 모두 통 가운데에서 같은 거리에 있고 바깥을 본다", () => {
    for (const { x, z, yaw } of physics.santongWallPoses(0.43)) {
      expect(Math.hypot(x, z)).toBeCloseTo(0.43, 9);
      // y 축으로 yaw 만큼 돈 벽의 로컬 +z 는 (sin yaw, cos yaw) 다.
      expect(Math.sin(yaw)).toBeCloseTo(x / 0.43, 9);
      expect(Math.cos(yaw)).toBeCloseTo(z / 0.43, 9);
    }
  });
});
