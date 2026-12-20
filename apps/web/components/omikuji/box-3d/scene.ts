/**
 * 육각 상자 3D 장면의 꼴이다 (ADR-0069 6절).
 *
 * 지금은 스텁이다. three 와 Rapier 를 부르지 않는다. 실제 장면은 뒤 task 가 채운다.
 * 이 모듈은 `load.ts` 의 `import("./scene")` 한 곳에서만 불러 별도 청크로 떨어진다.
 */

/** 막대가 상자 입구를 나오는 시각과 번호가 보이는 시각이다. 둘 다 `performance.now()` 기준 밀리초다. */
export interface BoxFlipTimeline {
  exitAt: number;
  openAt: number;
}

export interface BoxSceneOptions {
  glbUrl: string;
  onFrame(fps: number): void;
  onContextLost(): void;
}

export interface BoxScene {
  setShake(sample: { tilt: number; strength: number }): void;
  playFlip(stickNo: number, t0: number): BoxFlipTimeline;
  dispose(): void;
}

export interface BoxSceneModule {
  createBoxScene(host: HTMLElement, opts: BoxSceneOptions): Promise<BoxScene>;
}

/** 스텁: 아무것도 그리지 않는 장면을 돌려준다. */
export async function createBoxScene(_host: HTMLElement, _opts: BoxSceneOptions): Promise<BoxScene> {
  return {
    setShake() {},
    playFlip(_stickNo: number, t0: number) {
      return { exitAt: t0, openAt: t0 };
    },
    dispose() {},
  };
}
