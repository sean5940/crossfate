/**
 * 이번 운영 반영에 실린 에픽 병합을 git 에서 찾는다 (ADR-0058 2.2·2.3).
 *
 * 함께 실린 병합은 `finishRelease` 가 기록한다. `--epic` 덧붙이기는 여기서 하지 않는다.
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

/** GitHub 병합 커밋(`Merge pull request #N from <owner>/epic/<key>`)과 git 병합(`Merge branch 'epic/<key>'`) 두 꼴만 읽는다. */
const PULL_REQUEST_SUBJECT = /^Merge pull request #\d+ from [^\s/]+\/epic\/([A-Za-z0-9][A-Za-z0-9._-]*)\s*$/;
const BRANCH_SUBJECT = /^Merge branch 'epic\/([A-Za-z0-9][A-Za-z0-9._-]*)'(?:\s+into\s+\S+)?\s*$/;

/** 병합 커밋 제목이 epic root 가지(`epic/<key>`)를 가리키면 key 다. 다른 가지의 병합과 손 커밋은 null 이다. */
export function parseEpicFromMergeSubject(subject: string): string | null {
  const text = subject.trim();
  const match = PULL_REQUEST_SUBJECT.exec(text) ?? BRANCH_SUBJECT.exec(text);
  return match?.[1] ?? null;
}

/** 날짜 조건 파일의 `not_before` 가 있는 날짜의 `YYYY-MM-DD` 면 그 값이다. 아니면 null 이다. throw 하지 않는다. */
export function parseReleaseCondition(text: string): string | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const value = (parsed as { not_before?: unknown }).not_before;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  // 2026-02-30 처럼 달력에 없는 날은 Date 가 다음 달로 넘기므로 되돌려 견준다.
  const day = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value ? value : null;
}

/** `git log` 한 줄의 칸 구분자다(제목에 들어가지 않는 글자). */
const FIELD = "\u001f";

/**
 * git 명령으로 에픽 병합을 읽는다. main 첫 부모 줄의 병합 커밋만 보고 제목이 epic root 가지를 가리키는 것을
 * 오래된 것부터 준다. 병합 커밋 시각은 커밋 기록 시각(`%cI`)이다. git 이 실패하면 throw 한다.
 */
export function createGitLog(options: { runner: CommandRunner; cwd: string }): GitLog {
  // 실제 실행기는 env 를 그대로 프로세스 환경으로 쓴다. PATH 가 있어야 git 을 찾는다.
  const git = (args: readonly string[]) => options.runner.run("git", args, { cwd: options.cwd, env: process.env });
  return {
    async listEpicMerges(from, to) {
      const format = `--format=%H${FIELD}%cI${FIELD}%s`;
      // from 이 없으면(꼬리표 없는 판) to 하나만 본다.
      const args = from === null ? ["log", "-1", format, to] : ["log", "--first-parent", "--merges", "--reverse", format, `${from}..${to}`];
      const out = await git(args);
      if (out.code !== 0) throw new Error(`git log 가 실패했다(${out.code}): ${out.stderr.trim()}`);

      const merges: EpicMerge[] = [];
      for (const line of out.stdout.split(/\r?\n/)) {
        const [sha, committedAt, subject] = line.split(FIELD);
        if (sha === undefined || committedAt === undefined || subject === undefined || sha === "") continue;
        const epic = parseEpicFromMergeSubject(subject);
        if (epic === null) continue;
        const at = new Date(committedAt);
        if (!Number.isFinite(at.getTime())) continue;
        // 병합 커밋 시점의 날짜 조건 파일이다. 없으면 git show 가 실패하고 조건이 없는 것이다.
        const path = RELEASE_CONDITION_PATH.replace("<key>", epic);
        const condition = await git(["show", `${sha}:${path}`]);
        merges.push({
          epic,
          // 부른 쪽이 짧은 sha 를 넘겼어도 같은 커밋이면 그 글자를 쓴다. 함께 실림 판정이 글자로 견준다.
          mergeCommit: sha.startsWith(to) ? to : sha,
          mergeCommitAt: at.toISOString(),
          notBefore: condition.code === 0 ? parseReleaseCondition(condition.stdout) : null,
        });
      }
      return merges;
    },
  };
}
