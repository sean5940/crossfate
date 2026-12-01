/**
 * 운영 반영의 끝맺음 (ADR-0058 2절). 관문을 켠 길(`release:promote`)과 끈 길(`release:run`)이 같은 이 함수를 쓴다.
 * 이번 반영에 실린 에픽 병합마다 기록 하나와 리포트 줄 묶음을 내고 측정 이벤트를 보낸다.
 *
 * 타입은 실제 값이다. `finishRelease`·`renderEpicReport` 는 스텁이고 TASK-1 이 채운다.
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { Clock } from "../../server/time.ts";
import type { EpicMerge, GitLog } from "./git-log.ts";
import type { MeasurementSender, ReleaseDeployedEvent, ReleaseMigrationEvent } from "./measurement.ts";
import type { ReleaseInput, ReleaseResult } from "./run.ts";

export interface EpicReleaseEntry {
  epic: string;
  merge: EpicMerge;
  carried: boolean;
  deployed: ReleaseDeployedEvent;
  report: string[];
}

export interface FinishInput {
  input: ReleaseInput;
  result: Omit<ReleaseResult, "epics" | "measurement">;
  previousCommit: string | null;
  destructive: string[];
  rootCheck: { status: number | null; textFound: boolean } | null;
  tagMissing: boolean;
}

/** throw 하지 않는다. 스텁이라 에픽 기록이 비고 측정을 보내지 않는다(TASK-1). */
export function finishRelease(
  finish: FinishInput,
  deps: {
    git: GitLog;
    sender: MeasurementSender;
    clock: Clock;
    env: Readonly<Record<string, string | undefined>>;
    log(line: string): void;
  },
): Promise<{ epics: EpicReleaseEntry[]; migration: ReleaseMigrationEvent | null; measurement: { sent: boolean; reason: string | null } }> {
  void finish;
  void deps;
  return Promise.resolve({ epics: [], migration: null, measurement: { sent: false, reason: "미구현" } });
}

/**
 * 에픽 하나의 리포트 줄이다. ADR-0043 2.7 줄 뒤에 함께 실림·날짜 조건 병합·지우거나 고치는 이관·
 * 운영 확인·버전 꼬리표·측정 기록 보냄 줄을 붙인다. 스텁이라 빈 목록이다(TASK-1).
 */
export function renderEpicReport(
  entry: Omit<EpicReleaseEntry, "report">,
  result: Omit<ReleaseResult, "epics" | "measurement">,
  extras: {
    destructive: string[];
    rootCheck: { status: number | null; textFound: boolean } | null;
    tagMissing: boolean;
    measurement: { sent: boolean; reason: string | null };
  },
): string[] {
  void entry;
  void result;
  void extras;
  return [];
}
