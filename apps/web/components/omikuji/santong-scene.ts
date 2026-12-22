/**
 * 산통 장면이 읽을 상수와 브라우저 없이 도는 물리 검사의 자리다(ADR-0078 2.8·6절).
 * 상수는 확정 값이고 함수 셋은 아직 빈 값을 낸다.
 * 지금 장면(`box-3d/scene.ts`)은 이 파일을 읽지 않는다. 두 장면은 단위 배율이 달라 값을 그대로 옮길 수 없다.
 */
export const SANTONG_SCENE = {
  model: "/omikuji/santong/santong.glb",
  boxNode: "Santong",
  woodMaterial: "SantongWood",
  stickNode: "Stick",
  glyphNode: "Glyphs",
  box: { H: 2.2, HOLE: [0, 1.1, 0], APO_IN: 0.43, HALF_IN: 1.03, CAP: 0.022 },
  stick: { L: 1.7, glyphStart: 0.085, glyphGap: 0.074 },
  rapier: { walls: 14, hole: [0.13, 0.07], capOffset: 0.07, penetrationCap: 0.13, spawnRadius: 0.33 },
  fallback: {
    still: "/omikuji/santong/santong.webp",
    top: "/omikuji/santong/santong-top.webp",
    stick: "/omikuji/santong/sangaji.webp",
  },
} as const;

interface SimPose {
  /** 가운데 자리(x, y, z)다. */
  position: readonly [number, number, number];
  /** 방향 쿼터니언(x, y, z, w)이다. */
  rotation: readonly [number, number, number, number];
}

/** 어느 한 순간의 막대 자리와 통 자세다. 모두 장면 좌표다. */
export interface OmikujiSimState {
  sticks: readonly SimPose[];
  box: SimPose;
}

/** 막대에 새기는 세로 글자다(15 면 `제십오첨`). 아직 빈 문자열이다. */
export function stickGlyphText(no: number): string {
  void no;
  return "";
}

/** 통 안쪽 반지름이나 높이를 벗어난 막대 수다. 아직 0 이다. */
export function escapedSticks(state: OmikujiSimState): number {
  void state;
  return 0;
}

/** 뽑기 한 번을 끝까지 돌려 나온 막대 수와 벽을 뚫은 막대 수를 센다. 아직 돌리지 않고 0 을 낸다. */
export async function simulateDraw(input: {
  engine: "rapier" | "spring";
  seed: number;
  action?: "shake" | "hold";
}): Promise<{ sticksOut: number; escaped: number }> {
  void input;
  return { sticksOut: 0, escaped: 0 };
}
