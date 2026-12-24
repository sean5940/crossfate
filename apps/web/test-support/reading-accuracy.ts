/**
 * 결과 정확도 수정 에픽의 시험 도움(ADR 6절).
 *
 * 표본 1200건, 결과 읽기에서 뽑은 문장 코드, 바꾸기 전 덤프, 기준값 읽기, 망 차단, 시험용 공유 결과를 둔다.
 * `apps/web/scripts/dump-reading-base.ts` 가 평 node 로도 읽으므로 `server-only` 를 정적으로 import 하지 않는다.
 * 저장소와 결과 읽기 소스는 부르는 함수 안에서 가져온다. 그 함수는 vitest 에서 `server-only` 를 대체한 시험만 부른다.
 */

import dns from "node:dns";
import { readdirSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import net from "node:net";
import path from "node:path";
import tls from "node:tls";
import { fileURLToPath } from "node:url";

import {
  axesOfReadings,
  type DomainCuts,
  type SubAxisId,
  type TimingDirection,
  type TypeKey,
} from "@crossfate/axes";
import {
  ascendant,
  computeAll,
  moonLongitude,
  sunLongitude,
  type BirthInput,
  type Branch,
  type Stem,
  type TenGod,
  type ThaiDayKey,
} from "@crossfate/engines";
import {
  ALL_CORRECTIONS,
  computeAllWith,
  computeBirthReadingsWith,
  type CalcCorrection,
} from "@crossfate/engines/internal/corrections";
import { buildLuckReport, isChildChapter, pack, timingSentenceEntries } from "@crossfate/narrate";

import type { CopyLocale } from "../i18n/config";
import type { D1Database } from "../lib/db/d1";
import { sortKeys } from "../scripts/sorted-json";
import { kstYear } from "../server/fortune-calendar/kst-period";
import { FIXED_READING_REFERENCE_TIME } from "../server/reading-reference-time";
import { buildResultReading, type ComputeReadings } from "../server/result-view/result-reading";
import type { ResultReading, SentenceSource } from "../server/result-view/result-reading-source";
import { tenGodName } from "../server/result-view/sentence-sources";
import { TIMING_ITEM_SYSTEM } from "../server/result-view/timing-item";

const DAY_MS = 86_400_000;
const FIXTURE_DIR = fileURLToPath(
  new URL("../../../test/acceptance/reading-accuracy-fix/fixtures", import.meta.url),
);

// ---------------------------------------------------------------- 표본

export const AUDIT_SAMPLE_SIZE = 1200;
/** 표본 날짜가 걸치는 일수. 1920-01-01 부터 2029-12-31 까지다. */
const AUDIT_DAY_SPAN = 40_177;

const pad = (value: number, width: number) => String(value).padStart(width, "0");

/** 난수 없이 번호만으로 정하는 합성 출생 입력이다. 넷 가운데 하나는 시각이 없다. */
export function auditSample(): readonly { id: string; input: BirthInput }[] {
  return Array.from({ length: AUDIT_SAMPLE_SIZE }, (_, i) => {
    const date = new Date(Date.UTC(1920, 0, 1) + Math.floor((i * AUDIT_DAY_SPAN) / AUDIT_SAMPLE_SIZE) * DAY_MS);
    const time = i % 4 === 3 ? undefined : `${pad((i * 7) % 24, 2)}:${pad((i * 13) % 60, 2)}`;
    const input: BirthInput = {
      date: date.toISOString().slice(0, 10),
      ...(time === undefined ? {} : { time }),
      gender: i % 2 === 0 ? "male" : "female",
      lat: 37.5665,
      lon: 126.978,
      tzOffsetMinutes: 540,
    };
    return { id: `audit-${pad(i, 4)}`, input };
  });
}

// ---------------------------------------------------------------- 바꾸기 전 덤프와 기준값

export interface ReadingBaseDump {
  baseCommit: string;
  samples: readonly {
    id: string;
    typeKey: TypeKey;
    subAxes: Readonly<Record<SubAxisId, number>>;
    e2: number;
    thaiDayKey: ThaiDayKey;
    timingTitle: TimingDirection;
    sentenceCodes: readonly string[];
  }[];
  /** 일간 10개 × 지지 12개. */
  branchTenGods: readonly { dayMaster: Stem; branch: Branch; tenGod: TenGod }[];
  moonTimes: readonly { utc: string; sun: number; moon: number; asc: number; lat: number; lon: number }[];
  typePagePaths: readonly string[];
  /** 행은 `table` 칸에 표 이름을 담고 나머지 칸은 그 표의 칸 그대로다. */
  legacyShares: readonly {
    kind: "personal" | "group" | "compat";
    id: string;
    rows: Readonly<Record<string, unknown>>[];
  }[];
}

const readFixture = async <T>(name: string): Promise<T> =>
  JSON.parse(await readFile(path.join(FIXTURE_DIR, `${name}.json`), "utf8")) as T;

export function loadBaseDump(): Promise<ReadingBaseDump> {
  return readFixture<ReadingBaseDump>("base-dump");
}

export interface ReferenceSet<T> {
  source: string;
  extractedAt: string;
  values: readonly T[];
}

export function loadReferenceSet<T>(
  name: "saju-branch-ten-gods" | "thai-day-boundaries" | "moon-longitudes",
): Promise<ReferenceSet<T>> {
  return readFixture<ReferenceSet<T>>(name);
}

// ---------------------------------------------------------------- 결과 문장

/**
 * 문장 출처를 문장 코드로 옮긴다. 시기 문장은 `timing-reconcile.ts` 의 코드와 같은 이름이고
 * 나머지는 `<체계>.<판정>.<자리>` 다.
 */
export function sentenceCodeOf({ system, verdict, slot }: SentenceSource): string {
  if (system === TIMING_ITEM_SYSTEM) return `timing.${verdict}`;
  const axis = system === "axis" ? /^(E[123])_(.+)$/.exec(verdict) : null;
  if (axis === null) return `${system}.${verdict}.${slot}`;
  const [, id, side] = axis as unknown as [string, string, string];
  if (side === "neutral") return `neutral.${id}`;
  const sideName = id === "E2" ? ({ positive: "early", negative: "late" }[side] ?? side) : side;
  return `${id.toLowerCase()}.${sideName}.${slot}`;
}

/** 시기 영역이 내는 문장의 코드면 참이다. */
export function isTimingCode(code: string): boolean {
  return /^(timing|neutral|e[123]|domain\.E_)/.test(code);
}

function sourceLabel(code: string, locale: CopyLocale): string {
  const [head, side, slot] = code.split(".") as [string, string, string | undefined];
  if (head === "timing") return `TIMING_SENTENCES[${locale}].${side}`;
  if (head === "neutral") return `TIMING_NEUTRAL_SENTENCES[${locale}].${side}`;
  if (head === "domain") return `locales/${locale}/domains.json E (${side}, ${slot})`;
  if (head === "e2" && side === "mid") return `E2_E3_TRAIT_SENTENCES[${locale}].e2.mid[${slot}]`;
  return `locales/${locale}/axes.json ${head.toUpperCase()} (${side}, ${slot})`;
}

/** 시기 영역 문장 목록. 방향을 분류할 때 코드·글·글이 적힌 자리를 함께 본다. */
export function timingSentenceCatalog(
  locale: CopyLocale,
): readonly { code: string; text: string; source: string }[] {
  return timingSentenceEntries(locale).map(({ code, text }) => ({ code, text, source: sourceLabel(code, locale) }));
}

/** 상세 리포트의 문장 코드. 구간 문장은 대운 십신으로, 전환점은 넘어가는 쪽으로 고른다. */
function luckReportCodes(input: BirthInput, locale: CopyLocale, compute: ComputeReadings): string[] {
  const readings = compute(input, FIXED_READING_REFERENCE_TIME);
  const report = buildLuckReport(readings, locale);
  if (report === null) return [];
  const luck = readings.saju.raw.luck ?? [];
  const turnOutIn = pack(locale).luckReport.turnOutIn;
  const chapters = luck.flatMap((p) => {
    const prefix = `report.luck.${tenGodName(p.tenGod)}${isChildChapter(p.toAge) ? ".child" : ""}`;
    return ["overview", "wealth", "relation", "work", "todo", "avoid"].map((part) => `${prefix}.${part}`);
  });
  const turns = report.turningPoints.map(({ note }) => `report.turn.${note === turnOutIn ? "out_in" : "in_out"}`);
  return [...chapters, ...turns, ...(report.now === null ? [] : ["report.now"])];
}

/** 무료 결과의 문장을 화면 순서로, 이어서 상세 리포트의 문장을 코드로 낸다. */
function codesOf(
  reading: ResultReading,
  input: BirthInput,
  locale: CopyLocale,
  compute: ComputeReadings = computeAll,
): string[] {
  const sentences = [
    ...reading.yearFortune,
    ...reading.personality.features,
    ...reading.personality.others,
    ...reading.sections.flatMap((s) => (s.kind === "sentences" ? s.sentences : [])),
    reading.timing,
  ];
  return [...sentences.map((s) => sentenceCodeOf(s.source)), ...luckReportCodes(input, locale, compute)];
}

export interface ResultSentences {
  timingTitle: TimingDirection;
  codes: readonly string[];
}

/** 운영 결과 읽기(`buildResultReading`)를 그대로 돌아 시기 제목 방향과 문장 코드를 낸다. `cuts` 를 빼면 운영 값으로 가른다. */
export async function resultSentences(
  input: BirthInput,
  locale: CopyLocale,
  compute: ComputeReadings = computeAll,
  cuts?: DomainCuts,
): Promise<ResultSentences> {
  const reading = await buildResultReading(input, locale, FIXED_READING_REFERENCE_TIME, {
    summaryYear: kstYear(FIXED_READING_REFERENCE_TIME),
    compute,
    ...(cuts === undefined ? {} : { cuts }),
  });
  return {
    timingTitle: reading.typeKey.endsWith("만기") ? "late" : "early",
    codes: codesOf(reading, input, locale, compute),
  };
}

/** 결과 전체의 지문. 계산을 고친 갈래를 모두 켠 `readingFingerprintWith` 와 같다. */
export function readingFingerprint(input: BirthInput): Promise<string> {
  return readingFingerprintWith(input, ALL_CORRECTIONS);
}

/** 지문에 담는 값이다. */
export interface FingerprintValue {
  typeKey: TypeKey;
  subAxes: Readonly<Record<SubAxisId, number>>;
  timingTitle: TimingDirection;
  codes: readonly string[];
  systems: Readonly<Record<string, unknown>>;
}

/**
 * 고른 갈래만 켠 계산의 결과 지문. 유형 키·소축 값·시기 제목·문장 코드·체계 값을 키 순서로 세운 JSON 글이다.
 * 해시가 아니라 글이라서 두 지문이 다르면 어느 값이 갈렸는지 바로 보인다.
 * `cuts` 는 유형 글자를 가르는 값이다. 가르는 값을 바꾸기 전 덤프와 견줄 때만 넘긴다.
 */
export async function readingFingerprintWith(
  input: BirthInput,
  corrections: ReadonlySet<CalcCorrection>,
  cuts?: DomainCuts,
): Promise<string> {
  const readings = computeBirthReadingsWith(input, corrections);
  const { typeKey, subAxes } = axesOfReadings(readings, cuts);
  const compute: ComputeReadings = (birth, now) => computeAllWith(birth, now, corrections);
  const { timingTitle, codes } = await resultSentences(input, "ko", compute, cuts);
  const systems = Object.fromEntries(Object.entries(readings).map(([id, reading]) => [id, reading.raw]));
  const value: FingerprintValue = { typeKey, subAxes, timingTitle, codes, systems };
  return JSON.stringify(sortKeys(value));
}

// ---------------------------------------------------------------- 하늘 위치

/** `Date` 를 율리우스일로 바꾼다. 유닉스 원점은 2440587.5 다. */
const julianDayOf = (utc: Date) => utc.getTime() / DAY_MS + 2_440_587.5;

export function moonLongitudeAt(utc: Date): number {
  return moonLongitude(julianDayOf(utc));
}

export function sunLongitudeAt(utc: Date): number {
  return sunLongitude(julianDayOf(utc));
}

export function ascendantAt(utc: Date, lat: number, lon: number): number {
  return ascendant(julianDayOf(utc), lat, lon);
}

/** 황경이 든 별자리 번호. 양자리가 0 이다. */
export function zodiacIndexOf(longitude: number): number {
  return Math.floor(longitude / 30);
}

// ---------------------------------------------------------------- 망 차단과 천문력 흔적

/** 밖으로 나가는 길을 던지게 바꾸고 되돌리는 함수를 낸다. */
export function blockNetwork(): () => void {
  const blocked = (what: string) => (): never => {
    throw new Error(`시험이 망을 막았다: ${what}`);
  };
  const saved = {
    fetch: globalThis.fetch,
    netConnect: net.connect,
    netCreateConnection: net.createConnection,
    socketConnect: net.Socket.prototype.connect,
    tlsConnect: tls.connect,
    lookup: dns.lookup,
    promisesLookup: dns.promises.lookup,
  };

  globalThis.fetch = async () => blocked("fetch")();
  net.connect = blocked("net.connect");
  net.createConnection = blocked("net.createConnection");
  // http·https 는 위 함수를 미리 쥐고 있어 소켓에서도 막는다.
  net.Socket.prototype.connect = blocked("net.Socket.connect");
  tls.connect = blocked("tls.connect");
  dns.lookup = blocked("dns.lookup") as unknown as typeof dns.lookup;
  dns.promises.lookup = blocked("dns.promises.lookup") as unknown as typeof dns.promises.lookup;
  // `import { connect } from "node:net"` 처럼 이름으로 가져온 쪽도 바뀐 함수를 보게 한다.
  syncBuiltinESMExports();

  return () => {
    globalThis.fetch = saved.fetch;
    net.connect = saved.netConnect;
    net.createConnection = saved.netCreateConnection;
    net.Socket.prototype.connect = saved.socketConnect;
    tls.connect = saved.tlsConnect;
    dns.lookup = saved.lookup;
    dns.promises.lookup = saved.promisesLookup;
    syncBuiltinESMExports();
  };
}

const EPHEMERIS_NAME = /swisseph|sweph|libswe|swe_/i;
/** 저장소가 추적하지 않는 산출물과 설치 폴더. */
const SKIPPED_DIRS = new Set([
  "node_modules", ".git", ".next", ".open-next", ".wrangler", ".worktrees", ".data", ".planning", "test-results", "dist",
]);

/** 의존성 이름, 잠금 파일의 패키지 이름, 파일·폴더 이름에서 천문력 라이브러리 흔적을 찾는다. */
export async function findEphemerisArtifacts(rootDir: string): Promise<readonly { file: string; match: string }[]> {
  const found: { file: string; match: string }[] = [];
  const record = (file: string, name: string) => {
    if (EPHEMERIS_NAME.test(name)) found.push({ file: path.relative(rootDir, file), match: name });
  };

  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory() && SKIPPED_DIRS.has(entry.name)) continue;
      record(file, entry.name);
      if (entry.isDirectory()) {
        walk(file);
      } else if (entry.name === "package.json") {
        const manifest = JSON.parse(readFileSync(file, "utf8")) as Record<string, Record<string, string> | undefined>;
        for (const kind of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
          for (const [name, version] of Object.entries(manifest[kind] ?? {})) record(file, `${name}@${version}`);
        }
      } else if (entry.name === "pnpm-lock.yaml") {
        for (const line of readFileSync(file, "utf8").split("\n")) {
          // 해시 줄에는 아무 글자나 나올 수 있어 이름으로 보지 않는다.
          if (!line.includes("integrity:")) record(file, line.trim());
        }
      }
    }
  };
  walk(rootDir);
  return found;
}

