import { describe, expect, it } from "vitest";
import { hexWallPose, yawQuaternion } from "../box-3d/hex-walls";

/** 쿼터니언으로 벡터 (0, 0, 1) 을 돌린 결과다. y 축 회전만 다뤄 식이 짧다. */
function rotatedLocalZ(q: { x: number; y: number; z: number; w: number }): { x: number; z: number } {
  // y 축 회전 θ 에서 q = (0, sin θ/2, 0, cos θ/2) 이고 (0,0,1) 은 (sin θ, 0, cos θ) 가 된다.
  const theta = 2 * Math.atan2(q.y, q.w);
  return { x: Math.sin(theta), z: Math.cos(theta) };
}

describe("육각 상자 벽 방향", () => {
  it("여섯 벽 모두 벽 법선이 상자 중심에서 벽 중심으로 향하는 방향과 같다", () => {
    for (let side = 0; side < 6; side += 1) {
      const pose = hexWallPose(side, 0.054);
      const normal = rotatedLocalZ(yawQuaternion(pose.yaw));
      const length = Math.hypot(pose.x, pose.z);
      expect(normal.x).toBeCloseTo(pose.x / length, 9);
      expect(normal.z).toBeCloseTo(pose.z / length, 9);
    }
  });

  it("벽 중심은 상자 중심에서 모두 같은 거리다", () => {
    for (let side = 0; side < 6; side += 1) {
      const pose = hexWallPose(side, 0.054);
      expect(Math.hypot(pose.x, pose.z)).toBeCloseTo(0.054, 9);
    }
  });
});
