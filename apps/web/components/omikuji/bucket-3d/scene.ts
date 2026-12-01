/**
 * three 로 그리는 3D 산통 장면이다 (ADR-0057 2.1·2.5·6절). three 를 정적으로 import 하는 유일한 파일이다.
 * 이 파일은 `load.ts` 의 `import('./scene')` 로만 불린다. 다른 곳에서 import 하지 않는다.
 *
 * 지금은 스텁이다. three 를 이름 import 만 하고 메서드가 빈 장면을 낸다. TASK-1 이 장면을 채운다.
 */

import { WebGLRenderer } from "three";

export interface BucketScene {
  renderFrame(nowMs: number): void;
  setLiveTilt(deg: number): void;
  /** 확정 직전 각도로 280ms 오감 + shakeStickPose */
  playShake(angleDeg: number): void;
  /** SETTLE_MS 동안 서고 막대 하나가 stickPullOffsetPx 궤적 */
  settleAndPull(stickIndex: number): void;
  /** idle·오류·소진: 통이 서고 막대 제자리 */
  standStill(): void;
  /** 그린 프레임 시각(fps 재기용). 값을 밖으로 보내지 않는다. */
  onFrame(cb: (nowMs: number) => void): () => void;
  /** webglcontextlost */
  onContextLost(cb: () => void): () => void;
  dispose(): void;
}

/** 200×208, 2.5 의 구성이다. */
export function createBucketScene(canvas: HTMLCanvasElement, opts: { pixelRatio: number }): BucketScene {
  void canvas;
  void opts;
  // 스텁이라 렌더러를 만들지 않는다. 쓰지 않는 import 라는 린트 경고를 피하려고 참조만 남긴다. 번들에 남는다는 보장은 아니다.
  void WebGLRenderer;
  return {
    renderFrame() {},
    setLiveTilt() {},
    playShake() {},
    settleAndPull() {},
    standStill() {},
    onFrame() {
      return () => {};
    },
    onContextLost() {
      return () => {};
    },
    dispose() {},
  };
}
