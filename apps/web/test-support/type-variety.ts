/**
 * 유형 가르기와 자기 칸을 보는 시험 도움(ADR-0079 6절).
 *
 * `apps/web/scripts/dump-readings.ts` 가 평 node 로도 읽으므로 `server-only` 를 정적으로 import 하지 않는다.
 * 점검 표본 B 는 앞 에픽의 `auditSample()` 이다.
 */

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  computeAxes,
  crossRead,
  deriveDomainCuts,
  typeKeyOf,
  ZERO_DOMAIN_CUTS,
  type DomainCuts,
  type TypeKey,
} from "@crossfate/axes";
import { computeBirthReadings, type BirthInput } from "@crossfate/engines";
import { birthCellView, type BirthCellView } from "@crossfate/narrate";

import type { CopyLocale } from "../i18n/config";
import { sortKeys } from "../scripts/sorted-json";
import { kstYear } from "../server/fortune-calendar/kst-period";
import { FIXED_READING_REFERENCE_TIME } from "../server/reading-reference-time";
import { buildResultReading } from "../server/result-view/result-reading";
import { auditSample, openSharedResult as openShared, resultSentences } from "./reading-accuracy";
import type { TypeVarietyBaseDump } from "./type-variety-base";

const DAY_MS = 86_400_000;
const BASE_DUMP_FILE = fileURLToPath(
  new URL("../../../test/acceptance/type-variety/fixtures/base-dump.json", import.meta.url),
);

// ---------------------------------------------------------------- 표본

export const AUDIT_SAMPLE_A_SIZE = 1200;
/** 표본 날짜가 걸치는 일수. 표본 B 와 같다. */
const AUDIT_DAY_SPAN = 40_177;
/** 표본 B 의 날짜 간격이 33·34일이라 17일을 밀면 같은 날짜가 없다. */
const AUDIT_DAY_SHIFT = 17;

const pad = (value: number, width = 2) => String(value).padStart(width, "0");

/** 가르는 값을 정하는 표본. 넷 가운데 하나는 시각이 없다. */
export function auditSampleA(): readonly { id: string; input: BirthInput }[] {
  return Array.from({ length: AUDIT_SAMPLE_A_SIZE }, (_, j) => {
    const day = Math.floor((j * AUDIT_DAY_SPAN) / AUDIT_SAMPLE_A_SIZE) + AUDIT_DAY_SHIFT;
    const input: BirthInput = {
      date: new Date(Date.UTC(1920, 0, 1) + day * DAY_MS).toISOString().slice(0, 10),
      ...(j % 4 === 1 ? {} : { time: `${pad((j * 11 + 5) % 24)}:${pad((j * 17 + 3) % 60)}` }),
      gender: j % 2 === 0 ? "female" : "male",
      lat: 37.5665,
      lon: 126.978,
      tzOffsetMinutes: 540,
    };
    return { id: `audit-a-${pad(j, 4)}`, input };
  });
}

/** 두 표본에 함께 든 입력의 수. 0 이어야 한다. */
export function auditSamplesDisjoint(): number {
  const keyOf = (input: BirthInput) => JSON.stringify(sortKeys(input));
  const inB = new Set(auditSample().map(({ input }) => keyOf(input)));
  return auditSampleA().filter(({ input }) => inB.has(keyOf(input))).length;
}

/** 표본 A 로 갓 잰 가르는 값. 생성 파일을 읽지 않는다. */
export function domainCutsFromSampleA(): DomainCuts {
  return deriveDomainCuts(auditSampleA().map(({ input }) => computeAxes(input).subAxes));
}

/** 표본 B 마다 옛 규칙과 새 가르는 값의 유형 키. */
export function auditTypeKeys(cuts: DomainCuts): readonly { id: string; before: TypeKey; after: TypeKey }[] {
  return auditSample().map(({ id, input }) => {
    const { verdicts } = crossRead(computeBirthReadings(input));
    return { id, before: typeKeyOf(verdicts, ZERO_DOMAIN_CUTS), after: typeKeyOf(verdicts, cuts) };
  });
}

/** 새 가르는 값에서 유형 키가 바뀌는 표본 B 의 id. 번호 순이다. */
export function changedAuditIds(): readonly string[] {
  return auditTypeKeys(domainCutsFromSampleA())
    .filter(({ before, after }) => before !== after)
    .map(({ id }) => id);
}

