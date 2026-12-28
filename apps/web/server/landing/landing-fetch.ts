/**
 * OpenNext 처리기를 감싸 착지 요청을 Analytics Engine 에 기록하는 모듈이다 (ADR-0034 6절).
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { isProductionHost } from "../../lib/hostPolicy.ts";
import { type LandingPoint, landingPointFor, toDataPoint } from "../../lib/traffic/landing-classify.ts";
import { isVerifiedBot, LANDING_SKIP_HEADERS, landingDecision } from "./decide.ts";
import { openedPointOf } from "./deed-point.ts";
import { cacheFollowStore, type FollowStore, markFollowed, markOpened, opensNextPage, pageMarkOf, sourcePagesOf, wasFollowed } from "./follow.ts";
import { hiddenBotReasonOf } from "./hidden-bot.ts";
import { elsewherePointFor, isOwnDevice, visitPointFor, writeVisit } from "./visit.ts";

export const LANDING_DATASET_BINDING = "LANDING";
export const LANDING_DATASET_NAME = "crossfate_landing";
export const LANDING_MODE_ENV = "LANDING_MODE";

export type LandingMode = "prod" | "capture" | "off";

/** undefined 와 빈 문자열은 prod, 모르는 값은 off 다. */
export function landingModeOf(value: string | undefined): LandingMode {
  if (value === undefined || value === "" || value === "prod") return "prod";
  if (value === "capture") return "capture";
  return "off";
}

/** Analytics Engine 바인딩과 같은 꼴이다. */
export interface LandingSink {
  writeDataPoint(point: { blobs?: string[]; indexes?: string[]; doubles?: number[] }): void;
}

export interface LandingDeps {
  dataset: LandingSink | null;
  /** 사람과 숨은 봇을 가른 방문 기록이다(visit.ts). prod 모드에서만 쓴다. */
  visits?: LandingSink | null;
  /** 뒤따른 요청의 표시를 두는 곳이다(follow.ts). 없으면 확인할 길이 없어 사람으로 적지 않는다. */
  follow?: FollowStore | null;
  mode: LandingMode;
  isLandingHost(host: string): boolean;
  log(line: string): void;
  /** 응답을 보낸 뒤에도 끝까지 돌 일을 넘긴다. */
  waitUntil(promise: Promise<unknown>): void;
  wait(ms: number): Promise<void>;
}

/** 요청 값은 줄에 싣지 않는다. 로그도 던질 수 있어 감싼다. */
function logFailure(deps: LandingDeps, line: string): void {
  try {
    deps.log(line);
  } catch {
    // 기록 실패가 응답을 막아서는 안 된다.
  }
}

/** 우리 화면이 떠 있어야 나오는 요청이다. 미리 받기와 화면 안 이동, 링크를 눌러 통째로 연 것, 폼 제출이 든다. */
function comesFromPage(request: Request): boolean {
  if (request.method === "POST") return request.headers.has("next-action");
  return request.method === "GET" && (request.headers.has("rsc") || opensNextPage(request));
}

/**
 * 우리 화면에서 나온 요청이면 떠나온 화면에 표시를 둔다. 이 지점이 그 화면을 지켜보고 있지 않으면 그 사실도 한 줄 적는다.
 * 동기로 돌고 던지지 않는다.
 * 앞단도 뒤로 넘기는 요청에 부른다. 두 Worker 가 기본 캐시를 함께 쓰는지 확인하지 못해 저마다 둔다.
 */
export function noteFollowed(request: Request, deps: LandingDeps): void {
  const store = deps.follow ?? null;
  const visits = deps.visits ?? null;
  if (deps.mode !== "prod" || visits === null || store === null) return;
  try {
    if (!comesFromPage(request)) return;
    if (!deps.isLandingHost(new URL(request.url).hostname) || isVerifiedBot(request)) return;
    if (LANDING_SKIP_HEADERS.some((name) => request.headers.has(name)) || isOwnDevice(request.headers.get("cookie"))) return;
    for (const { url, mark } of sourcePagesOf(request)) {
      const point = elsewherePointFor({ url, headers: request.headers, cf: (request as { cf?: unknown }).cf }, landingPointFor(new URL(url), null));
      const note = async (): Promise<void> => {
        if (await markFollowed(store, mark)) writeVisit(point, visits);
      };
      deps.waitUntil(note().catch(() => undefined));
    }
  } catch {
    // 표시를 못 두면 그 방문을 덜 셀 뿐이다.
  }
}

/**
 * 우리 화면에서 눌러 연 것 가운데 따로 세는 일을 적는다. 화면이 나온 뒤에만 센다. 던지지 않는다.
 * 앞단은 뒤로 넘기는 요청에 부르지 않는다. 함께 적으면 두 번 센다.
 */
function recordOpened(request: Request, response: Response, deps: LandingDeps): void {
  const visits = deps.visits ?? null;
  if (deps.mode !== "prod" || visits === null || !response.ok) return;
  try {
    const point = openedPointOf(request);
    if (point !== null) writeVisit(point, visits);
  } catch {
    logFailure(deps, "visit_write_failed");
  }
}

/** 데이터를 아끼는 브라우저다. 메뉴가 미리 받지 않아(lib/page-settled.ts) 뒤따르는 요청이 없다. */
function savesData(request: Request): boolean {
  return request.headers.get("save-data")?.trim().toLowerCase() === "on";
}

