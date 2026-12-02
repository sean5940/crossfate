/**
 * 패널을 렌더하는 TC 가 파일 머리 `vi.mock` 공장에서 부르는 대역 둘이다(테스트 계획 1절 「장면 대역」).
 * 공장이 무거운 도우미(`./kit`)를 다시 불러 모듈 순환이 생기지 않게 vitest 말고는 아무것도 import 하지 않는다.
 */

import { vi } from "vitest";

export const loadSceneMock = vi.fn<() => Promise<unknown>>(() => new Promise(() => {}));
export const canUseWebGL2Mock = vi.fn<(doc?: Document, win?: Window) => boolean>(() => false);

/** `bucket-3d/load` 자리에 꽂는 모듈 꼴이다. */
export const loadModule = { loadBucketSceneModule: () => loadSceneMock() };
/** `webgl-support` 자리에 꽂는 모듈 꼴이다. */
export const webglModule = { canUseWebGL2: (doc?: Document, win?: Window) => canUseWebGL2Mock(doc, win) };
