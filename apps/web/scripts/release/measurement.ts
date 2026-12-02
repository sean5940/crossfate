/**
 * 배포 기록을 GA4 Measurement Protocol 이벤트로 보낸다 (ADR-0058 2.1).
 *
 * 상수와 이벤트 타입은 인수 시험 여럿이 함께 견준다. 보내기는 `env=production` 기록만 하고 실패해도 throw 하지 않는다.
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { MigrationSequence } from "./records.ts";
import type { MeasurementEnv, ReleaseOutcome } from "./types.ts";

export const MEASUREMENT_CLIENT_ID = "release-runner.crossfate";
export const MEASUREMENT_SECRET_ENV = "GA4_MP_API_SECRET";

/** 없는 값은 `'none'` 이다. 빈 글을 보내지 않는다. */
export type MeasurementValue = string | number;

export interface ReleaseDeployedEvent {
  name: "release_deployed";
  params: {
    epic: string;
    merge_commit: string;
    merge_commit_at: string;
    live_at: string;
    elapsed_seconds: number | "none";
    on_time: "yes" | "no";
    approvals: number;
    outcome: "live" | "self_rollback" | "failed";
    carried: "yes" | "no";
    date_conditioned: "yes" | "no";
    not_before: string;
    failed_step: string;
    env: MeasurementEnv;
    session_id: number;
    engagement_time_msec: 1;
  };
}

export interface ReleaseMigrationEvent {
  name: "release_migration_applied";
  params: {
    epic: string;
    bookmark: string;
    bookmark_at: string;
    applied_at: string;
    live_at: string;
    declared: number;
    applied: number;
    pending: number;
    rewound: "no";
    sequence: MigrationSequence;
    failed_migration: string;
    destructive: "yes" | "no";
    env: MeasurementEnv;
    session_id: number;
    engagement_time_msec: 1;
  };
}

export type MeasurementEvent = ReleaseDeployedEvent | ReleaseMigrationEvent;

/** hypothesis 2절이 이벤트마다 이름으로 잡은 매개변수다. 이 이름 그대로 보낸다. */
export const HYPOTHESIS_PARAMS: { release_deployed: readonly string[]; release_migration_applied: readonly string[] } = {
  release_deployed: ["epic", "merge_commit_at", "live_at", "elapsed_seconds", "on_time", "approvals", "outcome"],
  release_migration_applied: ["epic", "bookmark", "bookmark_at", "applied_at", "live_at", "declared", "applied", "rewound"],
};

/** 실행기의 끝난 꼴을 hypothesis 의 셋으로 옮긴다. 멈춤과 되돌림 실패는 `failed` 다. 자세한 꼴은 `failed_step` 에 남는다. */
export function toOutcome(outcome: ReleaseOutcome): "live" | "self_rollback" | "failed" {
  if (outcome === "live") return "live";
  if (outcome === "self_rollback") return "self_rollback";
  return "failed";
}

/** throw 하지 않는다. 보내지 않았으면 `sent` 가 false 이고 `reason` 에 까닭을 적는다. */
export interface MeasurementSender {
  send(events: readonly MeasurementEvent[]): Promise<{ sent: boolean; reason: string | null }>;
}

/** Measurement Protocol 의 요청 하나에 실을 수 있는 이벤트 수다. */
const EVENTS_PER_REQUEST = 25;
const COLLECT_URL = "https://www.google-analytics.com/mp/collect";
/** 요청 하나의 시간 제한(ms)이다. 넘으면 보내지 못한 것으로 사유를 준다. */
const SEND_TIMEOUT_MS = 10_000;

/**
 * 이벤트 시각(마이크로초)이다. 끝난 시각(`live_at`)이 있으면 그것이고 운영에 서지 못한 기록은 보내는 지금이다.
 * 기록 쪽에 끝난 시각 칸이 따로 없어서 멈춘 차례는 보내는 시각으로 갈음한다. 보내기는 차례 끝 바로 뒤다.
 */
function eventMicros(event: MeasurementEvent): number {
  const liveAt = Date.parse(event.params.live_at);
  return (Number.isFinite(liveAt) ? liveAt : Date.now()) * 1000;
}

/** Measurement Protocol 요청 몸통이다. 매개변수는 이벤트에 든 이름 그대로 싣는다. */
export function buildMeasurementPayload(events: readonly MeasurementEvent[]): {
  client_id: string;
  events: Array<{ name: string; params: Record<string, MeasurementValue>; timestamp_micros: number }>;
} {
  return {
    client_id: MEASUREMENT_CLIENT_ID,
    events: events.map((event) => ({
      name: event.name,
      params: { ...event.params } as Record<string, MeasurementValue>,
      timestamp_micros: eventMicros(event),
    })),
  };
}

/** 사유 글에서 비밀 값과 그 주소 꼴(퍼센트 인코딩)을 가린다. */
function hide(text: string, secret: string): string {
  let out = text;
  for (const value of [secret, encodeURIComponent(secret)]) {
    if (value !== "") out = out.split(value).join("[redacted]");
  }
  return out;
}

/**
 * GA4 로 보내는 sender 다. `env` 가 production 이 아닌 이벤트는 거르고 보낸다. 비밀이나 측정 ID 가 없으면
 * 보내지 않고 `reason` 을 준다. throw 하지 않는다. 사유에는 비밀 값을 남기지 않는다.
 */
export function createGa4MeasurementSender(options: {
  env: Readonly<Record<string, string | undefined>>;
  measurementEnvName: string;
  fetch: typeof fetch;
}): MeasurementSender {
  return {
    async send(events) {
      const production = events.filter((event) => event.params.env === "production");
      if (production.length === 0) return { sent: false, reason: "보낼 운영 기록이 없다" };
      const measurementId = options.env[options.measurementEnvName] ?? "";
      const secret = options.env[MEASUREMENT_SECRET_ENV] ?? "";
      if (measurementId === "") return { sent: false, reason: `${options.measurementEnvName} 가 비었다` };
      if (secret === "") return { sent: false, reason: `${MEASUREMENT_SECRET_ENV} 가 비었다` };

      const url = `${COLLECT_URL}?measurement_id=${encodeURIComponent(measurementId)}&api_secret=${encodeURIComponent(secret)}`;
      try {
        for (let start = 0; start < production.length; start += EVENTS_PER_REQUEST) {
          const payload = buildMeasurementPayload(production.slice(start, start + EVENTS_PER_REQUEST));
          const response = await options.fetch(url, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
            // 수집 서버가 답하지 않아도 차례 끝(기록 줄·종료 코드)이 멈추지 않게 한다.
            signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
          });
          if (!response.ok) return { sent: false, reason: `측정 수집 응답이 ${response.status} 이다` };
        }
      } catch (error) {
        const text = error instanceof Error ? error.message : String(error);
        return { sent: false, reason: hide(`측정 수집 요청이 실패했다: ${text}`, secret) };
      }
      return { sent: true, reason: null };
    },
  };
}