// ---------------------------------------------------------------- 바꾸기 전 덤프

export async function loadTypeVarietyBaseDump(): Promise<TypeVarietyBaseDump> {
  return JSON.parse(await readFile(BASE_DUMP_FILE, "utf8")) as TypeVarietyBaseDump;
}

// ---------------------------------------------------------------- 유형 키와 자기 칸

/** 자기 칸을 거치지 않고 판정만으로 낸 유형 키. */
export function typeKeyWithoutBirthCell(input: BirthInput): TypeKey {
  return computeAxes(input).typeKey;
}

/** 운영 결과 읽기가 낸 유형 키. */
export async function typeKeyFromResult(input: BirthInput): Promise<TypeKey> {
  const reading = await buildResultReading(input, "ko", FIXED_READING_REFERENCE_TIME, {
    summaryYear: kstYear(FIXED_READING_REFERENCE_TIME),
  });
  return reading.typeKey;
}

export function birthCellOutput(input: BirthInput): BirthCellView | null {
  return birthCellView(input, "ko");
}

/** 유형 키·문장 코드·자기 칸을 키 순서로 세운 JSON 글이다. */
export async function typeVarietyFingerprint(input: BirthInput): Promise<string> {
  const cell = birthCellOutput(input);
  const value = {
    typeKey: await typeKeyFromResult(input),
    codes: (await resultSentences(input, "ko")).codes,
    birthCell: cell === null ? null : { index: cell.index, name: cell.name, text: cell.text },
  };
  return JSON.stringify(sortKeys(value));
}

/** 심은 공유 결과를 운영 읽기 경로로 연다. 자기 칸은 개인 결과에만 있다. */
export async function openSharedResult(
  kind: "personal" | "group" | "compat",
  id: string,
  locale: CopyLocale,
): Promise<{ typeKeys: readonly TypeKey[]; sentenceCodes: readonly string[]; birthCell: BirthCellView | null }> {
  const opened = await openShared(kind, id, locale);
  if (kind !== "personal") return { ...opened, birthCell: null };
  const { store } = await import("../lib/db");
  const stored = await store().getReading(id);
  return { ...opened, birthCell: stored === null ? null : birthCellView(stored.input, locale) };
}

// ---------------------------------------------------------------- 경계

const SOURCE_FILE = /\.(?:[cm]?[jt]s|[jt]sx)$/;
/** `from "…"`·`import "…"`·`import("…")`·`require("…")` 의 따옴표 안. */
const MODULE_SPECIFIER = /(?:\bfrom|\bimport|\brequire)\s*\(?\s*(["'`])([^"'`]+)\1/g;
/** `import … from`·`export … from` 이 진입점에서 꺼내는 이름 묶음. */
const NAMED_FROM = /\{([^{}]*)\}\s*from\s*(["'])([^"']+)\2/g;
const BIRTH_CELL_NAME = /birth_?cell|\b(?:dateIndexOf|cellIndexOf|ipchunDdiOf)\b/i;

/**
 * 축 판정(`packages/axes/src`)이 자기 칸을 가져온 자리. 칸이 유형 판정에 끼어들지 않는지 본다.
 * 파일 경로에 `birth-cell` 이 든 것과 진입점에서 칸 이름을 꺼낸 것을 함께 찾는다.
 */
export async function findAxesImportsOfBirthCell(
  rootDir: string,
): Promise<readonly { file: string; specifier: string }[]> {
  const base = "packages/axes/src";
  const entries = await readdir(path.join(rootDir, base), { recursive: true });
  const files = entries
    .filter((entry) => SOURCE_FILE.test(entry))
    .map((entry) => path.posix.join(base, entry.split(path.sep).join("/")))
    .sort();
  const found: { file: string; specifier: string }[] = [];
  for (const file of files) {
    const source = await readFile(path.join(rootDir, file), "utf8");
    const byPath = [...source.matchAll(MODULE_SPECIFIER)]
      .map((match) => match[2]!)
      .filter((specifier) => specifier.includes("birth-cell"));
    const byName = [...source.matchAll(NAMED_FROM)]
      .filter((match) => BIRTH_CELL_NAME.test(match[1]!) && !match[3]!.includes("birth-cell"))
      .map((match) => match[3]!);
    for (const specifier of [...byPath, ...byName]) found.push({ file, specifier });
  }
  return found;
}
