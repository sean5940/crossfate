/**
 * 저장하지 않는 일을 사람이 몇 번 했는지 센다. 신년 운세는 입력도 결과도 남기지 않아(ADR-0077 6절) D1 로는 셀 수 없다.
 * 방문 기록과 같은 표에 횟수만 적는다. 입력한 값과 결과는 이 모듈에 넘기지 않는다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";

import { deedPointOf } from "./deed-point";
import { landingModeOf, type LandingSink } from "./landing-fetch";
import { type Deed, writeVisit } from "./visit";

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
