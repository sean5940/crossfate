/**
 * 되돌리기 전 골든(`__golden__/pre-revert.json`)을 읽는다. 파일을 뽑는 쪽은 `extract-pre-revert.golden.ts` 다.
 *
 * 파일이 없거나 JSON 이 깨졌으면 던지지 않고 빈 값을 낸다. 시험이 TypeError 가 아니라 assertion 으로 실패하게 하려는 것이다.
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { Box } from "./screen-reading";

export interface Golden {
  source_commit: string;
  extracted_by: string;
  art_version: string;
  boxes: { result: Box[]; typePage: Box[]; match: Box[] };
}

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const GOLDEN_FILE = "test/acceptance/epic-20261122/__golden__/pre-revert.json";

export function readGolden(): Golden {
  try {
    return JSON.parse(readFileSync(join(REPO_ROOT, GOLDEN_FILE), "utf8")) as Golden;
  } catch {
    return { source_commit: "", extracted_by: "", art_version: "", boxes: { result: [], typePage: [], match: [] } };
  }
}
