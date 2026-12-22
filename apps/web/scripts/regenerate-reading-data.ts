/**
 * 결과 계산에서 나오는 생성 파일(시기 보정 상수·세부형 표·유형 페이지 자료·골든)을 한 번에 다시 만드는 CLI 다(ADR-0073 2.6).
 * 시계·난수·네트워크·git 을 읽지 않아 같은 코드로 두 번 돌리면 바이트까지 같은 파일이 나온다.
 *
 * 사용법: `node apps/web/scripts/regenerate-reading-data.ts [--check] [--report <json 경로>] [--out-dir <디렉터리>] [--base <json 경로>]`
 * - 인자가 없으면 저장소 파일을 덮어쓴다. 시기 보정이나 세부형 표가 바뀌면 새 값으로 한 번 더 돈다.
 * - `--out-dir` 은 저장소 대신 그 디렉터리에 같은 상대 경로로 쓴다.
 * - `--check` 는 임시 디렉터리에 쓰고 저장소 파일과 바이트로 견준다.
 * - `--base` 는 갈래별 영향을 견줄 덤프(`dump-calendar-base.ts`)다. 빼면 인수 시험 자료의 `base-dump.json` 을 읽는다.
 * 종료 코드: 0 성공, 1 `--check` 불일치나 실패, 2 시기 보정이 유형 32개를 모두 내는 값을 못 찾음,
 * 3 갈래를 모두 끈 계산이 덤프와 다름
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import type { SubAxisId, SubtypeRule } from "@crossfate/axes";
import type { CalcCorrection } from "@crossfate/engines/internal/corrections";

import { runCalibration as calibrateTiming } from "./calibrate-timing.ts";
import { WEAK_LIFT_MAX } from "./content/build-type-profiles.ts";
import { buildJudgmentRegressionGolden } from "./dump-judgment-regression.ts";
import { buildSelectionGolden } from "./ops/dump-selection.ts";
import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import { calibrateFromAxes } from "./ops/subtype-table.ts";
import { sortedJson } from "./sorted-json.ts";
import type { FingerprintValue } from "../test-support/reading-accuracy.ts";
import type { CalendarBaseDump } from "../test-support/reading-calendar.ts";

const USAGE =
  "사용법: node apps/web/scripts/regenerate-reading-data.ts [--check] [--report <json 경로>] [--out-dir <디렉터리>] [--base <json 경로>]";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const DEFAULT_REPORT = join(REPO_ROOT, "apps/web/test-results/reading-regen-impact.json");

const TIMING_CALIBRATION = "packages/axes/src/timing/calibration.generated.ts";
const TIMING_SPEC_DOC = "docs/superpowers/specs/2026-09-06-crossfate-design.md";
const SUBTYPE_TABLE = "packages/axes/src/subtypes.generated.ts";
const TYPE_PROFILES = "apps/web/content/type-pages/type-system-profiles.generated.json";
const SELECTION_GOLDEN = "apps/web/server/results/__fixtures__/selection-base.json";
const JUDGMENT_GOLDEN = "apps/web/test-support/__fixtures__/judgment-regression-base.json";

/** 다시 만드는 파일의 저장소 상대 경로. 만드는 순서다. */
export const READING_REGEN_OUTPUTS: readonly string[] = [
  TIMING_CALIBRATION,
  TIMING_SPEC_DOC,
  SUBTYPE_TABLE,
  TYPE_PROFILES,
  SELECTION_GOLDEN,
  JUDGMENT_GOLDEN,
];

/** 뒤 단계의 셈이 상수로 읽는 파일이다. 이 둘이 바뀌면 뒤 산출물은 옛 상수로 셈한 값이다. */
const UPSTREAM_OUTPUTS: readonly string[] = [TIMING_CALIBRATION, SUBTYPE_TABLE];

/** 골든의 `baseCommit` 칸에 적는 커밋. git 에서 읽지 않으려고 상수로 둔다. 골든을 다시 뽑기 직전의 에픽 커밋이다. */
export const READING_REGEN_GOLDEN_BASE: string = "4adcec02053aab180cf09aca627b124fd3a21f17";

/** 시기 보정이 유형 32개를 모두 내는 척도를 찾지 못했다. */
class TimingCalibrationError extends Error {}

