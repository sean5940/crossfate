/**
 * Cloudflare Worker 진입점.
 *
 * OpenNext 가 만든 처리기 앞에서 접속한 나라만 본다. 막는 나라면 Next 를 거치지
 * 않고 안내 화면을 돌려준다. 정적 자산(그림·도시 목록)은 Worker 앞에서 나가므로
 * 여기까지 오지 않는다(그래서 개발 서버의 정적 자산 응답에는 색인 막기 헤더가 붙지 않는다).
 *
 * 매일 한 번 도는 예약 작업(wrangler.jsonc 의 triggers.crons)이 보관 기간이 지난
 * 결과와 구매 기록과 뽑기 기록을 지운다. 1,000원 소원지도 포트원에 다시 묻고 지운다.
 *
 * `.open-next/worker.js` 는 빌드 때 생긴다. 그래서 이 파일은 tsconfig 에서 빼 두고
 * wrangler 가 번들할 때만 읽는다.
 */

import { default as handler } from "./.open-next/worker.js";

import type { D1Database } from "./lib/db/d1";
import { runDailyCleanup } from "./lib/db/daily-cleanup";
import { decideEntryWithRelay, withLocaleOutcome, type EntryGateEnv } from "./lib/geo/entry-gate";
import { noindexOffProduction } from "./lib/hostPolicy";
import type { PaymentEnv } from "./lib/payment/config";
import { recordCrawl } from "./server/landing/crawl";
import { type LandingSink, withLanding } from "./server/landing/landing-fetch";

type CfRequest = Request & { cf?: { country?: string } };
type WorkerEnv = EntryGateEnv & { LANDING?: LandingSink; VISIT?: LandingSink; CRAWL?: LandingSink; LANDING_MODE?: string };
type WorkerCtx = { waitUntil(p: Promise<unknown>): void };

// Next 로 넘기는 요청만 착지 기록 대상이다. 막는 나라 안내 응답은 감싸지 않는다.
const fetchWithLanding = withLanding<WorkerEnv>((request, env, ctx) => handler.fetch(request, env, ctx));

const worker = {
  async fetch(request: CfRequest, env: WorkerEnv, ctx: WorkerCtx) {
    // 막는 나라 -> 나라 헤더 -> 언어 판정 순서는 entry-gate 가 정한다. 서버 액션 redirect 뒤 Next 의 내부 요청은
    // 서명된 나라 머리로 처음 요청과 같은 나라를 쓴다(access-country-relay.ts).
    const decision = await decideEntryWithRelay(request, request.cf?.country, env);
    const answered =
      decision.kind === "respond" ? decision.response : await fetchWithLanding(decision.request, env, ctx);
    const response = withLocaleOutcome(answered, decision);
    recordCrawl(request, response, env.CRAWL ?? null);
    // 개발 서버와 버전 미리보기 주소는 검색에 잡히지 않게 한다.
    return noindexOffProduction(request.url, response);
  },

  async scheduled(_event: unknown, env: { DB: D1Database } & PaymentEnv) {
    await runDailyCleanup(env.DB, new Date(), env);
  },
};

export default worker;
