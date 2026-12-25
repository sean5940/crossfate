/** 절기 쪽이 함께 쓰는 이름과 날짜 글이다. */
import { dateWords } from "@/components/date-tools/messages";
import { calendarCopy, type TermKey } from "@/content/calendar";
import { dateToolCopy } from "@/content/date-tools";
import type { Term } from "@/server/jeolgi/terms";

/** 화면 요소의 이름이다. */
export const jeolgiKey = (name: string): string => `ux.jeolgi.01.${name}`;

/** 링크로 뛰어온 제목이 머리줄에 가리지 않게 한다. */
export const ANCHOR = "scroll-mt-20";
export const READ = "max-w-[680px]";
export const LINK = "inline-flex min-h-11 items-center underline underline-offset-4";

const names = calendarCopy("ko").termNames;
export const termName = (key: TermKey): string => names[key].name;

const words = dateToolCopy("ko").date;
/** 「1월 5일」 */
export const monthDay = (date: string): string => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;
/** 「화요일」 */
export const weekday = (date: string): string => dateWords(words, date).weekday;
/** 표에 적는 24시간 시각이다. 「23:10」 */
export const clock24 = ({ at }: Term): string => at.slice(11);
