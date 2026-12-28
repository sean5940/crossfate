/**
 * 착지 한 건마다 사람인지 이름을 숨긴 봇인지 Analytics Engine 에 한 줄 적는 모듈이다.
 * IP, 쿠키 값, User-Agent 원문, 망 번호와 망 이름, 아이디는 적지 않는다. 방문자를 구별하지 않는다.
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import type { LandingPoint } from "../../lib/traffic/landing-classify.ts";
import { crawlPathOf } from "./crawl.ts";
import { hiddenBotReasonOf } from "./hidden-bot.ts";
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

/** 출처·언어·표시는 착지에서 정한 값을 그대로 쓴다. */
export function visitPointFor(request: Request, landing: LandingPoint): VisitPoint {
  const why = hiddenBotReasonOf(request);
  const country = (request as { cf?: { country?: unknown } }).cf?.country;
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

/** 착지로 적기로 한 요청만 받는다. 쓰기가 던지면 그대로 던지므로 부르는 쪽이 잡는다. */
export function writeVisit(request: Request, landing: LandingPoint, dataset: LandingSink): void {
  if (isOwnDevice(request.headers.get("cookie"))) return;
  const point = visitPointFor(request, landing);
  dataset.writeDataPoint({ blobs: VISIT_BLOB_FIELDS.map((field) => point[field]), indexes: [point.kind], doubles: [] });
}