// ---------------------------------------------------------------- 시험용 공유 결과

let seededDb: D1Database | null = null;

/**
 * 메모리 D1 을 Cloudflare 실행 맥락에 걸어 운영 저장소 코드가 그 DB 를 읽게 한다.
 * 파일 저장소는 다른 시험과 같은 파일을 쓰고 출생 입력을 디스크에 남겨서 쓰지 않는다.
 */
async function seedDb(): Promise<D1Database> {
  if (seededDb !== null) return seededDb;
  const { sqliteD1 } = await import("../lib/__tests__/sqliteD1");
  const db = sqliteD1();
  // `@opennextjs/cloudflare` 의 `getCloudflareContext` 가 읽는 자리다.
  Reflect.set(globalThis, Symbol.for("__cloudflare-context__"), { env: { DB: db }, ctx: {}, cf: {} });
  const { storeKind } = await import("../lib/db");
  if (storeKind() !== "d1") {
    throw new Error("저장소가 이미 파일로 열렸다. 결과를 읽기 전에 seedLegacyShares 를 먼저 부른다.");
  }
  seededDb = db;
  return db;
}

const IDENTIFIER = /^[a-z_][a-z0-9_]*$/;

/** 덤프에 담긴 행을 시험용 DB 에 넣는다. 같은 결과가 여러 공유에 나오므로 이미 있는 행은 건너뛴다. */
export async function seedLegacyShares(shares: ReadingBaseDump["legacyShares"]): Promise<void> {
  const db = await seedDb();
  for (const { table, ...columns } of shares.flatMap((share) => share.rows)) {
    const names = Object.keys(columns);
    for (const name of [String(table), ...names]) {
      if (!IDENTIFIER.test(name)) throw new Error(`표나 칸 이름이 아니다: ${name}`);
    }
    await db
      .prepare(
        `insert or ignore into ${String(table)} (${names.join(", ")}) values (${names.map(() => "?").join(", ")})`,
      )
      .bind(...names.map((name) => columns[name]))
      .run();
  }
}

