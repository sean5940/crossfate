/**
 * 사람이 한 일 한 줄을 만드는 모듈이다. 서버 액션(deed.ts)과 Worker(landing-fetch.ts)가 함께 쓴다.
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { isProductionHost } from "../../lib/hostPolicy.ts";
import { landingPointFor, pathGroupOf } from "../../lib/traffic/landing-classify.ts";
import { isVerifiedBot, LANDING_SKIP_HEADERS } from "./decide.ts";
import { opensNextPage } from "./follow.ts";
import { sentByMachine } from "./hidden-bot.ts";
import { type Deed, deedPointFor, isOwnDevice, VISIT_BLOB_FIELDS, type VisitPoint, type VisitRequest } from "./visit.ts";

/** 그 일을 처음 하는 화면이다. 신년 결과 화면은 같은 입력으로 다시 셈하므로 넣지 않는다. null 이면 우리 화면 어디서든 센다. */
const DEED_PAGES: Readonly<Record<Deed, readonly string[] | null>> = {
  newyear_result: ["/newyear", "/newyear/tojeong"],
  ddi_read: null,
};

/** 띠 하나의 운세 화면이다. */
const DDI_PAGE = /^\/newyear\/ddi\/[a-z]+$/;

/** 언어 접두어를 뗀 화면 길이다. */
function pageOf(pathname: string): string {
  const { locale } = pathGroupOf(pathname);
  return pathname.startsWith(`/${locale}/`) ? pathname.slice(locale.length + 1) : pathname;
}

/** 적을 줄이다. `request.url` 은 누른 화면의 주소다. 방문 기록이 빼는 것(시험 서버, 봇, 우리 점검, 운영자 기기)은 여기서도 뺀다. */
export function deedPointOf(deed: Deed, request: VisitRequest): VisitPoint | null {
  const url = new URL(request.url);
  if (!isProductionHost(url.hostname) || isVerifiedBot(request) || sentByMachine(request)) return null;
  if (LANDING_SKIP_HEADERS.some((name) => request.headers.has(name)) || isOwnDevice(request.headers.get("cookie"))) return null;

  const pages = DEED_PAGES[deed];
  if (pages !== null && !pages.includes(pageOf(url.pathname))) return null;
  return deedPointFor(request, landingPointFor(url, null), deed);
}

/**
 * 포트원이 알려 온 막힌 결제 한 줄이다. 손님의 요청이 아니라서 나라·기기·광고 표지 칸은 빈다.
 * 길 칸에는 화면 대신 무엇을 사다 어느 오류 코드로 막혔는지 적는다. 결제 번호와 이름은 적지 않는다.
 */
export function refusedPointOf(product: string, code: string): VisitPoint {
  const blank = Object.fromEntries(VISIT_BLOB_FIELDS.map((field) => [field, ""])) as VisitPoint;
  return { ...blank, kind: "deed", why: "pay_refused", path: `/pay/${product}/${code}` };
}

/**
 * 우리 화면에서 눌러 띠 하나의 운세를 연 요청이면 그 줄을 낸다. 이 링크들은 미리 받지 않아 눌러야만 요청이 온다.
 * 어느 띠인지는 적지 않는다.
 */
export function openedPointOf(request: Request): VisitPoint | null {
  const { headers, method } = request;
  const page = pageOf(new URL(request.url).pathname);
  if (method !== "GET" || !DDI_PAGE.test(page)) return null;
  const movesInPage = headers.has("rsc") && !headers.has("next-router-prefetch");
  const from = headers.get("referer");
  if (from === null || !URL.canParse(from) || !(movesInPage || opensNextPage(request))) return null;
  // 같은 띠를 다시 받은 것이나 언어만 바꾼 것은 새로 읽은 것이 아니다.
  if (pageOf(new URL(from).pathname) === page) return null;
  return deedPointOf("ddi_read", { url: from, headers, cf: (request as { cf?: unknown }).cf });
}
