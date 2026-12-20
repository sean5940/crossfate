/**
 * 육각 상자 3D 장면 시험 대역이다 (ADR-0069 6절).
 *
 * three·Rapier·운영 장면 모듈(`box-3d/scene`)을 불러오지 않는다. 장면 꼴만 `box-3d/scene` 에서 타입으로 가져온다.
 */

import { EXIT_AT_MS, OPEN_AT_MS } from "@/components/omikuji/box-3d/proto-constants";
import type { BoxScene, BoxSceneModule, BoxSceneOptions } from "@/components/omikuji/box-3d/scene";

/**
 * 묶음 안에 Rapier 가 들었는지 가리는 표지다. wasm 머리(`\0asm`)를 base64 로 쓴 `AGFzbQ` 와 패키지 이름 조각 `rapier` 다.
 * 청크를 문자열로 읽어 둘 중 하나가 있으면 Rapier 가 섞인 것으로 본다.
 */
export const RAPIER_MARKERS: readonly ["AGFzbQ", "rapier"] = ["AGFzbQ", "rapier"];

/** `FakeBoxScene` 이 메서드 호출마다 남기는 기록이다. */
export interface FakeBoxScene extends BoxScene {
  readonly calls: { name: string; args: unknown[] }[];
  /** `webglcontextlost` 를 흉내 낸다. 장면을 만들 때 받은 `onContextLost` 를 부른다. */
  loseContext(): void;
}

/**
 * 상자 장면 모듈을 흉내 낸다. `load()` 가 `createBoxScene` 하나를 가진 모듈을 낸다(`fakeBucketSceneModule` 과 같은 꼴).
 * 만든 장면은 `scenes` 에 쌓인다. 장면은 `fps`(기본 60)만큼 `setInterval` 로 `onFrame(fps)` 을 부르므로 가짜 타이머로 몬다.
 * `dispose()` 뒤에는 부르지 않는다. `playFlip(stickNo, t0)` 은 `t0 + EXIT_AT_MS`·`t0 + OPEN_AT_MS` 를 돌려준다.
 * `failLoad` 면 `load()` 가 거부되고 `neverResolve` 면 풀리지 않는다.
 */
export function fakeBoxSceneModule(opts: { failLoad?: boolean; neverResolve?: boolean; fps?: number } = {}): {
  load: () => Promise<BoxSceneModule>;
  scenes: FakeBoxScene[];
} {
  const scenes: FakeBoxScene[] = [];
  const fps = opts.fps ?? 60;
  const createBoxScene = async (host: HTMLElement, sceneOpts: BoxSceneOptions): Promise<BoxScene> => {
    const calls: { name: string; args: unknown[] }[] = [{ name: "createBoxScene", args: [host, sceneOpts] }];
    const record = (name: string, args: unknown[]) => calls.push({ name, args });
    let disposed = false;
    let timer: ReturnType<typeof setInterval> | null = fps > 0 ? setInterval(() => sceneOpts.onFrame(fps), 1000 / fps) : null;
    const scene: FakeBoxScene = {
      calls,
      setShake: (sample) => record("setShake", [sample]),
      playFlip(stickNo, t0) {
        record("playFlip", [stickNo, t0]);
        return { exitAt: t0 + EXIT_AT_MS, openAt: t0 + OPEN_AT_MS };
      },
      loseContext() {
        if (disposed) return;
        sceneOpts.onContextLost();
      },
      dispose() {
        record("dispose", []);
        disposed = true;
        if (timer !== null) clearInterval(timer);
        timer = null;
      },
    };
    scenes.push(scene);
    return scene;
  };
  const load = (): Promise<BoxSceneModule> => {
    if (opts.neverResolve === true) return new Promise<BoxSceneModule>(() => {});
    if (opts.failLoad === true) return Promise.reject(new Error("상자 장면 모듈을 받지 못했다(시험 대역)"));
    return Promise.resolve({ createBoxScene });
  };
  return { load, scenes };
}
