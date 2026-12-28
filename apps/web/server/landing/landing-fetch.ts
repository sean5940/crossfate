/**
 * OpenNext 처리기를 감싸 착지 요청을 Analytics Engine 에 기록하는 모듈이다 (ADR-0034 6절).
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { isProductionHost } from "../../lib/hostPolicy.ts";
import { type LandingPoint, landingPointFor, toDataPoint } from "../../lib/traffic/landing-classify.ts";
import { landingDecision } from "./decide.ts";
import { writeVisit } from "./visit.ts";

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
  mode: LandingMode;
  isLandingHost(host: string): boolean;
  log(line: string): void;
}

/** 요청 값은 줄에 싣지 않는다. 로그도 던질 수 있어 감싼다. */
function logFailure(deps: LandingDeps, line: string): void {
  try {
    deps.log(line);
  } catch {
    // 기록 실패가 응답을 막아서는 안 된다.
  }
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
    writeVisit(request, point, visits);
  } catch {
    logFailure(deps, "visit_write_failed");
  }
}

export type FetchHandler<E> = (
  request: Request,
  env: E,
  ctx: { waitUntil(p: Promise<unknown>): void },
) => Promise<Response>;

/** 안쪽 처리기의 응답을 같은 객체로 돌려준다. */
export function withLanding<E extends { LANDING?: LandingSink; VISIT?: LandingSink; LANDING_MODE?: string }>(
  inner: FetchHandler<E>,
  overrides?: Partial<LandingDeps>,
): FetchHandler<E> {
  let modeInvalidLogged = false;

  return async (request, env, ctx) => {
    const response = await inner(request, env, ctx);
    const log = overrides?.log ?? ((line: string) => console.log(line));

    if (overrides?.mode === undefined && !modeInvalidLogged) {
      const raw = env.LANDING_MODE;
      if (landingModeOf(raw) === "off" && raw !== "off") {
        modeInvalidLogged = true;
        try {
          log("landing_mode_invalid");
        } catch {
          // 로그 실패가 응답을 막아서는 안 된다.
        }
      }
    }

    recordLanding(request, response, {
      dataset: overrides?.dataset !== undefined ? overrides.dataset : (env.LANDING ?? null),
      visits: overrides?.visits !== undefined ? overrides.visits : (env.VISIT ?? null),
      mode: overrides?.mode ?? landingModeOf(env.LANDING_MODE),
      isLandingHost: overrides?.isLandingHost ?? isProductionHost,
      log,
    });
    return response;
  };
}
