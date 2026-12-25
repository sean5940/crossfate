/** 음력으로 넣은 생일을 양력으로 바꾼다. 신살 찾기와 사주 궁합이 함께 쓴다. */
import type { loadDateTools } from "./load";

type Engine = Pick<Awaited<ReturnType<typeof loadDateTools>>, "solarToLunar">;

/** 음력 날짜의 양력을 찾는다. 음력은 양력보다 스무날에서 쉰날쯤 늦으므로 그 둘레만 훑는다. */
export function lunarToSolarDate(engine: Engine, year: number, month: number, day: number, leap: boolean): string | null {
  const start = Date.UTC(year, month - 1, day);
  for (let offset = 10; offset <= 80; offset += 1) {
    const date = new Date(start + offset * 86_400_000).toISOString().slice(0, 10);
    const lunar = engine.solarToLunar(date);
    if (lunar && lunar.year === year && lunar.month === month && lunar.day === day && lunar.leap === leap) return date;
  }
  return null;
}