/** 갈래를 모두 끈 계산이 바꾸기 전 덤프와 다르다. 이때 갈래별 비율은 믿을 수 없다. */
class BaseDumpMismatchError extends Error {}

/** 한 갈래를 켰을 때 달라진 건수의 비율(0 이상 1 이하). */
export interface BranchImpact {
  resultChanged: number;
  typeKeyChanged: number;
}

export interface ReadingRegenImpact {
  sampleSize: number;
  typeKeyChangedRatio: number;
  axisFlippedRatio: Readonly<Record<SubAxisId | "E", number>>;
  typePagePathsUnchanged: boolean;
  /** 갈래를 모두 켰을 때와 하나씩만 켰을 때 바뀐 비율. 갈래 비율을 더해도 전체와 같지 않다. */
  total: BranchImpact;
  branches: Readonly<Record<CalcCorrection, BranchImpact>>;
}

function timingCalibrationSource(cuts: readonly [number, number], scale: number): string {
  return `/**
 * 시기 축 보정 상수. \`node apps/web/scripts/regenerate-reading-data.ts\` 가 만든다. 손으로 고치지 않는다.
 * 합성 604명 표본으로 정한 값이다(\`apps/web/scripts/calibrate-timing.ts\`).
 */

export const TIMING_BAND_CUTS: Readonly<{ withGender: readonly [number, number] }> = {
  withGender: [${cuts.join(", ")}],
};

export const E2_E3_SCALE: number = ${scale};
`;
}

function replaceOnce(text: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(text)) throw new Error(`설계 스펙 문서의 시기 축 블록에서 ${pattern.source} 줄을 찾지 못했다.`);
  return text.replace(pattern, replacement);
}

/** 설계 스펙 문서의 `timing-axis-spec` 표지 블록에서 컷과 척도만 바꾼다. */
export function rewriteTimingSpecDoc(markdown: string, cuts: readonly [number, number], scale: number): string {
  const begin = markdown.indexOf("<!-- timing-axis-spec:begin -->");
  const end = markdown.indexOf("<!-- timing-axis-spec:end -->", begin);
  if (begin < 0 || end < 0) throw new Error("설계 스펙 문서에 timing-axis-spec 표지가 없다.");
  const withCuts = replaceOnce(
    markdown.slice(begin, end),
    /"bandCutsWithGender": \[[^\]]*\]/,
    `"bandCutsWithGender": [${cuts.join(", ")}]`,
  );
  return markdown.slice(0, begin) + replaceOnce(withCuts, /"scale": [\d.]+/, `"scale": ${scale}`) + markdown.slice(end);
}

function subtypeTableSource(rows: readonly (readonly [string, SubtypeRule | null])[]): string {
  const lines = rows.map(
    ([typeKey, rule]) => `  "${typeKey}": ${rule === null ? "null" : `{ axis: "${rule.axis}", cut: ${rule.cut} }`},`,
  );
  return `/**
 * 세부형 표. \`node apps/web/scripts/regenerate-reading-data.ts\` 가 만든다. 손으로 고치지 않는다.
 * 합성 604명 표본을 센 값이고 \`null\` 은 표본에서 한 명만 받아 나눌 수 없는 대유형이다.
 */
import type { TypeKey } from "./keys";
import type { SubtypeRule } from "./subtypes";

export const SUBTYPE_SPEC: Readonly<Record<TypeKey, SubtypeRule | null>> = {
${lines.join("\n")}
};
`;
}

async function buildSubtypeTable(): Promise<string> {
  const { TYPE_KEYS, computeAxes } = await import("@crossfate/axes");
  const { syntheticSample604 } = await import("../test-support/timing-sample.ts");
  const { spec, failed } = await calibrateFromAxes(syntheticSample604().map(({ input }) => computeAxes(input)));
  if (failed !== undefined && failed.length > 0) {
    throw new Error(`세부형을 정하지 못한 대유형: ${failed.map(({ typeKey, n }) => `${typeKey}(표본 ${n}명)`).join(", ")}`);
  }
  return subtypeTableSource(
    TYPE_KEYS.map((typeKey) => {
      const rule = spec[typeKey];
      if (rule === undefined) throw new Error(`세부형 표에 대유형이 없다: ${typeKey}`);
      return [typeKey, rule] as const;
    }),
  );
}