/**
 * 한 방문에 한 줄만 적는다. 머리글로 봇임이 드러나면 바로 적고 나머지는 뒤따른 요청을 기다려 적는다.
 * 기다린 뒤에는 `request` 를 읽지 않게 두 줄을 미리 만든다.
 * 새로 고치거나 뒤로 가서 다시 연 화면은 적지 않는다. 브라우저가 처음 들어올 때의 앞 주소를 다시 보내서 여기까지 온다.
 */
function recordVisit(request: Request, landing: LandingPoint, visits: LandingSink, deps: LandingDeps): void {
  if (isOwnDevice(request.headers.get("cookie"))) return;
  const store = deps.follow ?? null;
  const watch = (mark: Promise<string>): void => {
    if (store !== null) deps.waitUntil(markOpened(store, mark).catch(() => undefined));
  };
  if (opensNextPage(request)) return watch(pageMarkOf(request));
  const why = hiddenBotReasonOf(request);
  if (why !== null || savesData(request)) return writeVisit(visitPointFor(request, landing, why), visits);

  const person = visitPointFor(request, landing, null);
  const pageOnly = visitPointFor(request, landing, "page_only");
  if (store === null) return writeVisit(pageOnly, visits);

  const mark = pageMarkOf(request);
  watch(mark);
  const settle = async (): Promise<void> => {
    let followed = false;
    try {
      followed = await wasFollowed(store, mark, deps.wait);
    } catch {
      logFailure(deps, "visit_follow_failed");
    }
    try {
      writeVisit(followed ? person : pageOnly, visits);
    } catch {
      logFailure(deps, "visit_write_failed");
    }
  };
  deps.waitUntil(settle());
}

/**
 * 동기로 돌고 던지지 않는다. capture 모드는 `landing_point ` 뒤에 일곱 칸 JSON 을 로그로 남긴다.
 * 착지와 방문은 한 번 정한 판정을 나눠 쓴다. 한쪽 쓰기가 실패해도 다른 쪽은 쓴다.
 */
export function recordLanding(request: Request, response: Response, deps: LandingDeps): void {
  const visits = deps.visits ?? null;
  let point: LandingPoint | null = null;
  try {
    if (deps.mode === "off") return;
    if (deps.mode === "prod" && deps.dataset === null && visits === null) return;

    const decision = landingDecision(request, response, {
      checkHost: deps.mode === "prod",
      isLandingHost: deps.isLandingHost,
    });
    if (!decision.record) return;

    point = landingPointFor(new URL(request.url), request.headers.get("referer"));
    if (deps.mode === "capture") {
      deps.log(`landing_point ${JSON.stringify(point)}`);
      return;
    }
    deps.dataset?.writeDataPoint(toDataPoint(point));
  } catch {
    logFailure(deps, "landing_write_failed");
  }

  if (deps.mode !== "prod" || point === null || visits === null) return;
  try {
    recordVisit(request, point, visits, deps);
  } catch {
    logFailure(deps, "visit_write_failed");
  }
}

type LandingCtx = { waitUntil(p: Promise<unknown>): void };
type LandingEnv = { LANDING?: LandingSink; VISIT?: LandingSink; LANDING_MODE?: string };

export type FetchHandler<E> = (request: Request, env: E, ctx: LandingCtx) => Promise<Response>;

export function landingDepsOf(env: LandingEnv, ctx: LandingCtx, overrides?: Partial<LandingDeps>): LandingDeps {
  return {
    dataset: overrides?.dataset !== undefined ? overrides.dataset : (env.LANDING ?? null),
    visits: overrides?.visits !== undefined ? overrides.visits : (env.VISIT ?? null),
    follow: overrides?.follow !== undefined ? overrides.follow : cacheFollowStore(),
    mode: overrides?.mode ?? landingModeOf(env.LANDING_MODE),
    isLandingHost: overrides?.isLandingHost ?? isProductionHost,
    log: overrides?.log ?? ((line) => console.log(line)),
    waitUntil: overrides?.waitUntil ?? ((promise) => ctx.waitUntil(promise)),
    wait: overrides?.wait ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms))),
  };
}

/** 안쪽 처리기의 응답을 같은 객체로 돌려준다. */
export function withLanding<E extends LandingEnv>(inner: FetchHandler<E>, overrides?: Partial<LandingDeps>): FetchHandler<E> {
  let modeInvalidLogged = false;

  return async (request, env, ctx) => {
    const deps = landingDepsOf(env, ctx, overrides);
    // 응답을 만드는 데 걸리는 시간만큼 표시가 늦어지지 않게 먼저 시작한다.
    noteFollowed(request, deps);
    const response = await inner(request, env, ctx);

    if (overrides?.mode === undefined && !modeInvalidLogged) {
      const raw = env.LANDING_MODE;
      if (landingModeOf(raw) === "off" && raw !== "off") {
        modeInvalidLogged = true;
        try {
          deps.log("landing_mode_invalid");
        } catch {
          // 로그 실패가 응답을 막아서는 안 된다.
        }
      }
    }

    recordLanding(request, response, deps);
    recordOpened(request, response, deps);
    return response;
  };
}
