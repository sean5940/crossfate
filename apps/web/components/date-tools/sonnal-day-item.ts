import type { DateToolCopy } from "@/content/date-tools";
import { fmt } from "@/i18n/format";
import type { SonnalDay } from "@/server/date-tools/sonnal";

/** 「6일(수)」 이다. 달을 이미 적은 자리에서 쓴다. */
export function sonnalDayItem({ sonnal, date }: DateToolCopy, day: SonnalDay): { key: string; text: string } {
  return { key: day.date, text: fmt(sonnal.pickItem, { day: day.day, weekday: date.weekdaysShort[day.weekday] ?? "" }) };
}
