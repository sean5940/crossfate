/** 걸린 날(`2026-12-28`)을 그 언어의 말로 적는다. */
export function dayText(locale: string, day: string): string {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, { month: "long", day: "numeric" }).format(new Date(year, month - 1, date));
}
