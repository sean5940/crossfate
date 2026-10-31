/**
 * 첫 화면 공지 띠를 켜고 끄는 기간 판정.
 *
 * 서버 시계를 한국 날짜로 바꿔 "YYYY-MM-DD" 문자열끼리 비교한다. 같은 자릿수의 날짜
 * 문자열은 사전순 비교가 곧 날짜순 비교다. 날짜 찍기에 Intl 을 쓰지 않는다. ICU 버전마다
 * 결과가 다를 수 있고 서버와 브라우저가 같은 문자열을 내야 하기 때문이다(receipt.ts 와 같다).
 * 약관에 묶이지 않아서 유출 공지처럼 다른 공지에도 쓴다.
 */

import { fmt } from "@/i18n/format";

/** 판 JSON 에 적는 공지 문구. message 의 {date} 는 적용일로 채운다. */
export interface NoticeText {
  message: string;
  linkLabel: string;
}

/** 화면에 그릴 공지. */
export interface Notice extends NoticeText {
  href: string;
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 시각을 한국 날짜 "YYYY-MM-DD" 로 바꾼다. 읽을 수 없는 시각이면 null. */
export function kstDate(now: Date): string | null {
  const ms = now.getTime();
  if (Number.isNaN(ms)) return null;
  return new Date(ms + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" 에 일수를 더한다. 형식이 아니거나 달력에 없는 날짜면 null. */
export function shiftDate(date: string, days: number): string | null {
  const ms = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(ms)) return null;
  // Date.parse 는 2026-02-30 을 3월 2일로 계산한다. 다시 찍은 값이 입력과 다르면 달력에 없는 날짜로 거른다
  if (new Date(ms).toISOString().slice(0, 10) !== date) return null;
  return new Date(ms + days * DAY_MS).toISOString().slice(0, 10);
}

/** "2026-10-23" 을 "2026년 10월 23일" 로 바꾼다. 0 을 채우지 않는다. */
export function koreanDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}

const ENGLISH_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-11-06" 을 영어 약관 표기 "November 6, 2026" 으로 바꾼다. 영어 판 본문이 쓰는 꼴이다. */
export function englishDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${ENGLISH_MONTHS[Number(month) - 1] ?? month} ${Number(day)}, ${year}`;
}

/**
 * 적용일 leadDays 일 전 0시부터 적용일 끝까지(양쪽 날짜 포함) 공지를 낸다.
 * 그 밖의 시각이거나 날짜를 읽을 수 없으면 null 이라 띠가 안 그려진다.
 * formatDate 는 문구의 {date} 를 찍는 꼴이다. 영어 판은 englishDate 를 넘긴다.
 */
export function buildNotice(
  now: Date,
  {
    text,
    href,
    effectiveDate,
    leadDays,
    formatDate = koreanDate,
  }: {
    text: NoticeText;
    href: string;
    effectiveDate: string;
    leadDays: number;
    formatDate?: (date: string) => string;
  },
): Notice | null {
  const today = kstDate(now);
  const start = shiftDate(effectiveDate, -leadDays);
  if (today === null || start === null) return null;
  if (today < start || today > effectiveDate) return null;
  return {
    message: fmt(text.message, { date: formatDate(effectiveDate) }),
    linkLabel: text.linkLabel,
    href,
  };
}
