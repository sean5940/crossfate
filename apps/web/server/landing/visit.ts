/**
 * 착지 한 건마다 사람인지 이름을 숨긴 봇인지 Analytics Engine 에 한 줄 적는 모듈이다. 사람이 한 일(deed.ts)도 같은 표에 적는다.
 * IP, 쿠키 값, User-Agent 원문, 망 번호와 망 이름, 아이디는 적지 않는다. 방문자를 구별하지 않는다.
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import type { LandingPoint } from "../../lib/traffic/landing-classify.ts";
import { crawlPathOf } from "./crawl.ts";
import type { HiddenBotReason } from "./hidden-bot.ts";
import type { LandingSink } from "./landing-fetch.ts";

export const VISIT_DATASET_BINDING = "VISIT";
export const VISIT_DATASET_NAME = "crossfate_visit";
/** 방문자 대시보드가 이 차례로 읽는다. 바꾸지 않는다. */
export const VISIT_BLOB_FIELDS = [
  "kind",
  "why",
  "src_class",
  "path_group",
  "locale",
  "path",
  "ref_host",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "country",
  "device",
] as const;

export type VisitPoint = Readonly<Record<(typeof VISIT_BLOB_FIELDS)[number], string>>;

/** 줄을 만드는 데 읽는 것만 적은 요청이다. `cf` 는 Cloudflare 가 붙인다. */
export type VisitRequest = Pick<Request, "url"> & { headers: Pick<Headers, "get" | "has">; cf?: unknown };

/**
 * 사람이 한 일 가운데 D1 에 줄이 남지 않는 것이다. 이름은 기록에 그대로 남으므로 바꾸지 않는다.
 * `newyear_result` 는 신년 운세 결과를 본 것, `ddi_read` 는 띠 하나의 운세를 골라 연 것이다.
 * 막힌 결제(`pay_refused`)는 손님이 누른 화면을 몰라서 여기 없다. `refusedPointOf`(deed-point.ts)가 줄을 만든다.
 */
export type Deed = "newyear_result" | "ddi_read";

/** 운영자가 자기 기기를 방문 수에서 빼려고 `/api/visit/mine` 에서 받는 쿠키다. 손님에게는 주지 않는다. */
export const OWN_DEVICE_COOKIE = "visit_mine";

export function isOwnDevice(cookieHeader: string | null): boolean {
  return (cookieHeader ?? "").split(";").some((pair) => pair.trim() === `${OWN_DEVICE_COOKIE}=1`);
}

/** 기기 이름은 남기지 않고 둘로만 나눈다. 안드로이드도 `Linux` 를 적으므로 휴대폰을 먼저 본다. */
export function deviceOf(userAgent: string): "phone" | "computer" | "" {
  if (/iPhone|iPad|iPod|Android/.test(userAgent)) return "phone";
  if (/Windows NT|Macintosh|X11|CrOS/.test(userAgent)) return "computer";
  return "";
}

/** 까닭이 null 이면 사람이다. 출처·언어·표시는 착지에서 정한 값을 그대로 쓴다. */
export function visitPointFor(request: VisitRequest, landing: LandingPoint, why: HiddenBotReason | null): VisitPoint {
  const country = (request.cf as { country?: unknown } | undefined)?.country;
  return {
    kind: why === null ? "person" : "hidden_bot",
    why: why ?? "",
    src_class: landing.src_class,
    path_group: landing.path_group,
    locale: landing.locale,
    path: crawlPathOf(new URL(request.url).pathname, landing.locale),
    ref_host: landing.ref_host,
    utm_source: landing.utm_source,
    utm_medium: landing.utm_medium,
    utm_campaign: landing.utm_campaign,
    country: typeof country === "string" && /^[A-Z0-9]{2}$/.test(country) ? country : "",
    device: deviceOf(request.headers.get("user-agent") ?? ""),
  };
}

/** 한 일 한 줄이다. 까닭 칸에 무엇을 했는지 적는다. 우리 화면에서 누른 것이라 들어온 길은 광고 표지로만 안다. */
export function deedPointFor(request: VisitRequest, landing: LandingPoint, deed: Deed): VisitPoint {
  return { ...visitPointFor(request, landing, null), kind: "deed", why: deed };
}

/**
 * 화면에서 뒤따른 요청을 그 화면을 내준 쪽이 못 봤다는 한 줄이다. 다른 접속 지점으로 왔거나 지켜보기가 끝난 뒤에 왔다. 화면을 내준 쪽은 `page_only` 로 적는다.
 * 대시보드가 화면·언어·광고 표지·나라·기기와 때를 견줘 그 줄을 사람으로 옮긴다. `request.url` 은 떠나온 화면의 주소다.
 */
export function elsewherePointFor(request: VisitRequest, landing: LandingPoint): VisitPoint {
  return { ...visitPointFor(request, landing, null), kind: "followed", why: "elsewhere" };
}

/** 쓰기가 던지면 그대로 던지므로 부르는 쪽이 잡는다. */
export function writeVisit(point: VisitPoint, dataset: LandingSink): void {
  dataset.writeDataPoint({ blobs: VISIT_BLOB_FIELDS.map((field) => point[field]), indexes: [point.kind], doubles: [] });
}
