/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-2 가 채우는 스텁 */
/**
 * OpenNext 처리기를 감싸 착지 요청을 Analytics Engine 에 기록하는 모듈이다 (ADR-0034 6절).
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 *
 * 지금은 스텁이라 아무것도 기록하지 않고 안쪽 처리기를 그대로 부른다.
 */

export const LANDING_DATASET_BINDING = "LANDING";
export const LANDING_DATASET_NAME = "crossfate_landing";
export const LANDING_MODE_ENV = "LANDING_MODE";

export type LandingMode = "prod" | "capture" | "off";

/** undefined 와 빈 문자열은 prod, 모르는 값은 off 다. */
export function landingModeOf(value: string | undefined): LandingMode {
  return "off";
}

/** Analytics Engine 바인딩과 같은 꼴이다. */
export interface LandingSink {
  writeDataPoint(point: { blobs?: string[]; indexes?: string[]; doubles?: number[] }): void;
}

export interface LandingDeps {
  dataset: LandingSink | null;
  mode: LandingMode;
  isLandingHost(host: string): boolean;
  log(line: string): void;
}

/** 동기로 돌고 던지지 않는다. capture 모드는 `landing_point ` 뒤에 일곱 칸 JSON 을 로그로 남긴다. */
export function recordLanding(request: Request, response: Response, deps: LandingDeps): void {}

export type FetchHandler<E> = (
  request: Request,
  env: E,
  ctx: { waitUntil(p: Promise<unknown>): void },
) => Promise<Response>;

/** 안쪽 처리기의 응답을 같은 객체로 돌려준다. */
export function withLanding<E extends { LANDING?: LandingSink; LANDING_MODE?: string }>(
  inner: FetchHandler<E>,
  overrides?: Partial<LandingDeps>,
): FetchHandler<E> {
  return (request, env, ctx) => inner(request, env, ctx);
}
