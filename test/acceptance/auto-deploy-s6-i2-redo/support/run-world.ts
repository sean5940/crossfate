/**
 * auto-deploy-s6-i2-redo 인수 시험 도우미. 시험 대상 심볼(`runRelease`·`createReleaseTestWorld`)만 부르고 상수를 견주지 않는다.
 * 테스트 계획 1절 「차례 돌리기 도우미」·「에픽 리포트 줄」·「측정 이벤트」·「자격 값」을 그대로 옮긴다.
 */

import { expect } from "vitest";

import type { EpicReleaseEntry } from "@/scripts/release/finish";
import type { MeasurementEvent } from "@/scripts/release/measurement";
import { runRelease, type ReleaseInput, type ReleaseResult } from "@/scripts/release/run";
import type { DeploymentInfo, ReleaseStage, ReleaseTarget } from "@/scripts/release/types";
import { createReleaseTestWorld, type ReleaseTestWorld, type ReleaseWorldOptions } from "@/test-support/release";

/** 열을 지우는 이관과 새 표를 더하는 이관이다(테스트 계획 1절). */
export const M_DROP = "0041_drop_legacy_column.sql";
export const M_ADD = "0042_add_release_notes_table.sql";

export const MIGRATION_SQL: Readonly<Record<string, string>> = {
  [M_DROP]: "ALTER TABLE results DROP COLUMN legacy_note;",
  [M_ADD]: "CREATE TABLE release_notes (id INTEGER PRIMARY KEY, body TEXT);",
};

/** 시험 안 고정 자격 값. CI 환경 값을 읽지 않는다. */
export const TOKEN = "token-test-0123456789";
export const ACCOUNT = "acct-test";
export const MEASUREMENT_ID = "G-TEST000001";
export const MP_SECRET = "mp-secret-test-0123456789";

export interface CallEntry {
  method: keyof ReleaseTarget;
  stage: ReleaseStage | null;
  at: string;
}

export interface Ran {
  world: ReleaseTestWorld;
  /** 세계를 만든 직후, 시험이 포트를 부르기 전의 대역 시계 값이다. */
  startedAt: Date;
  before: DeploymentInfo;
  mergedAt: Date;
  res: ReleaseResult;
  /** 실행기가 `log` 로 낸 줄 */
  lines: string[];
  /** 실행기가 `build` 를 부른 횟수 */
  builds: number;
  /** 실행 전에 적어 둔 길이 뒤의 호출만이다. 실행 뒤 시험이 읽은 호출은 들지 않는다. */
  calls: CallEntry[];
}

/** 차례를 한 번 돌린다. */
export async function runWorld(options: ReleaseWorldOptions = {}, inputOverrides: Partial<ReleaseInput> = {}): Promise<Ran> {
  const world = createReleaseTestWorld(options);
  const startedAt = world.clock.now();
  const before = await world.target.activeDeployment();
  const callsBefore = world.target.calls().length;
  const lines: string[] = [];
  let builds = 0;
  const log = (line: string): void => {
    lines.push(line);
  };
  const build = async (): Promise<void> => {
    builds += 1;
  };
  const mergedAt = new Date(world.clock.now().getTime() - 60_000);
  const res = await runRelease(world.input({ mergeCommitAt: mergedAt, ...inputOverrides }), { ...world.deps, log, build });
  const calls = world.target.calls().slice(callsBefore) as CallEntry[];
  return { world, startedAt, before, mergedAt, res, lines, builds, calls };
}

/** 같은 세계에서 차례를 한 번 더 돌린다. `log`·`build` 는 이 실행 몫만 센다. */
export async function runAgain(world: ReleaseTestWorld, inputOverrides: Partial<ReleaseInput>): Promise<{ res: ReleaseResult; lines: string[] }> {
  const lines: string[] = [];
  const res = await runRelease(world.input(inputOverrides), {
    ...world.deps,
    log: (line: string) => {
      lines.push(line);
    },
    build: async () => undefined,
  });
  return { res, lines };
}