async function buildTypeProfilesText(): Promise<string> {
  const { buildTypeProfiles, serializeTypeProfiles } = await import("../server/type-pages/type-profiles.ts");
  const file = buildTypeProfiles();
  const weak = Object.entries(file.maxLiftBySystem).filter(([, lift]) => lift < WEAK_LIFT_MAX);
  if (weak.length > 0) throw new Error(`끌림이 약한 체계: ${weak.map(([system, lift]) => `${system} ${lift}`).join(", ")}`);
  return serializeTypeProfiles(file);
}

/** 값이 같으면 참이다. 수는 1e-9 까지 다른 것을 같다고 본다. */
function sameValue(a: unknown, b: unknown): boolean {
  if (typeof a === "number" && typeof b === "number") return a === b || Math.abs(a - b) <= 1e-9;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return a === b;
  const [left, right] = [Object.entries(a), Object.entries(b)];
  return (
    Array.isArray(a) === Array.isArray(b) &&
    left.length === right.length &&
    left.every(([key, value]) => key in b && sameValue(value, (b as Record<string, unknown>)[key]))
  );
}

/**
 * 덤프와 견줄 지문 값. 세부형 문장 코드(`subtype32.<세부형>.<순번>`)는 대유형 문장 자리로 되돌린다.
 * 어느 세부형인지는 이 스크립트가 다시 만드는 세부형 표가 정하므로 계산이 그대로여도 새 표에서는 덤프와 다르다.
 */
function comparableFingerprint(fingerprint: string): FingerprintValue {
  const value = JSON.parse(fingerprint) as FingerprintValue;
  const typeSentence = /^(?:subtype32\.[^.]+|domain\.[AB]_(?:positive|negative))\.(\d+)$/;
  return { ...value, codes: value.codes.map((code) => code.replace(typeSentence, "type.$1")) };
}

/** 갈래를 모두 끈 지문이 덤프와 같은지 본다. 덤프 글을 읽을 수 없어도 다른 것이다. */
function sameFingerprint(before: string, dumped: string): boolean {
  if (before === dumped) return true;
  try {
    return sameValue(comparableFingerprint(before), comparableFingerprint(dumped));
  } catch {
    return false;
  }
}

/**
 * 점검 표본마다 바꾸기 전 덤프와 지금 계산을 견주고, 갈래를 하나씩만 켠 계산을 모두 끈 계산과 견준다.
 * 한 결과를 여러 갈래가 함께 바꿀 수 있어 갈래 비율의 합은 전체 비율과 같지 않다.
 */
