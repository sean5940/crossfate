/**
 * 출처를 확인하기 전 요일 값 가운데 지금과 다른 칸.
 *
 * `thai_source` 갈래를 끈 계산만 읽는다. 고치기 전 덤프와 견줘 영향을 재는 데 쓰고 화면에는 나오지 않는다.
 */

import type { ThaiDay, ThaiDayKey } from "./data";

export const THAI_DAYS_BEFORE_SOURCE: Readonly<Record<ThaiDayKey, Partial<ThaiDay>>> = {
  sun: { avoidColor: "파랑" },
  mon: {},
  tue: { avoidColor: "노랑", direction: "북서" },
  wed: { direction: "남서" },
  wedNight: { color: "먹빛 초록", colorHex: "#3B4A44", avoidColor: "밝은 초록", direction: "정서" },
  thu: { avoidColor: "먹빛" },
  fri: { avoidColor: "먹빛 초록" },
  sat: { avoidColor: "하늘색" },
};
