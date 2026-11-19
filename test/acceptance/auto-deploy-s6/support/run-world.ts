/**
 * auto-deploy-s6 인수 시험 도우미. 시험 대상 심볼(`runRelease`·`createReleaseTestWorld`)만 부르고 상수를 견주지 않는다.
 * 테스트 계획 1절 「차례 돌리기 도우미」·「기록 줄」·「리포트 줄」을 그대로 옮긴다.
 */

import { expect } from "vitest";

import { runRelease, type ReleaseInput, type ReleaseResult } from "@/scripts/release/run";
import type { DeploymentInfo, ReleaseStage, ReleaseTarget } from "@/scripts/release/types";
import { createReleaseTestWorld, type ReleaseTestWorld, type ReleaseWorldOptions } from "@/test-support/release";

/** 이관 이름. 열을 지우는 이관과 새 표를 더하는 이관이다(테스트 계획 1절). 실행기는 종류를 보지 않는다. */
export const M_DROP = "0041_drop_legacy_column.sql";
export const M_ADD = "0042_add_release_notes_table.sql";

/** 시험 안 고정 자격 값. CI 환경 값을 읽지 않는다. */
export const TOKEN = "token-test-0123456789";
export const ACCOUNT = "acct-test";

export interface CallEntry {
  method: keyof ReleaseTarget;
  stage: ReleaseStage | null;
  at: string;
}

export interface Ran {
  world: ReleaseTestWorld;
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
  return { world, before, mergedAt, res, lines, builds, calls };
}

export interface ParsedRecord {
  index: number;
  line: string;
  value: Record<string, unknown>;
}

/** `{` 로 시작하고 JSON 으로 읽히며 `record` 칸이 있는 `log` 줄이다. */
export function recordLines(lines: readonly string[]): ParsedRecord[] {
  const found: ParsedRecord[] = [];
  lines.forEach((line, index) => {
    if (!line.startsWith("{")) return;
    try {
      const value: unknown = JSON.parse(line);
      if (value !== null && typeof value === "object" && "record" in value) {
        found.push({ index, line, value: value as Record<string, unknown> });
      }
    } catch {
      // JSON 이 아닌 줄은 기록 줄이 아니다.
    }
  });
  return found;
}

export function recordsNamed(lines: readonly string[], name: string): ParsedRecord[] {
  return recordLines(lines).filter((entry) => entry.value.record === name);
}

/** `- <표지>: ` 로 시작하는 리포트 줄의 값이다. 없으면 null. */
export function reportValue(report: readonly string[], label: string): string | null {
  const prefix = `- ${label}: `;
  const line = report.find((candidate) => candidate.startsWith(prefix));
  return line === undefined ? null : line.slice(prefix.length);
}

/** 리포트에서 그 표지로 시작하는 줄의 수다. */
export function reportCount(report: readonly string[], label: string): number {
  const prefix = `- ${label}: `;
  return report.filter((candidate) => candidate.startsWith(prefix)).length;
}

/** 리포트 줄의 표지 목록이다. `- ` 꼴이 아닌 줄은 빈 글이다. */
export function reportLabels(report: readonly string[]): string[] {
  return report.map((line) => {
    const match = /^- (.+?): /.exec(line);
    return match?.[1] ?? "";
  });
}

/** 시각 글을 밀리초로 읽는다. null 이면 NaN 이라 어떤 순서 단언도 통과하지 않는다. */
export function ms(value: string | null | undefined): number {
  return value === null || value === undefined ? Number.NaN : Date.parse(value);
}

/** null 이면 단언으로 실패한다. 스텁이 null 을 줄 때 TypeError 로 떨어지지 않게 한다. */
export function present<T>(value: T | null | undefined, label: string): T {
  expect(value, `${label} 이 있어야 한다`).not.toBeNull();
  expect(value, `${label} 이 있어야 한다`).not.toBeUndefined();
  return value as T;
}

export function callCount(ran: Ran, method: keyof ReleaseTarget, stage?: ReleaseStage): number {
  return ran.calls.filter((entry) => entry.method === method && (stage === undefined || entry.stage === stage)).length;
}

/** 그 호출이 `calls` 에서 처음 나온 자리다. 없으면 -1. */
export function callIndex(ran: Ran, method: keyof ReleaseTarget, stage?: ReleaseStage): number {
  return ran.calls.findIndex((entry) => entry.method === method && (stage === undefined || entry.stage === stage));
}

export function isNonEmptyString(value: unknown): boolean {
  return typeof value === "string" && value.length > 0;
}
