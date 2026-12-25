/**
 * 자개 조각 서른세 개의 자리다. 번호가 곧 붙는 차례다.
 * 맞은 자리(당좌)에서 시작해 아래에서 위로 차오르고 마지막이 용의 눈이다.
 */
export const STEP = {
  // 첫 타종에 맞은 자리가 한 번에 환해진다.
  dangjwa: 1,
  lowerBand: [2, 3, 4, 5, 6],
  flyerA: { body: 7, ribbon: 8, cloud: 9 },
  flyerB: { body: 10, ribbon: 11, cloud: 12 },
  frame: 13,
  bosses: [14, 15, 16, 17, 18, 19, 20, 21, 22],
  frameLeft: 23,
  frameRight: 24,
  upperBand: [25, 26, 27, 28],
  shoulder: 29,
  pipe: 30,
  dragonBody: 31,
  dragonHead: 32,
  dragonEye: 33,
};
export const PIECES = 33;

/** 종 몸통의 치수다. 입(아래 테두리) 반지름이 1 이다. 각도는 당좌를 0 으로 잰다. */
export const BODY = {
  /** 무늬 판이 덮는 각도(도) */
  thetaMin: -75,
  thetaMax: 145,
  /** 몸통 옆선을 따라 잰 길이. 무늬 판의 세로 */
  length: 3.42,
};
export const DEG = Math.PI / 180;
/** 보는 쪽 정면에 오는 각도다. 당좌가 왼쪽 앞에 서서 당목이 그 자리를 친다. */
export const VIEW = 41;
/** 유곽 셋의 가운데 각도(당좌에서 45도 비켜 선다) */
export const FRAMES = [
  { theta: 45, key: "center" },
  { theta: -45, key: "left" },
  { theta: 135, key: "right" },
];
export const FRAME = { bottom: 1.66, top: 2.3, half: 0.345, band: 0.075, pitchX: 0.168, pitchY: 0.172 };
