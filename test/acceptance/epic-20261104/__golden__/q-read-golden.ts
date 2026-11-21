/**
 * TASK-0q 가 뽑은 골든 JSON 둘을 읽는다. CI 는 git 을 부르지 않고 이 파일들만 읽는다.
 * 파일이 없거나 머리 칸이 비어 있으면 던진다. 머리 칸은 모든 골든이 가진 `source_commit`·`extracted_by` 다.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type QGoldenName = "sales-off" | "selection-base.before";

export interface QGoldenHead {
  source_commit: string;
  extracted_by: string;
}

/** `sales-off.json` 의 한 건이다. 모양은 이 골든을 읽는 TC-014(`task5-entry.test.ts`)가 정한 칸에 `noticeText`·`inputs` 를 더한 것이다. */
export interface SalesOffCase {
  edition: "en" | "ko-foreign";
  screen: "result" | "match";
  paidSlotPresent: boolean;
  noticeKey: string | null;
  noticeText: string | null;
  inputs: { locale: string; country: string | null; salesOpen: boolean; overseasSales: boolean };
}

export interface SalesOffGolden extends QGoldenHead {
  cases: SalesOffCase[];
}

/** `selection-base.before.json` 이다. `snapshots` 는 원천 커밋 골든(`selection-base.json`)의 그것과 같다. */
export interface SelectionBeforeGolden extends QGoldenHead {
  baseCommit: string;
  referenceTime: string;
  snapshots: Record<string, Record<string, unknown>>;
}

export interface QGoldenByName {
  "sales-off": SalesOffGolden;
  "selection-base.before": SelectionBeforeGolden;
}

/** `__golden__/<name>.json` 을 읽는다. 머리 두 칸이 비어 있으면 던진다. */
export function readQGolden<N extends QGoldenName>(name: N): QGoldenByName[N] {
  const path = join(dirname(fileURLToPath(import.meta.url)), `${name}.json`);
  const golden = JSON.parse(readFileSync(path, "utf8")) as QGoldenByName[N];
  if (typeof golden.source_commit !== "string" || golden.source_commit === "") throw new Error(`${name}.json 에 source_commit 이 없다`);
  if (typeof golden.extracted_by !== "string" || golden.extracted_by === "") throw new Error(`${name}.json 에 extracted_by 가 없다`);
  return golden;
}
