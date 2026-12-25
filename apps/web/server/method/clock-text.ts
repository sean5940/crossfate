/** 시각을 언어마다 읽는 꼴로 적는다. 일본어는 24시간으로 적는다. */
import type { MethodLocale } from "@/i18n/method-locales";

export function minutesOf(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

const halfHour = (hour: number) => (hour % 12 === 0 ? 12 : hour % 12);

/** 표의 좁은 칸에 드는 꼴이다. 「오후 11:33」, 「11:33 PM」, 「23:33」 */
export function shortTime(locale: MethodLocale, minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = String(minutes % 60).padStart(2, "0");
  if (locale === "ja") return `${hour}:${minute}`;
  if (locale === "en") return `${halfHour(hour)}:${minute} ${hour < 12 ? "AM" : "PM"}`;
  return `${hour < 12 ? "오전" : "오후"} ${halfHour(hour)}:${minute}`;
}

/** 크게 적는 꼴이다. 한국어만 「오후 2시 47분」 으로 푼다. */
export function longTime(locale: MethodLocale, minutes: number): string {
  if (locale !== "ko") return shortTime(locale, minutes);
  const hour = Math.floor(minutes / 60) % 24;
  return `${hour < 12 ? "오전" : "오후"} ${halfHour(hour)}시 ${minutes % 60}분`;
}

/** 고친 시각의 두 시간이다. 늘 정각이다. 「오후 1~3시」, 「1–3 PM」, 일본어는 「13~15」 뒤에 때를 뜻하는 글자를 붙인다. */
export function hourSpan(locale: MethodLocale, from: number, to: number): string {
  const [start, end] = [from / 60, to / 60];
  if (locale === "ja") return `${start}~${end}\u6642`;
  const [am, pm] = locale === "en" ? ["AM", "PM"] : ["오전", "오후"];
  const [first, last] = [start < 12 ? am : pm, end < 12 ? am : pm];
  if (locale === "en") return first === last ? `${halfHour(start)}–${halfHour(end)}\u00a0${last}` : `${halfHour(start)}\u00a0${first} – ${halfHour(end)}\u00a0${last}`;
  return first === last ? `${first} ${halfHour(start)}~${halfHour(end)}시` : `${first} ${halfHour(start)}시~${last} ${halfHour(end)}시`;
}
