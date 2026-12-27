/**
 * 어떤 화면을 언제까지 저장본으로 실을지 정하는 규칙이다. 화면을 그리는 일은 `render.ts` 가 한다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 를 붙인다.
 */
import { createHash } from "node:crypto";

import type { FrontTable, SnapshotPart } from "../../front/table.ts";

const DAY_MS = 86_400_000;
const KST_MS = 9 * 3_600_000;
const EDGE_MS = 5_000;
export const SNAPSHOT_DAYS = 7;

export interface SnapshotDay {
  /** 저장본을 낼 수 있는 때다. */
  from: number;
  until: number;
  /** 화면을 그려 보는 두 때다. 하루의 처음과 끝이 같아야 그날의 저장본이 된다. */
  asks: readonly [number, number];
}

/** 지금부터 한국 날짜로 이레다. 첫날은 지금부터 오늘 밤까지다. 하루의 끝은 그날 23시 59분 55초를 본다. */
export function snapshotDays(nowMs: number): SnapshotDay[] {
  const today = Math.floor((nowMs + KST_MS) / DAY_MS) * DAY_MS - KST_MS;
  return Array.from({ length: SNAPSHOT_DAYS }, (_, index) => {
    const midnight = today + index * DAY_MS;
    const until = midnight + DAY_MS;
    const from = index === 0 ? nowMs : midnight;
    return { from, until, asks: [Math.min(from + (index === 0 ? 0 : EDGE_MS), until - EDGE_MS), until - EDGE_MS] as const };
  });
}

export const SNAPSHOT_COUNTRIES = ["KR", "US", "JP", "TW", "HK", "MY", "SG", "PH", "VN", "TH", "DE"] as const;

/** Next 가 머리말을 미루지 않고 앞에 싣는 이름이면서 우리 로봇 목록에는 없는 이름이다. */
export const SNAPSHOT_USER_AGENT = "crossfate-snapshot vkShare";

export interface Ask {
  path: string;
  now: number;
  country: string;
  headers: Record<string, string>;
}

function askOf(path: string, now: number, country = "KR", more: Record<string, string> = {}): Ask {
  return {
    path,
    now,
    country,
    headers: { "user-agent": SNAPSHOT_USER_AGENT, "cf-ipcountry": country, "x-crossfate-access-country": country, ...more },
  };
}

/** 저장본을 받아도 되는 쿠키와 다른 언어 브라우저다. 글이 달라지면 싣지 않는다. */
const VISITOR_HEADERS = { cookie: "cf_locale=en; _ga=GA1.1.1.1", "accept-language": "ja,en;q=0.8" };

/**
 * 한 화면을 그려 보는 물음이다. 앞의 열넷은 날마다 둘씩이고 뒤는 첫날의 처음과 끝에 나라와 손님을 바꾼 것이다.
 * 시차가 있는 나라는 한국의 하루 처음과 끝에 날짜가 갈려 둘 다 본다.
 */
export function asksFor(path: string, days: readonly SnapshotDay[]): Ask[] {
  return [
    ...days.flatMap((day) => day.asks.map((at) => askOf(path, at))),
    ...days[0]!.asks.flatMap((at) => [
      askOf(path, at),
      ...SNAPSHOT_COUNTRIES.slice(1).map((country) => askOf(path, at, country)),
      askOf(path, at, "KR", VISITOR_HEADERS),
    ]),
  ];
}

export interface Rendered {
  status: number;
  headers: readonly (readonly [string, string])[];
  body: string;
  /** 저장소나 바깥을 부른 흔적이다. */
  touched: readonly string[];
}

/** 저장본에 그대로 옮기는 머리글이다. 나머지는 저장본을 낼 때 뜻이 없다. */
const KEPT_HEADERS: readonly string[] = ["content-type", "cache-control", "vary", "link", "x-powered-by", "x-opennext"];

export function keptHeaders(headers: Rendered["headers"]): [string, string][] {
  return KEPT_HEADERS.flatMap((name) => {
    const found = headers.find(([key]) => key.toLowerCase() === name);
    return found ? [[name, found[1]] as [string, string]] : [];
  });
}

const KNOWN_HEADERS: readonly string[] = [...KEPT_HEADERS, "content-length", "date"];

/** 한 번 그린 답이 저장본이 될 수 없는 까닭이다. 될 수 있으면 null 이다. */
export function unfitReason(page: Rendered): string | null {
  const header = (name: string) => page.headers.find(([key]) => key.toLowerCase() === name)?.[1];
  if (page.status !== 200) return `상태 ${page.status}`;
  if (page.touched.length > 0) return `바깥을 부름: ${[...new Set(page.touched)].join(", ")}`;
  if (!(header("content-type") ?? "").startsWith("text/html")) return "HTML 이 아님";
  if (header("set-cookie") !== undefined) return "쿠키를 구움";
  if (header("x-robots-tag") !== undefined) return "색인 막기 머리글";
  const unknown = page.headers.map(([key]) => key.toLowerCase()).filter((key) => !KNOWN_HEADERS.includes(key));
  if (unknown.length > 0) return `모르는 머리글 ${unknown.join(", ")}`;
  if (/<meta name="robots" content="[^"]*noindex/.test(page.body)) return "색인 막기 표지";
  if (/<template data-dgst=/.test(page.body)) return "그리다 오류가 남";
  if (!page.body.includes("</html>")) return "글이 끝까지 오지 않음";
  return null;
}

export function digest(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 32);
}

const sameAs = (a: Rendered, b: Rendered) =>
  a.body === b.body && JSON.stringify(keptHeaders(a.headers)) === JSON.stringify(keptHeaders(b.headers));

