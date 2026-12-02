/**
 * 배포 기록을 GA4 Measurement Protocol 이벤트로 보낸다 (ADR-0058 2.1).
 *
 * 상수와 이벤트 타입은 실제 값이다. 인수 시험 여럿이 함께 견준다.
 * `toOutcome`·`buildMeasurementPayload`·`createGa4MeasurementSender` 는 스텁이고 TASK-1 이 채운다.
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

/** 실행기의 끝난 꼴을 측정 값으로 옮긴다. 스텁이라 늘 `'failed'` 다(TASK-1). */
export function toOutcome(outcome: ReleaseOutcome): "live" | "self_rollback" | "failed" {
  void outcome;
  return "failed";
}

/** throw 하지 않는다. 보내지 않았으면 `sent` 가 false 이고 `reason` 에 까닭을 적는다. */
export interface MeasurementSender {
  send(events: readonly MeasurementEvent[]): Promise<{ sent: boolean; reason: string | null }>;
}

/** Measurement Protocol 요청 몸통이다. 스텁이라 이벤트가 비어 있다(TASK-1). */
export function buildMeasurementPayload(events: readonly MeasurementEvent[]): {
  client_id: string;
  events: Array<{ name: string; params: Record<string, MeasurementValue>; timestamp_micros: number }>;
} {
  void events;
  return { client_id: MEASUREMENT_CLIENT_ID, events: [] };
}

/**
 * GA4 로 보내는 sender 다. `env` 가 production 이 아닌 이벤트는 거르고 보낸다. 비밀이나 측정 ID 가 없으면
 * 보내지 않고 `reason` 을 준다. 스텁이라 보내지 않는다(TASK-1).
 */
export function createGa4MeasurementSender(options: {
  env: Readonly<Record<string, string | undefined>>;
  measurementEnvName: string;
  fetch: typeof fetch;
}): MeasurementSender {
  void options;
  return {
    send() {
      return Promise.resolve({ sent: false, reason: "미구현" });
    },
  };
}
