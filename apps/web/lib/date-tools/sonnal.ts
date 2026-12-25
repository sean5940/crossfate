/** 달마다 손 없는 날을 보이는 공개 쪽의 주소와 달 목록이다. */
import type { AppLocale } from "../../i18n/config";
import { publicPath } from "../../i18n/public-path";

/** 「2027-01」 꼴이다. */
export type SonnalMonth = `${number}-${number}`;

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

/** 언어 접두어가 없는 경로다. 달을 주지 않으면 달 목록이다. */
export function sonnalPath(month: SonnalMonth | null): string {
  return month === null ? "/taekil/sonnal" : `/taekil/sonnal/${month}`;
}

export function sonnalHref(locale: AppLocale, month: SonnalMonth | null): string {
  return publicPath(locale, sonnalPath(month));
}
