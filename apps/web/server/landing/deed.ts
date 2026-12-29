/**
 * 저장하지 않는 일을 사람이 몇 번 했는지 센다. 신년 운세는 입력도 결과도 남기지 않아(ADR-0077 6절) D1 로는 셀 수 없다.
 * 방문 기록과 같은 표에 횟수만 적는다. 입력한 값과 결과는 이 모듈에 넘기지 않는다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";

import { deedPointOf, refusedPointOf } from "./deed-point";
import { landingModeOf, type LandingSink } from "./landing-fetch";
import { type Deed, writeVisit } from "./visit";

/** 적을 곳과 요청의 접속 정보다. Worker 밖(로컬 `next dev`·시험)이면 던지고, 운영이 아니거나 기록을 껐으면 null 이다. */
function visitBook(): { visits: LandingSink; cf: unknown } | null {
  const { env, cf } = getCloudflareContext() as unknown as { env: { VISIT?: LandingSink; LANDING_MODE?: string }; cf?: unknown };
  return env.VISIT === undefined || landingModeOf(env.LANDING_MODE) !== "prod" ? null : { visits: env.VISIT, cf };
}

/** 서버 액션이 부른다. 세지 못해도 던지지 않는다. */
export async function noteDeed(deed: Deed): Promise<void> {
  try {
    const book = visitBook();
    if (book === null) return;
    const given = await headers();
    const page = given.get("referer");
    const point = page === null ? null : deedPointOf(deed, { url: page, headers: given, cf: book.cf });
    if (point !== null) writeVisit(point, book.visits);
  } catch {
    // 횟수 하나를 덜 셀 뿐이다.
  }
}

/** 결제 웹훅이 부른다. 막힌 결제 하나를 센다. 세지 못해도 던지지 않는다. */
export function notePayRefused(product: string, code: string): void {
  try {
    const book = visitBook();
    if (book !== null) writeVisit(refusedPointOf(product, code), book.visits);
  } catch {
    // 횟수 하나를 덜 셀 뿐이다.
  }
}
