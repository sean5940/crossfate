/**
 * 저장하지 않는 일을 사람이 몇 번 했는지 센다. 신년 운세는 입력도 결과도 남기지 않아(ADR-0077 6절) D1 로는 셀 수 없다.
 * 방문 기록과 같은 표에 횟수만 적는다. 입력한 값과 결과는 이 모듈에 넘기지 않는다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";

import { isProductionHost } from "@/lib/hostPolicy";
import { landingPointFor } from "@/lib/traffic/landing-classify";

import { isVerifiedBot, LANDING_SKIP_HEADERS } from "./decide";
import { landingModeOf, type LandingSink } from "./landing-fetch";
import { type Deed, deedPointFor, isOwnDevice, type VisitPoint, type VisitRequest, writeVisit } from "./visit";

/** 그 일을 처음 하는 화면이다. 결과 화면은 같은 입력으로 다시 셈하므로 넣지 않는다. */
const DEED_PAGES: Readonly<Record<Deed, readonly string[]>> = {
  newyear_result: ["/newyear", "/newyear/tojeong"],
};

/** 적을 줄이다. `request.url` 은 누른 화면의 주소다. 방문 기록이 빼는 것(시험 서버, 봇, 우리 점검, 운영자 기기)은 여기서도 뺀다. */
export function deedPointOf(deed: Deed, request: VisitRequest): VisitPoint | null {
  const url = new URL(request.url);
  if (!isProductionHost(url.hostname) || isVerifiedBot(request)) return null;
  if (LANDING_SKIP_HEADERS.some((name) => request.headers.has(name)) || isOwnDevice(request.headers.get("cookie"))) return null;

  const landing = landingPointFor(url, null);
  const page = url.pathname.startsWith(`/${landing.locale}/`) ? url.pathname.slice(landing.locale.length + 1) : url.pathname;
  return DEED_PAGES[deed].includes(page) ? deedPointFor(request, landing, deed) : null;
}

/** 서버 액션이 부른다. Worker 밖(로컬 `next dev`·시험)에는 적을 곳이 없다. 세지 못해도 던지지 않는다. */
export async function noteDeed(deed: Deed): Promise<void> {
  try {
    const { env, cf } = getCloudflareContext() as unknown as { env: { VISIT?: LandingSink; LANDING_MODE?: string }; cf?: unknown };
    if (env.VISIT === undefined || landingModeOf(env.LANDING_MODE) !== "prod") return;
    const given = await headers();
    const page = given.get("referer");
    const point = page === null ? null : deedPointOf(deed, { url: page, headers: given, cf });
    if (point !== null) writeVisit(point, env.VISIT);
  } catch {
    // 횟수 하나를 덜 셀 뿐이다.
  }
}