async function measureImpact(baseDump: CalendarBaseDump): Promise<ReadingRegenImpact> {
  const { SUB_AXIS_IDS, TYPE_KEYS } = await import("@crossfate/axes");
  const { CALC_CORRECTIONS, NO_CORRECTIONS } = await import("@crossfate/engines/internal/corrections");
  const { readingFingerprint, readingFingerprintWith } = await import("../test-support/reading-accuracy.ts");
  const { calendarAuditSample } = await import("../test-support/reading-calendar.ts");
  const { typePagePath } = await import("../server/type-pages/type-page-content.ts");

  const sample = calendarAuditSample();
  const dumped = new Map(baseDump.samples.map((row) => [row.id, row]));
  const ids: readonly (SubAxisId | "E")[] = [...SUB_AXIS_IDS, "E"];
  const flipped = new Map(ids.map((id) => [id, 0]));
  const flip = (id: SubAxisId | "E") => flipped.set(id, (flipped.get(id) ?? 0) + 1);
  const parse = (fingerprint: string) => JSON.parse(fingerprint) as FingerprintValue;
  const total = { resultChanged: 0, typeKeyChanged: 0 };
  const branches = new Map(CALC_CORRECTIONS.map((id) => [id, { resultChanged: 0, typeKeyChanged: 0 }]));
  const count = (tally: { resultChanged: number; typeKeyChanged: number }, before: string, after: string) => {
    if (before === after) return;
    tally.resultChanged += 1;
    if (parse(before).typeKey !== parse(after).typeKey) tally.typeKeyChanged += 1;
  };

  for (const { id, input } of sample) {
    const old = dumped.get(id);
    if (old === undefined) throw new Error(`바꾸기 전 덤프에 표본이 없다: ${id}`);
    const before = await readingFingerprintWith(input, NO_CORRECTIONS);
    if (!sameFingerprint(before, old.fingerprint)) {
      throw new BaseDumpMismatchError(`갈래를 모두 끈 계산이 바꾸기 전 덤프와 다르다: ${id}`);
    }
    const after = await readingFingerprint(input);
    // 부동소수 오차가 바뀐 결과로 세이지 않게 덤프와 같다고 확인한 `before` 로 견준다.
    count(total, before, after);
    for (const [branch, tally] of branches) {
      count(tally, before, await readingFingerprintWith(input, new Set([branch])));
    }

    const [then, now] = [parse(before), parse(after)];
    for (const axis of SUB_AXIS_IDS) {
      if (Math.sign(now.subAxes[axis]) !== Math.sign(then.subAxes[axis])) flip(axis);
    }
    if (now.timingTitle !== then.timingTitle) flip("E");
  }

  const ratioOf = ({ resultChanged, typeKeyChanged }: BranchImpact): BranchImpact => ({
    resultChanged: resultChanged / sample.length,
    typeKeyChanged: typeKeyChanged / sample.length,
  });
  const paths = TYPE_KEYS.map((typeKey) => typePagePath(typeKey));
  return {
    sampleSize: sample.length,
    total: ratioOf(total),
    branches: Object.fromEntries([...branches].map(([id, tally]) => [id, ratioOf(tally)])) as Record<
      CalcCorrection,
      BranchImpact
    >,
    typeKeyChangedRatio: total.typeKeyChanged / sample.length,
    axisFlippedRatio: Object.fromEntries([...flipped].map(([id, count]) => [id, count / sample.length])) as Record<
      SubAxisId | "E",
      number
    >,
    typePagePathsUnchanged: JSON.stringify(paths) === JSON.stringify(baseDump.typePagePaths),
  };
}

