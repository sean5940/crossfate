/** 오늘이거나 오늘 뒤에 오는 설날과 추석이다. 그날이 지나면 저절로 다음 해로 넘어간다. */
import { occurrences } from "@crossfate/engines/anniversary";

const LUNAR_DAY = { seol: { month: 1, day: 1 }, chuseok: { month: 8, day: 15 } } as const;

export type FeastKey = keyof typeof LUNAR_DAY;

export function nextFeast(feast: FeastKey, today: string): string {
  const year = Number(today.slice(0, 4));
  const found = occurrences({ ...LUNAR_DAY[feast], leap: false }, { from: year, to: year + 1, leapRule: "plain", eve: false }).find(({ date }) => date >= today);
  if (found === undefined) throw new Error(`${feast} 날짜를 찾지 못했습니다: ${today}`);
  return found.date;
}
