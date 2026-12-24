/**
 * 달마다 손 없는 날을 보이는 공개 쪽의 주소와 달 목록이다.
 * `entries.ts` 를 거쳐 Worker 진입점이 이 파일을 부르므로 `@/` 별칭 없이 상대 경로만 쓴다.
 */

/** 「2027-01」 꼴이다. */
export type SonnalMonth = `${number}-${number}`;

export const SONNAL_PATH = "/taekil/sonnal";

/** 쪽을 여는 첫 달과 끝 달이다. 끝 달은 한국천문연구원 음양력과 날마다 견준 2027년에서 멈춘다. */
const FIRST = { year: 2026, month: 12 };
const LAST = { year: 2027, month: 12 };

export const SONNAL_MONTHS: readonly SonnalMonth[] = Array.from(
  { length: (LAST.year - FIRST.year) * 12 + LAST.month - FIRST.month + 1 },
  (_, step) => {
    const index = FIRST.month - 1 + step;
    return `${FIRST.year + Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}` as SonnalMonth;
  },
);

/** 주소의 달 조각을 읽는다. 목록 밖이거나 꼴이 다르면 null 이다. */
export function sonnalMonthOf(value: string): SonnalMonth | null {
  return SONNAL_MONTHS.find((month) => month === value) ?? null;
}

export function sonnalHref(month?: SonnalMonth): string {
  return month === undefined ? SONNAL_PATH : `${SONNAL_PATH}/${month}`;
}

/** 목록에 없는 달도 이 쪽의 주소로 본다. 그래야 다른 언어로 옮기지 않고 이 주소에서 404 를 낸다. */
export function isSonnalPath(pathname: string): boolean {
  return pathname === SONNAL_PATH || pathname.startsWith(`${SONNAL_PATH}/`);
}