/** 생성 파일을 `outDir`(기본값은 저장소) 아래에 쓴다. 모두 만든 뒤에 쓰므로 도중에 실패하면 한 파일도 바뀌지 않는다. */
export async function regenerateReadingData(options: {
  outDir?: string;
  baseDump: CalendarBaseDump;
}): Promise<{ files: readonly { path: string; bytes: Uint8Array }[]; impact: ReadingRegenImpact }> {
  const { bandCutsWithGender: cuts, scale } = await calibrateTiming();
  if (scale === null) throw new TimingCalibrationError("시기 보정이 유형 32개를 모두 내는 척도를 찾지 못했다.");

  const texts: Record<string, string> = {
    [TIMING_CALIBRATION]: timingCalibrationSource(cuts, scale),
    [TIMING_SPEC_DOC]: rewriteTimingSpecDoc(readFileSync(join(REPO_ROOT, TIMING_SPEC_DOC), "utf8"), cuts, scale),
    [SUBTYPE_TABLE]: await buildSubtypeTable(),
    [TYPE_PROFILES]: await buildTypeProfilesText(),
    [SELECTION_GOLDEN]: sortedJson({ baseCommit: READING_REGEN_GOLDEN_BASE, ...(await buildSelectionGolden()) }),
    [JUDGMENT_GOLDEN]: sortedJson({ baseCommit: READING_REGEN_GOLDEN_BASE, ...(await buildJudgmentRegressionGolden()) }),
  };
  const files = READING_REGEN_OUTPUTS.map((path) => {
    const text = texts[path];
    if (text === undefined) throw new Error(`만들지 않은 생성 파일이 목록에 있다: ${path}`);
    return { path, bytes: Buffer.from(text, "utf8") };
  });
  const impact = await measureImpact(options.baseDump);

  for (const { path, bytes } of files) {
    const target = join(options.outDir ?? REPO_ROOT, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  return { files, impact };
}

/** 표준 출력 한 줄. 비율은 소수 넷째 자리까지 적는다. */
export function formatImpactLine(impact: ReadingRegenImpact): string {
  const flipped = Object.entries(impact.axisFlippedRatio).map(([id, ratio]) => `${id}:${ratio.toFixed(4)}`);
  return `READING_REGEN_IMPACT sample=${impact.sampleSize} typeKeyChanged=${impact.typeKeyChangedRatio.toFixed(4)} axisFlipped=${flipped.join(",")}`;
}

/** 갈래마다 `결과가 바뀐 비율/유형 키가 바뀐 비율` 을 적은 한 줄. */
export function formatBranchLine(impact: ReadingRegenImpact): string {
  const { sampleSize, total, branches } = impact;
  const ratios = ({ resultChanged, typeKeyChanged }: BranchImpact) =>
    `${resultChanged.toFixed(4)}/${typeKeyChanged.toFixed(4)}`;
  const { thai_source, lunar_ut, clock_history, longitude, late_zi_rule } = branches;
  const ordered = { all: total, thai_source, lunar_ut, clock_history, longitude, late_zi_rule };
  const parts = Object.entries(ordered).map(([id, branch]) => `${id}=${ratios(branch)}`);
  return `READING_REGEN_BRANCHES sample=${sampleSize} ${parts.join(" ")}`;
}

/** 저장소 파일의 바이트다. 없는 파일은 null 이다. */
function committedBytes(path: string): Buffer | null {
  const file = join(REPO_ROOT, path);
  return existsSync(file) ? readFileSync(file) : null;
}

/** 새 상수를 읽은 프로세스에서 같은 명령을 다시 돈다. 앞 단계가 더 바뀌지 않으면 그 프로세스에서 끝난다. */
function rerun(argv: readonly string[]): OpsResult {
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...argv], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const lines = `${child.stdout ?? ""}${child.stderr ?? ""}`.split("\n").filter((line) => line !== "");
  const { status } = child;
  return { exitCode: status === 0 || status === 2 || status === 3 ? status : 1, lines };
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let values: { check?: boolean; report?: string; "out-dir"?: string; base?: string };
  try {
    values = parseArgs({
      args: argv,
      options: {
        check: { type: "boolean" },
        report: { type: "string" },
        "out-dir": { type: "string" },
        base: { type: "string" },
      },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  const { check = false, report = DEFAULT_REPORT, "out-dir": outDirArg, base } = values;
  if (check && outDirArg !== undefined) return { exitCode: 1, lines: ["--check 와 --out-dir 은 함께 쓸 수 없다.", USAGE] };

  const checkDir = check ? mkdtempSync(join(tmpdir(), "reading-regen-")) : undefined;
  try {
    const { loadCalendarBaseDump } = await import("../test-support/reading-calendar.ts");
    const baseDump =
      base === undefined ? await loadCalendarBaseDump() : (JSON.parse(readFileSync(base, "utf8")) as CalendarBaseDump);
    const outDir = checkDir ?? outDirArg;
    const committed = new Map(READING_REGEN_OUTPUTS.map((path) => [path, committedBytes(path)]));
    const { files, impact } = await regenerateReadingData({ baseDump, ...(outDir === undefined ? {} : { outDir }) });
    const changed = files.filter(({ path, bytes }) => !committed.get(path)?.equals(bytes)).map(({ path }) => path);
    const upstreamChanged = changed.some((path) => UPSTREAM_OUTPUTS.includes(path));
    if (outDir === undefined && upstreamChanged) return rerun(argv);

    mkdirSync(dirname(report), { recursive: true });
    writeFileSync(report, sortedJson(impact));
    const lines = [formatImpactLine(impact), formatBranchLine(impact)];
    if (upstreamChanged) {
      lines.push("시기 보정이나 세부형 표가 저장소와 다르다. 나머지 파일은 저장소의 옛 상수로 셈했으니 인자 없이 다시 돌린다.");
    }
    if (check && changed.length > 0) {
      return { exitCode: 1, lines: [...lines, "저장소 파일과 다른 생성 파일", ...changed] };
    }
    lines.push(check ? `생성 파일 ${files.length}개가 저장소와 같다.` : `생성 파일 ${files.length}개를 썼다: ${outDir ?? REPO_ROOT}`);
    return { exitCode: 0, lines };
  } catch (error) {
    return {
      exitCode: error instanceof TimingCalibrationError ? 2 : error instanceof BaseDumpMismatchError ? 3 : 1,
      lines: [`실패: ${error instanceof Error ? error.message : String(error)}`],
    };
  } finally {
    if (checkDir !== undefined) rmSync(checkDir, { recursive: true, force: true });
  }
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(ops/alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