/** 공유 링크가 가리키는 결과 아이디를 화면 순서로 낸다. */
async function resultIdsOf(kind: "personal" | "group" | "compat", id: string): Promise<string[]> {
  if (kind === "personal") return [id];
  if (kind === "group") {
    const { getGroupStore } = await import("../server/groups/group-store");
    return (await getGroupStore().listMembers(id)).map((member) => member.resultId);
  }
  const { store } = await import("../lib/db");
  const match = await store().getMatch(id);
  return match === null ? [] : [match.a, match.b];
}

/** 심은 공유 결과를 운영 읽기 경로로 연다. 그룹과 궁합은 사람 순서대로 이어 붙인다. */
export async function openSharedResult(
  kind: "personal" | "group" | "compat",
  id: string,
  locale: CopyLocale,
): Promise<{ typeKeys: readonly TypeKey[]; sentenceCodes: readonly string[] }> {
  const { getResultReadingSource } = await import("../server/result-view/result-reading-source");
  const { store } = await import("../lib/db");
  const typeKeys: TypeKey[] = [];
  const sentenceCodes: string[] = [];
  const resultIds = await resultIdsOf(kind, id);
  if (resultIds.length === 0) throw new Error(`공유 결과를 찾지 못했다: ${kind} ${id}`);
  for (const resultId of resultIds) {
    const reading = await getResultReadingSource().reading(resultId, locale, FIXED_READING_REFERENCE_TIME);
    const stored = await store().getReading(resultId);
    if (reading === null || stored === null) throw new Error(`결과를 찾지 못했다: ${resultId}`);
    typeKeys.push(reading.typeKey);
    sentenceCodes.push(...codesOf(reading, stored.input, locale));
  }
  return { typeKeys, sentenceCodes };
}

/** 재생성을 두 번 돌려 디스크에 쓴 바이트가 같은지 본다. `diff` 는 다른 파일의 저장소 상대 경로다. */
export async function regenerateTwice(
  outDirA: string,
  outDirB: string,
): Promise<{ identical: boolean; diff: readonly string[] }> {
  const { regenerateTwiceWithReport } = await import("./reading-calendar");
  const { identical, diff } = await regenerateTwiceWithReport(outDirA, outDirB);
  return { identical, diff };
}
