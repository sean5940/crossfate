/**
 * 운영 반영의 끝맺음 (ADR-0058 2절). 관문을 켠 길(`release:promote`)과 끈 길(`release:run`)이 같은 이 함수를 쓴다.
 * 이번 반영에 실린 에픽 병합마다 기록 하나와 리포트 줄 묶음을 내고 측정 이벤트를 보낸다.
 *
 * `finishRelease` 는 아직 스텁이다. 리포트 줄(`renderEpicReport`)만 채웠다.
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { Clock } from "../../server/time.ts";
import type { EpicMerge, GitLog } from "./git-log.ts";
import type { MeasurementSender, ReleaseDeployedEvent, ReleaseMigrationEvent } from "./measurement.ts";
import { renderReleaseReport } from "./records.ts";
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

/** throw 하지 않는다. 스텁이라 에픽 기록이 비고 측정을 보내지 않는다. */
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
 * 운영 확인·버전 꼬리표·측정 기록 보냄 줄을 붙인다. 병합 커밋 시각과 정시 판정은 그 에픽의 병합 기준이다.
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
  const deployed = result.deployed;
  const line = (label: string, value: string): string => `- ${label}: ${value}`;
  const base = renderReleaseReport(
    {
      ...deployed,
      mergeCommit: entry.merge.mergeCommit,
      mergeCommitAt: entry.merge.mergeCommitAt,
      on_time: entry.deployed.params.on_time,
    },
    result.migration,
  );

  const live = deployed.prodLiveAt !== null;
  const check = extras.rootCheck;
  return [
    ...base,
    line("함께 실림", entry.carried ? `예(${deployed.mergeCommit})` : "아니오"),
    line("날짜 조건 병합", entry.merge.notBefore !== null ? `예(${entry.merge.notBefore})` : "아니오"),
    line("지우거나 고치는 이관", extras.destructive.length > 0 ? `있음(${extras.destructive.join(", ")})` : "없음"),
    line(
      "운영 / 확인",
      check === null ? "확인 안 함" : `${check.status ?? "응답 없음"}, 교차운세 ${check.textFound ? "있음" : "없음"}`,
    ),
    line("버전 꼬리표", !live ? "확인 안 함" : extras.tagMissing ? "없음" : "있음"),
    line("측정 기록 보냄", extras.measurement.sent ? "예" : `아니오(${extras.measurement.reason ?? "사유 없음"})`),
  ];
}
