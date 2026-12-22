/**
 * 이번 운영 반영에 실린 에픽 병합을 git 에서 찾는다 (ADR-0058 2.2·2.3).
 *
 * 타입과 `RELEASE_CONDITION_PATH` 는 실제 값이다. 함수 셋은 스텁이고 TASK-1 이 채운다.
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { CommandRunner } from "./cloudflare-target.ts";

/** 시각 칸은 UTC `Z` 꼴 ISO 문자열이다. `notBefore` 는 날짜 조건(`YYYY-MM-DD`)이 없으면 null 이다. */
export interface EpicMerge {
  epic: string;
  mergeCommit: string;
  mergeCommitAt: string;
  notBefore: string | null;
}

export interface GitLog {
  /** `from`(배포 전 활성 커밋) 뒤부터 `to` 까지의 에픽 병합이다. 오래된 것부터 담는다. */
  listEpicMerges(from: string | null, to: string): Promise<EpicMerge[]>;
}

/** 에픽의 날짜 조건 파일 경로 꼴이다. `<key>` 자리에 에픽 키가 들어간다. */
export const RELEASE_CONDITION_PATH = ".planning/epics/<key>/release-condition.json";

/** 병합 커밋 제목이 `epic/<key>` 를 담으면 key 다. 스텁이다(TASK-1). */
export function parseEpicFromMergeSubject(subject: string): string | null {
  void subject;
  return null;
}

/** 날짜 조건 파일의 `not_before` 가 `YYYY-MM-DD` 면 그 값이다. 스텁이다(TASK-1). */
export function parseReleaseCondition(text: string): string | null {
  void text;
  return null;
}

/** git 명령으로 에픽 병합을 읽는다. 스텁이라 늘 빈 목록이다(TASK-1). */
export function createGitLog(options: { runner: CommandRunner; cwd: string }): GitLog {
  void options;
  return {
    listEpicMerges() {
      return Promise.resolve([]);
    },
  };
}
