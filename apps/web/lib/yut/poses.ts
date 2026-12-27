/** 멍석 위에 가락 넷이 놓인 모습이다. 배와 등은 던질 때마다 난수가 정하고 여기서는 자리와 각도만 정한다. */
export const MAT = { width: 358, height: 196 } as const;
/** 가락의 길이와 가운데 굵기다. */
export const STICK = { length: 118, width: 25 } as const;

export interface Pose {
  /** 가락 한가운데의 자리다. */
  x: number;
  y: number;
  /** 가로로 누운 모습에서 시계 방향으로 돌린 각도다. */
  angle: number;
}

export type Layout = readonly [Pose, Pose, Pose, Pose];

const pose = (x: number, y: number, angle: number): Pose => ({ x, y, angle });

/** 가락끼리 겹치지 않아야 배를 셀 수 있다. 시험이 지킨다. */
export const LAYOUTS: readonly Layout[] = [
  [pose(119, 59, -4), pose(284, 79, 65), pose(243, 132, 31), pose(105, 138, -27)],
  [pose(83, 84, 43), pose(154, 90, 83), pose(223, 129, -40), pose(281, 59, 22)],
  [pose(160, 139, 7), pose(195, 66, 51), pose(275, 109, -64), pose(78, 59, 34)],
  [pose(265, 152, -12), pose(153, 51, 7), pose(190, 115, -33), pose(74, 127, -53)],
  [pose(75, 47, -13), pose(273, 137, -31), pose(206, 105, -74), pose(132, 85, -52)],
  [pose(272, 87, -78), pose(135, 139, 15), pose(87, 60, -42), pose(190, 74, 51)],
  [pose(188, 68, 52), pose(83, 80, -78), pose(158, 146, 4), pose(274, 116, 78)],
  [pose(115, 155, 4), pose(279, 90, 58), pose(199, 65, 40), pose(79, 51, -21)],
];

/** 바로 앞에 쓴 모습은 다시 쓰지 않는다. `pick` 은 0 이상의 정수다. */
export function nextLayout(before: number, pick: number): number {
  const at = pick % (LAYOUTS.length - 1);
  return at >= before ? at + 1 : at;
}