/** 이어진 날의 글이 같으면 한 벌로 묶은 것이다. */
export interface CapturedPart {
  from: number;
  until: number;
  body: string;
  headers: [string, string][];
}

export type Judged =
  | { parts: CapturedPart[]; /** 싣지 못한 날과 까닭이다. */ missing: Record<string, string> }
  | { reason: string };

/** 그려 본 답으로 어느 날에 저장본을 낼지 정한다. 실을 날이 하나도 없으면 까닭만 낸다. */
export function judgePage(days: readonly SnapshotDay[], answers: readonly Rendered[]): Judged {
  const perDay = days.length * 2;
  if (answers.length < perDay + 4 || (answers.length - perDay) % 2 !== 0) return { reason: "끝까지 그리지 않음" };
  const visitors = answers.slice(perDay);
  for (const edge of [0, 1] as const) {
    const base = answers[edge]!;
    const group = visitors.slice((visitors.length / 2) * edge, (visitors.length / 2) * (edge + 1));
    for (const [index, page] of group.entries()) {
      const unfit = unfitReason(page);
      if (unfit !== null) return { reason: unfit };
      if (sameAs(base, page)) continue;
      if (index === 0) return { reason: "그릴 때마다 다름" };
      const country = SNAPSHOT_COUNTRIES[index];
      return { reason: country === undefined ? "쿠키나 언어에 따라 다름" : `나라에 따라 다름 (${country})` };
    }
  }

  const parts: CapturedPart[] = [];
  const missing: Record<string, string> = {};
  for (const [index, day] of days.entries()) {
    const start = answers[index * 2]!;
    const end = answers[index * 2 + 1]!;
    const why = unfitReason(start) ?? unfitReason(end) ?? (sameAs(start, end) ? null : "하루 사이에 바뀜");
    if (why !== null) {
      missing[kstDate(day.from)] = why;
      continue;
    }
    const headers = keptHeaders(start.headers);
    const last = parts.at(-1);
    if (last?.until === day.from && last.body === start.body && JSON.stringify(last.headers) === JSON.stringify(headers)) last.until = day.until;
    else parts.push({ from: day.from, until: day.until, body: start.body, headers });
  }
  return parts.length > 0 ? { parts, missing } : { reason: Object.values(missing)[0] ?? "실을 날이 없음" };
}

export function kstDate(at: number): string {
  return new Date(at + KST_MS).toISOString().slice(0, 10);
}

const STYLESHEET = /<link rel="stylesheet" href="([^"]+)"[^>]*>/g;

/**
 * 화면을 막는 모양 파일을 글 안에 넣은 사본을 만든다. 파일을 기다리지 않아 첫 그림이 빨라진다.
 * 원래 `link` 는 화면에 적용되지 않는 꼴로 남긴다. 지우면 React 가 같은 파일을 다시 걸어 글꼴 선언이 두 벌이 된다.
 * 넣을 것이 없거나 안전하게 넣을 수 없으면 null 이다.
 */
export function withInlineStyles(html: string, readCss: (href: string) => string | null): string | null {
  let failed = false;
  let count = 0;
  const styled = html.replace(STYLESHEET, (tag, href: string) => {
    const css = readCss(href);
    if (css === null || /<\/style|@import/i.test(css)) {
      failed = true;
      return tag;
    }
    count += 1;
    const dir = href.slice(0, href.lastIndexOf("/") + 1);
    // 글 안에서는 상대 주소가 화면 주소를 기준으로 풀린다. 모양 파일의 자리로 바꿔 적는다.
    const text = css.replace(/url\((["']?)(?!["']?(?:data:|https?:|\/|#))/g, (_all, quote: string) => `url(${quote}${dir}`);
    // `data-precedence` 가 없으면 React 가 이 `style` 을 모르는 것으로 보고 화면을 다시 그린다(오류 418).
    return `<style data-precedence="next" data-href="${href}">${text}</style>${tag.replace(/\/?>$/, ' media="print"/>')}`;
  });
  return failed || count === 0 ? null : styled;
}

export interface CapturedPage {
  path: string;
  parts: CapturedPart[];
}

export function stylesheetsOf(pages: readonly CapturedPage[]): string[] {
  const hrefs = pages.flatMap((page) => page.parts.flatMap((part) => [...part.body.matchAll(STYLESHEET)].map((match) => match[1]!)));
  return [...new Set(hrefs)].sort();
}

/** 실을 글로 표와 파일을 만든다. 글이 같으면 파일 하나를 함께 쓴다. */
export function buildTable(
  pages: readonly CapturedPage[],
  meta: Pick<FrontTable, "build" | "key" | "expiresAt" | "hosts" | "switches">,
  readCss: (href: string) => string | null,
): { table: FrontTable; files: Map<string, string> } {
  const files = new Map<string, string>();
  const headers: [string, string][][] = [];
  const add = (text: string) => {
    const name = digest(text);
    files.set(name, text);
    return name;
  };
  const partOf = (part: CapturedPart): SnapshotPart => {
    let index = headers.findIndex((known) => JSON.stringify(known) === JSON.stringify(part.headers));
    if (index === -1) index = headers.push(part.headers) - 1;
    const styled = withInlineStyles(part.body, readCss);
    return { from: part.from, until: part.until, file: add(part.body), styled: styled === null ? null : add(styled), headers: index };
  };
  const table = Object.fromEntries(pages.map((page) => [page.path, page.parts.map(partOf)]));
  return { table: { state: "on", ...meta, headers, pages: table }, files };
}
