/**
 * 골든 뽑기 스크립트가 함께 쓰는 입력·기준 상수·출력 도우미다.
 *
 * 기준 커밋(`SOURCE_COMMIT`)에 있는 심볼만 부른다. 그 커밋에 없는 `withoutGender`·`syntheticSample604` 는
 * 같은 뜻을 이 파일 안에서 다시 적는다. 구현 모듈이 아니라 값으로만 뽑아야 구현이 바뀐 뒤에도 뽑은 값이 변하지 않는다.
 * 파일 위치 기준 `../` 가 골든을 쓰는 폴더다. 출력에 절대 경로를 넣지 않는다.
 */

import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "../../../../../packages/engines/src/index";

/** 골든을 뽑는 기준 커밋이다. epic root 가 갈라진 main 커밋(`git merge-base origin/main origin/epic/e2-e3-54-23`). */
export const SOURCE_COMMIT = "7734b7f6a19685e34d3bdad4f0d56bcdd0e89255";

/** 기준 시각 2026-09-06 0시(한국 시간). 기준 커밋의 고정 상수와 9시간 다르지만 같은 해다. */
export const R0 = new Date("2026-09-06T00:00:00+09:00");
export const R0_ISO = "2026-09-05T15:00:00.000Z";

export interface LabeledInput {
  label: string;
  input: BirthInput;
}

function withoutGender(input: BirthInput): BirthInput {
  const { gender: _gender, ...rest } = input;
  return rest;
}

function withoutTime(input: BirthInput): BirthInput {
  const { time: _time, ...rest } = input;
  return rest;
}

const P1: BirthInput = { date: "1990-05-17", time: "08:30", gender: "male" };
const P3: BirthInput = { date: "1985-11-03", gender: "female" };
const P5: BirthInput = { date: "2001-02-03", time: "23:40", gender: "male" };
const P6: BirthInput = { date: "1972-12-31", time: "00:10", gender: "female" };

/** P1~P6. P2·P4 는 성별 없는 입력이다. */
export const PERSONS: readonly LabeledInput[] = [
  { label: "P1", input: P1 },
  { label: "P2", input: withoutGender(P1) },
  { label: "P3", input: P3 },
  { label: "P4", input: withoutGender(P3) },
  { label: "P5", input: P5 },
  { label: "P6", input: P6 },
];

/** 출생 시각 기본 처리를 보는 입력 다섯. P3·P4 는 원래 시각이 없고 나머지는 시각을 지운다. */
export const NO_TIME_PERSONS: readonly LabeledInput[] = [
  { label: "P3", input: P3 },
  { label: "P4", input: withoutGender(P3) },
  { label: "P1-notime", input: withoutTime(P1) },
  { label: "P5-notime", input: withoutTime(P5) },
  { label: "P6-notime", input: withoutTime(P6) },
];

/**
 * 합성 표본 604명의 앞 14명. 표본 규칙(ADR-0026 2.6 절차 1)을 그대로 옮겼다.
 * 날짜는 1950-01-01 에서 `floor(i × 21915 / 604)` 일 뒤, 성별은 짝수가 남·홀수가 여, 시각은 `i mod 4 = 3` 이면 없음
 * 아니면 `(i × 7) mod 24` 시 정각이다.
 */
export function syntheticFirst14(): BirthInput[] {
  const base = Date.UTC(1950, 0, 1);
  return Array.from({ length: 14 }, (_, i) => {
    const days = Math.floor((i * 21915) / 604);
    const date = new Date(base + days * 86_400_000).toISOString().slice(0, 10);
    const gender = i % 2 === 0 ? ("male" as const) : ("female" as const);
    if (i % 4 === 3) return { date, gender };
    const hour = String((i * 7) % 24).padStart(2, "0");
    return { date, time: `${hour}:00`, gender };
  });
}

/** 저장소 루트 기준 `extracted_by` 명령 문자열이다. 환경 값 접두와 절대 경로가 없다. */
export function extractedBy(script: string): string {
  return `corepack pnpm exec vitest run --config test/acceptance/e2-e3-54-23/__golden__/extract/extract-vitest.config.ts test/acceptance/e2-e3-54-23/__golden__/extract/${script}`;
}

const GOLDEN_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** 골든 폴더(스크립트 위치 기준 `../`)에 JSON 을 쓰고 `GOLDEN_SHA256 <파일> <해시>` 줄을 낸다. */
export function writeGolden(fileName: string, data: unknown): string {
  const text = `${JSON.stringify(data, null, 2)}\n`;
  writeFileSync(resolve(GOLDEN_DIR, fileName), text);
  const sha = createHash("sha256").update(text).digest("hex");
  console.log(`GOLDEN_SHA256 ${fileName} ${sha}`);
  return sha;
}
