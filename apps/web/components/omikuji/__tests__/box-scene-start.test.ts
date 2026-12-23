// @vitest-environment jsdom

/**
 * 산통 물리가 시작하지 못할 때 판별에 쓴 캔버스가 남아 있는지 본다.
 * 장면이 이어받기 전에 실패해야 슬롯이 `releaseWebGL2Canvas()` 로 WebGL 문맥을 놓을 수 있다.
 */

import { Group } from "three";
import { expect, it, vi } from "vitest";

import { SANTONG_SCENE } from "../santong-scene";
import { createBoxScene } from "../box-3d/scene";
import { takeWebGL2Canvas } from "../webgl-support";

vi.mock("@dimforge/rapier3d-compat", () => ({ default: { init: async () => undefined } }));
vi.mock("three/examples/jsm/loaders/GLTFLoader.js", () => ({
  GLTFLoader: class {
    setMeshoptDecoder() {}
    async loadAsync() {
      const scene = new Group();
      for (const name of [SANTONG_SCENE.boxNode, SANTONG_SCENE.stickNode]) {
        const node = new Group();
        node.name = name;
        scene.add(node);
      }
      return { scene };
    }
  },
}));
vi.mock("../box-3d/santong-physics", async (load) => ({
  ...(await load<typeof import("../box-3d/santong-physics")>()),
  createSantongSim: () => {
    throw new Error("물리 시작 실패");
  },
}));
vi.mock("../webgl-support", async (load) => ({
  ...(await load<typeof import("../webgl-support")>()),
  takeWebGL2Canvas: vi.fn(() => null),
}));

it("물리가 시작하지 못하면 판별에 쓴 캔버스를 이어받지 않고 실패한다", async () => {
  const host = document.createElement("div");
  await expect(createBoxScene(host, { glbUrl: "/x.glb", onFrame: () => {}, onContextLost: () => {} })).rejects.toThrow("물리 시작 실패");
  expect(takeWebGL2Canvas).not.toHaveBeenCalled();
});
