/**
 * 뒤(`crossfate`) 앞에 서서 저장해 둔 화면만 바로 내는 작은 서버다.
 *
 * `off` 면 받은 요청을 그대로 넘긴다. `on` 이면 막는 나라 안내, 언어 이동, 옛 산통 주소 이동, 저장본을 스스로 내고
 * 나머지는 넘긴다. 판정은 뒤와 같은 함수를 쓴다. 비밀값을 갖지 않는다.
 * 착지와 로봇 기록은 답한 쪽이 적는다. 넘긴 요청은 뒤가 적으므로 여기서 적지 않는다.
 *
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { decideEntry, withLocaleOutcome } from "../lib/geo/entry-gate";
import { noindexOffProduction } from "../lib/hostPolicy";
import { recordCrawl } from "../server/landing/crawl";
import { landingDepsOf, type LandingSink, noteFollowed, withLanding } from "../server/landing/landing-fetch";
import { santongRedirects } from "../server/omikuji/santong-redirects";
import { cookiesAllowed, passReasonOf, queryAllowed, type PassReason } from "./rules";
import { partAt, snapshotAssetPath, type FrontTable, type SnapshotPart } from "./table";

export const FRONT_HEADER = "x-crossfate-front";
export const FRONT_ERROR_HEADER = "x-crossfate-front-error";
export const WAKE_USER_AGENT = "crossfate-wake";
const WAKE_INTERVAL_MS = 60_000;

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

export interface FrontEnv {
  BACK: Fetcher;
  /** 저장본을 싣지 않은 판(`off`)에는 없다. */
  ASSETS?: Fetcher;
  LANDING?: LandingSink;
  VISIT?: LandingSink;
  CRAWL?: LandingSink;
}

export interface FrontCtx {
  waitUntil(promise: Promise<unknown>): void;
}

type CfRequest = Request & { cf?: { country?: string } };

/** 받은 응답에 머리글 하나만 더한다. 본문은 읽지 않고 흘려보낸다. */
function marked(response: Response, value: string): Response {
  const result = new Response(response.body, response);
  result.headers.set(FRONT_HEADER, value);
  return result;
}

export function createFront(table: FrontTable, now: () => number = Date.now) {
  // 인스턴스가 살아 있는 동안만 기억한다.
  let stopped = false;
  let wokeAt = Number.NEGATIVE_INFINITY;

  /** 받은 요청 객체를 그대로 준다. 새로 만들면 나라와 이동 처리가 달라질 수 있다. */
  async function pass(request: Request, env: FrontEnv, value: string): Promise<Response> {
    try {
      return marked(await env.BACK.fetch(request), value);
    } catch {
      // 다시 부르지 않는다. 결제 같은 요청이 두 번 갈 수 있다.
      console.error("front_back_failed");
      return new Response(null, {
        status: 502,
        headers: { [FRONT_HEADER]: value, [FRONT_ERROR_HEADER]: "1", "cache-control": "no-store" },
      });
    }
  }

  /** 뒤를 깨우면서 열쇠를 함께 본다. 손님의 머리글은 옮기지 않는다. */
  async function wake(origin: string, env: FrontEnv): Promise<void> {
    const at = now();
    if (at - wokeAt < WAKE_INTERVAL_MS) return;
    wokeAt = at;
    try {
      const response = await env.BACK.fetch(new Request(`${origin}/api/snap-key`, { headers: { "user-agent": WAKE_USER_AGENT } }));
      const body = (await response.json().catch(() => null)) as { build?: unknown; key?: unknown } | null;
      if (body?.key === table.key && body.build === table.build) return;
      stopped = true;
      console.warn("front_key_mismatch");
    } catch {
      // 뒤에 닿지 못한 것만으로는 저장본이 낡았다고 볼 수 없다.
      console.warn("front_wake_failed");
    }
  }

  async function snapshot(request: Request, url: URL, page: SnapshotPart, env: FrontEnv, ctx: FrontCtx): Promise<Response | null> {
    // 링크 미리보기 로봇에는 원래 글을 준다. 모양이 앞에 길게 오면 제목을 못 읽는 로봇이 있을 수 있다.
    const file = page.styled !== null && request.headers.get("sec-fetch-dest") === "document" ? page.styled : page.file;
    const asset = await env.ASSETS?.fetch(new Request(new URL(snapshotAssetPath(file), url)));
    if (!asset || asset.status !== 200 || asset.body === null) return null;
    const { readable, writable } = new TransformStream();
    // 응답을 먼저 만든다. 여기서 던지면 아무도 읽지 않을 글을 흘려보내지 않고 뒤로 넘긴다.
    const response = new Response(readable, { status: 200, headers: table.headers[page.headers]!.map(([name, value]): [string, string] => [name, value]) });
    // 화면을 다 보낸 뒤에 깨운다. 손님이 중간에 떠났으면 깨우지 않는다.
    ctx.waitUntil(asset.body.pipeTo(writable).then(() => wake(url.origin, env), () => undefined));
    return response;
  }

  /** 스스로 답하면 응답을, 뒤로 넘겨야 하면 까닭을 돌려준다. */
  async function answer(request: CfRequest, env: FrontEnv, ctx: FrontCtx): Promise<Response | PassReason> {
    const url = new URL(request.url);
    const reason = passReasonOf(request, url, table, now(), stopped);
    if (reason !== null) return reason;

    const decision = decideEntry(request, request.cf?.country, table.switches);
    const finish = (response: Response, value: string): Response => {
      recordCrawl(request, response, env.CRAWL ?? null);
      return marked(noindexOffProduction(request.url, response), value);
    };
    if (decision.kind === "respond") return finish(decision.response, decision.response.status === 451 ? "block" : "move");

    const moved = santongRedirects().find((rule) => rule.source === url.pathname);
    if (moved) {
      const response = new Response(null, { status: 308, headers: { location: `${moved.destination}${url.search}` } });
      return finish(withLocaleOutcome(response, decision), "move");
    }

    if (!Object.hasOwn(table.pages, url.pathname)) return "page";
    const part = partAt(table.pages[url.pathname]!, now());
    if (part === null) return "day";
    if (!queryAllowed(url.searchParams)) return "query";
    if (!cookiesAllowed(request.headers.get("cookie"))) return "cookie";
    const stored = await snapshot(request, url, part, env, ctx);
    if (stored === null) return "asset";
    // 뒤의 worker.ts 와 같은 차례다: 착지 기록 -> 언어 쿠키와 신호 -> 로봇 기록 -> 색인 막기.
    const landed = await withLanding<FrontEnv>(async () => stored)(decision.request, env, ctx);
    return finish(withLocaleOutcome(landed, decision), "hit");
  }

  return {
    async fetch(request: CfRequest, env: FrontEnv, ctx: FrontCtx): Promise<Response> {
      if (table.state !== "on") return pass(request, env, "off");
      let result: Response | PassReason;
      try {
        result = await answer(request, env, ctx);
      } catch {
        console.error("front_answer_failed");
        result = "error";
      }
      if (typeof result !== "string") return result;
      // 저장본을 앞단이 냈으면 그 방문도 앞단이 적는다. 그래서 뒤로 넘기는 요청에도 표시를 둔다.
      // 앞단에 걸린 길로 온 것만 여기를 지난다. `*` 없는 길은 `?_rsc=` 가 붙으면 걸리지 않아 뒤로 바로 간다.
      noteFollowed(request, landingDepsOf(env, ctx));
      return pass(request, env, `skip:${result}`);
    },
  };
}
