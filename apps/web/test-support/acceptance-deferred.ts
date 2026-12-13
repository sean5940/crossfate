/**
 * 시간 상자가 미룬 AC 의 인수 테스트를 skip 으로 돌린다(하네스 ai-config ADR-0081, references/acceptance-deferred.md).
 *
 * 시간 상자는 기한에 안 끝난 task 를 빼고 그 task 가 검증하던 AC 를 다음 증분으로 미룬다. 그 AC 의 인수 테스트는
 * 이미 main 에 있어 CIC-0002 를 red 로 남긴다. 하네스는 미룬 TC 를 `.planning/epics/<에픽>/deferred-tests.json` 에 적는다.
 * 루트 vitest.config.ts 가 이 모듈로 목록을 읽어 그 TC 이름이 든 시험을 testNamePattern 으로 걸러 skip 으로 센다.
 * 다음 증분의 TASK-0b·TASK-0a 가 목록에서 항목을 지워 다시 켠다.
 *
 * Node 전용이다. 설정 파일과 자식 실행 도우미가 부른다. `ACCEPTANCE_DEFERRED=off` 면 목록을 읽지 않는다(전부 돈다).
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export const DEFERRED_FILE = "deferred-tests.json";

export interface DeferredEntry {
  epic: string;
  ac: string;
  tc: string;
  /** 그 TC 가 든 시험 파일(저장소 루트 기준). 못 찾았으면 null 이다. */
  file: string | null;
  /** 시험 전체 이름에서 찾을 글. TC ID 다. */
  name: string;
  reason: string;
  next_increment: string | null;
  /** "s7" 이면 다음 증분이 지우지 않았을 때 S7 판정·폐기 때 정리한다. */
  cleanup: string | null;
  added: string;
  /** 참이면 파일을 통째로 뺀다. 불러오기부터 실패하는 파일에만 쓴다. */
  whole_file?: boolean;
}

function disabled(): boolean {
  return (process.env.ACCEPTANCE_DEFERRED ?? "").toLowerCase() === "off";
}

/** 저장소의 모든 에픽 미룸 목록 항목이다. 깨진 목록은 던진다(조용히 다 돌리면 red 원인이 가려진다). */
export function readDeferred(repoRoot: string): DeferredEntry[] {
  if (disabled()) return [];
  const base = path.join(repoRoot, ".planning", "epics");
  if (!existsSync(base)) return [];
  const out: DeferredEntry[] = [];
  for (const epic of readdirSync(base).sort()) {
    const file = path.join(base, epic, DEFERRED_FILE);
    if (!existsSync(file)) continue;
    const doc = JSON.parse(readFileSync(file, "utf8")) as { entries?: unknown };
    if (!Array.isArray(doc.entries)) throw new Error(`${file}: entries 가 배열이 아니다`);
    for (const entry of doc.entries as DeferredEntry[]) {
      if (typeof entry?.name !== "string" || entry.name.trim() === "") throw new Error(`${file}: name 이 빈 항목이 있다`);
      out.push(entry);
    }
  }
  return out;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** TC ID 를 낱말로 찾는 꼴. 앞이 글자·숫자·`-` 거나 뒤가 숫자면 다른 TC 다(TC-x-01 과 TC-x-010). */
function namePart(name: string): string {
  return `(?<![A-Za-z0-9-])${escapeRegExp(name)}(?![0-9])`;
}

/** 시험 전체 이름에 미룬 TC 가 들어 있는가. */
export function isDeferredName(fullName: string, entries: readonly DeferredEntry[]): boolean {
  return entries.some((entry) => new RegExp(namePart(entry.name)).test(fullName));
}

/** 미룬 TC 이름이 없는 시험만 맞는 testNamePattern. 목록이 비면 undefined 다. */
export function deferredNamePattern(entries: readonly DeferredEntry[]): RegExp | undefined {
  const names = [...new Set(entries.map((entry) => entry.name))].sort();
  if (names.length === 0) return undefined;
  return new RegExp(`^(?![\\s\\S]*(?:${names.map(namePart).join("|")}))`);
}

/** 통째로 뺄 파일(whole_file) 목록이다. */
export function deferredExcludes(entries: readonly DeferredEntry[]): string[] {
  return [...new Set(entries.filter((entry) => entry.whole_file === true && entry.file).map((entry) => entry.file as string))].sort();
}
