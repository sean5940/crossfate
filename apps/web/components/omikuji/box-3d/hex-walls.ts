/**
 * 육각 상자 안쪽 벽 여섯 장의 자리와 방향이다. 물리 엔진과 three 에 기대지 않는 순수 계산이라
 * Next 런타임 없이 시험한다. 벽 중심은 (sin, cos) 방향에 놓고 같은 방향이 벽의 법선이 되게 y 축을 돌린다.
 */

export interface HexWallPose {
  /** 벽 중심의 x·z (장면 단위, 상자 중심 기준). */
  x: number;
  z: number;
  /** y 축 회전각(라디안). 벽 로컬 +z 가 (sin, cos) 방향을 향한다. */
  yaw: number;
}

/** side 0~5 번 벽의 자리. `reach` 는 상자 중심에서 벽 중심까지 거리다. */
export function hexWallPose(side: number, reach: number): HexWallPose {
  const angle = (side * Math.PI) / 3;
  return { x: Math.sin(angle) * reach, z: Math.cos(angle) * reach, yaw: angle };
}

/** y 축 회전각을 쿼터니언(x·y·z·w)으로 옮긴다. */
export function yawQuaternion(yaw: number): { x: number; y: number; z: number; w: number } {
  return { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) };
}