/** 버리는 세계의 시계 값이다. 모든 세계가 이 값 이후에서 시작해야 한다(테스트 계획 N절). */
export function throwawayNow(): Date {
  return createReleaseTestWorld().clock.now();
}

export function isoBefore(base: Date, seconds: number): string {
  return new Date(base.getTime() - seconds * 1000).toISOString();
}

/** null 이면 단언으로 실패한다. 스텁이 null·undefined 를 줄 때 TypeError 로 떨어지지 않게 한다. */
export function present<T>(value: T | null | undefined, label: string): T {
  expect(value, `${label} 이 있어야 한다`).not.toBeNull();
  expect(value, `${label} 이 있어야 한다`).not.toBeUndefined();
  return value as T;
}

/** `res.epics[i]` 다. 없으면 단언으로 실패한다. */
export function epicEntry(res: ReleaseResult, index: number): EpicReleaseEntry {
  const epics = Array.isArray(res.epics) ? res.epics : [];
  expect(epics.length, `에픽 기록 수가 ${index + 1} 이상이다`).toBeGreaterThan(index);
  return epics[index] as EpicReleaseEntry;
}

/** `res.epics[i].report` 다. */
export function epicReport(res: ReleaseResult, index: number): string[] {
  return epicEntry(res, index).report;
}

/** `- <표지>: ` 로 시작하는 리포트 줄의 값이다. 없으면 null. */
export function reportValue(report: readonly string[], label: string): string | null {
  const prefix = `- ${label}: `;
  const line = report.find((candidate) => candidate.startsWith(prefix));
  return line === undefined ? null : line.slice(prefix.length);
}

/** 그 표지로 시작하는 리포트 줄의 자리다. 없으면 -1. */
export function reportIndex(report: readonly string[], label: string): number {
  const prefix = `- ${label}: `;
  return report.findIndex((candidate) => candidate.startsWith(prefix));
}

export function reportCount(report: readonly string[], label: string): number {
  const prefix = `- ${label}: `;
  return report.filter((candidate) => candidate.startsWith(prefix)).length;
}

/** 시각 글을 밀리초로 읽는다. null 이면 NaN 이라 크기 비교 단언은 통과하지 않는다. NaN 끼리 toBe 는 같다고 나오니 같음 비교 앞에는 유한한 값인지 따로 본다. */
export function ms(value: string | null | undefined): number {
  return value === null || value === undefined ? Number.NaN : Date.parse(value);
}

export function callCount(ran: Pick<Ran, "calls">, method: keyof ReleaseTarget, stage?: ReleaseStage): number {
  return ran.calls.filter((entry) => entry.method === method && (stage === undefined || entry.stage === stage)).length;
}

/** 그 호출이 `calls` 에서 처음 나온 자리다. 없으면 -1. */
export function callIndex(ran: Pick<Ran, "calls">, method: keyof ReleaseTarget, stage?: ReleaseStage): number {
  return ran.calls.findIndex((entry) => entry.method === method && (stage === undefined || entry.stage === stage));
}

export function isNonEmptyString(value: unknown): boolean {
  return typeof value === "string" && value.length > 0;
}

/** 「빈칸 없음」: `undefined`·`null`·빈 글이 아니다(테스트 계획 1절). */
export function isFilled(value: unknown): boolean {
  return value !== undefined && value !== null && value !== "";
}

export function eventsNamed(events: readonly MeasurementEvent[], name: MeasurementEvent["name"]): MeasurementEvent[] {
  return events.filter((event) => event.name === name);
}

/** 이벤트 매개변수를 이름으로 읽는다. 스텁이 빈 몸통을 줄 때도 TypeError 가 나지 않는다. */
export function paramsOf(event: { params?: unknown } | null | undefined): Record<string, unknown> {
  const params = event?.params;
  return params !== null && typeof params === "object" ? (params as Record<string, unknown>) : {};
}
