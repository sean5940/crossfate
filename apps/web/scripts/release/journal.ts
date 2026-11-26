/**
 * 운영 단계의 이관 기록(`MigrationJournal`)을 파일로 둔다.
 *
 * 하네스는 실행마다 기록 파일(`--record`)을 지우고 재실행 인자를 넘기지 않는다. 그래서 이관을 일부 적용하고 멈춘
 * 앞 실행을 알아보려면 실행기가 자기 기록을 따로 남겨야 한다. 자리는 커밋 worktree 밖의 사용자 캐시 폴더다.
 * 기록이 없거나 깨졌으면 앞 실행이 없다고 본다. 그때 운영 단계는 목록 전체를 대조하므로 더 안전한 쪽으로만 틀린다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

import type { MigrationJournal, MigrationJournalEntry } from "./stages.ts";

export function defaultJournalDir(): string {
  return join(homedir(), ".cache", "crossfate-release", "promote-journal");
}

function safePart(part: string): string {
  return part.replace(/[^A-Za-z0-9._-]/g, "_");
}

function isNames(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((name) => typeof name === "string");
}

export function createFileMigrationJournal(dir: string): MigrationJournal {
  const pathOf = (commit: string, version: string): string => join(dir, `${safePart(commit)}--${safePart(version)}.json`);
  return {
    async read(commit, version) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(await readFile(pathOf(commit, version), "utf8"));
      } catch {
        return null;
      }
      if (parsed === null || typeof parsed !== "object") return null;
      const entry = parsed as Partial<MigrationJournalEntry>;
      if (entry.commit !== commit || entry.version !== version || !isNames(entry.expected) || !isNames(entry.applied)) return null;
      return {
        commit,
        version,
        expected: entry.expected,
        applied: entry.applied,
        bookmark: typeof entry.bookmark === "string" ? entry.bookmark : null,
        at: typeof entry.at === "string" ? entry.at : "",
      };
    },
    async write(entry) {
      await mkdir(dir, { recursive: true });
      await writeFile(pathOf(entry.commit, entry.version), JSON.stringify(entry, null, 2), "utf8");
    },
  };
}
