/**
 * 커밋된 골든 JSON 을 읽는다. CI 는 git 을 부르지 않고 이 파일들만 읽는다.
 * 대상 아이디는 골든 안에서 `<subject>` 로 적혀 있어서 추출과 비교 시험이 같은 `maskSubject` 로 바꿔 견준다.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type GoldenName = "checkout-request" | "checkout-status" | "form-fields" | "form-errors";

export interface GoldenHead {
  source_commit: string;
  extracted_by: string;
}

export const SUBJECT_PLACEHOLDER = "<subject>";

/** `__golden__/<name>.json` 을 읽는다. 머리 두 칸이 비어 있으면 던진다. */
export function readGolden<T extends object = Record<string, unknown>>(name: GoldenName): GoldenHead & T {
  const path = join(dirname(fileURLToPath(import.meta.url)), `${name}.json`);
  const golden = JSON.parse(readFileSync(path, "utf8")) as GoldenHead & T;
  if (typeof golden.source_commit !== "string" || golden.source_commit === "") throw new Error(`${name}.json 에 source_commit 이 없다`);
  if (typeof golden.extracted_by !== "string" || golden.extracted_by === "") throw new Error(`${name}.json 에 extracted_by 가 없다`);
  return golden;
}

/** 값 안의 모든 문자열에서 대상 아이디를 `<subject>` 로 바꾼다. 키와 문자열이 아닌 값은 그대로 둔다. */
export function maskSubject<T>(value: T, subjectId: string): T {
  if (subjectId === "") throw new Error("대상 아이디가 비어 있다");
  if (typeof value === "string") return value.split(subjectId).join(SUBJECT_PLACEHOLDER) as T;
  if (Array.isArray(value)) return value.map((item) => maskSubject(item, subjectId)) as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, maskSubject(child, subjectId)])) as T;
  }
  return value;
}
