/**
 * 출생 시계·음력·태국 출처를 고칠 때 쓰는 시험 도움(ADR-0080 6절).
 * 점검 표본과 고치기 전 덤프, 외부 기준표, 화면 렌더, 갈래 계산을 가져온 자리 찾기를 모았다.
 *
 * 화면을 그리는 두 함수는 부르는 시험이 `server-only`·`next/headers`·`next/navigation` 을 대체해야 한다.
 */

import { readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { TypeKey } from "@crossfate/axes";
import {
  lunarToSolar,
  type BirthInput,
  type Gender,
  type KoreanBirthplace,
  type SajuPillars,
  type ThaiDayKey,
} from "@crossfate/engines";
import { solarToLunar } from "@crossfate/engines/date-tools";

import type { AppLocale, CopyLocale } from "../i18n/config";
import { parseBirthFields } from "../lib/parse";
import type { ReadingRegenImpact } from "../scripts/regenerate-reading-data";
import type { ReferenceSet } from "./reading-accuracy";

const DAY_MS = 86_400_000;
const FIXTURE_DIR = fileURLToPath(
  new URL("../../../test/acceptance/reading-accuracy-calendar/fixtures", import.meta.url),
);
const GEO_DIR = fileURLToPath(new URL("../public/geo/base", import.meta.url));

const pad = (value: number, width = 2) => String(value).padStart(width, "0");

// ---------------------------------------------------------------- 출생지와 입력

/** 출생지 화면이 읽는 `public/geo/base/<나라>.json` 에서 여기서 쓰는 칸이다. */
interface GeoBase {
  tz: string[];
  cities: [id: number, lat: number, lon: number, tz: number, admin: number, name: string, alias?: string][];
}

const geoBaseCache = new Map<string, GeoBase>();

function geoBaseOf(country: string): GeoBase {
  const cached = geoBaseCache.get(country);
  if (cached !== undefined) return cached;
  if (!/^[A-Z]{2}$/.test(country)) throw new Error(`나라 코드가 아니다: ${country}`);
  const base = JSON.parse(readFileSync(path.join(GEO_DIR, `${country}.json`), "utf8")) as GeoBase;
  geoBaseCache.set(country, base);
  return base;
}

/** 출생지 화면이 고를 수 있는 한국 도시 전부. 자료에 적힌 순서다. */
export const KOREAN_BIRTHPLACES: readonly KoreanBirthplace[] = geoBaseOf("KR").cities.map(([id, lat, lon]) => ({
  id: String(id),
  lat,
  lon,
}));

export interface CalendarInputSpec {
  id: string;
  /** `YYYY-MM-DD` */
  date: string;
  /** `HH:MM`. 모르면 null. */
  time: string | null;
  gender: Gender;
  /** 도시는 GeoNames 아이디다. 고르지 않았으면 null. */
  birthplace: { country: string; city: string } | null;
}

/** 입력 화면에서 고른 것과 같은 계산 입력. 실제 폼 파서를 지난다. */
export function calendarInput(spec: CalendarInputSpec): BirthInput {
  const parsed = parseBirthFields({
    date: spec.date,
    time: spec.time ?? "",
    unknownTime: spec.time === null,
    gender: spec.gender,
    ...(spec.birthplace === null ? {} : { place: placeFieldsOf(spec.birthplace) }),
  });
  if (!parsed.ok) throw new Error(`${spec.id} 입력을 읽을 수 없다: ${parsed.error}`);
  return parsed.input;
}

function placeFieldsOf({ country, city }: { country: string; city: string }) {
  const base = geoBaseOf(country);
  const found = base.cities.find(([id]) => String(id) === city);
  const tz = found === undefined ? undefined : base.tz[found[3]];
  if (found === undefined || tz === undefined) throw new Error(`출생지 자료에 없는 도시다: ${country} ${city}`);
  return { country, city, name: found[5], lat: String(found[1]), lon: String(found[2]), tz };
}

// ---------------------------------------------------------------- 표본

export const CALENDAR_AUDIT_SAMPLE_SIZE = 1200;
/** 표본 날짜가 걸치는 일수. 1920-01-01 부터 2030-12-31 까지다. */
const AUDIT_DAY_SPAN = 40_543;

/** 난수 없이 번호만으로 정하는 출생 입력. 넷에 하나는 시각이 없고 다섯에 하나는 출생지가 없다. */
export function calendarAuditSample(): readonly { id: string; input: BirthInput }[] {
  return Array.from({ length: CALENDAR_AUDIT_SAMPLE_SIZE }, (_, i) => {
    const id = `cal-${pad(i, 4)}`;
    const day = Math.floor((i * AUDIT_DAY_SPAN) / CALENDAR_AUDIT_SAMPLE_SIZE);
    // 시각이 있는 건끼리 센 번호다. 시가 24가지를 고루 돈다.
    const timed = i - Math.floor(i / 4);
    const place = KOREAN_BIRTHPLACES[Math.floor(i / 5) % KOREAN_BIRTHPLACES.length]!;
    const input = calendarInput({
      id,
      date: new Date(Date.UTC(1920, 0, 1) + day * DAY_MS).toISOString().slice(0, 10),
      time: i % 4 === 3 ? null : `${pad((timed * 7) % 24)}:${pad((i * 13) % 60)}`,
      gender: i % 2 === 0 ? "male" : "female",
      birthplace: i % 5 === 4 ? null : { country: "KR", city: place.id },
    });
    return { id, input };
  });
}

// ---------------------------------------------------------------- 덤프와 기준표

export interface LunarMonthStart {
  lunarYear: number;
  lunarMonth: number;
  leap: boolean;
  /** 그 달 초하루의 양력 날짜. `YYYY-MM-DD` */
  solarStart: string;
  /** 어느 방향의 변환으로 얻었는지. */
  via: "solarToLunar" | "lunarToSolar";
}

/** 계산을 고치기 전 판의 값. `scripts/dump-calendar-base.ts` 가 만든다. */
export interface CalendarBaseDump {
  baseCommit: string;
  samples: readonly {
    id: string;
    typeKey: TypeKey;
    fingerprint: string;
    pillars: SajuPillars;
    instantUtcMs: number | null;
    numerology: unknown;
    thaiDayKey: ThaiDayKey;
  }[];
  thaiDays: Readonly<Record<ThaiDayKey, { direction: string; avoidColor: string }>>;
  lunarMonths: readonly LunarMonthStart[];
  inputFields: Readonly<Record<CopyLocale, readonly { name: string; label: string }[]>>;
  typePagePaths: readonly string[];
}

const readFixture = async <T>(name: string): Promise<T> =>
  JSON.parse(await readFile(path.join(FIXTURE_DIR, `${name}.json`), "utf8")) as T;

export function loadCalendarBaseDump(): Promise<CalendarBaseDump> {
  return readFixture<CalendarBaseDump>("base-dump");
}

export function loadCalendarReferenceSet<T>(
  name: "thai-source-table" | "kasi-lunar-months" | "korea-clock-boundaries" | "longitude-zi-boundaries",
): Promise<ReferenceSet<T>> {
  return readFixture<ReferenceSet<T>>(name);
}

/**
 * 두 음력 해 사이(양 끝 포함)에 든 모든 달의 초하루를 두 방향으로 센다.
 * 앞 절반은 양력 날짜를 하루씩 음력으로 바꿔 찾고, 뒤 절반은 음력 1일을 양력으로 바꾼다.
 */
export function lunarMonthStarts(fromYear: number, toYear: number): readonly LunarMonthStart[] {
  const fromSolar: LunarMonthStart[] = [];
  // 음력 설은 1월 하순보다 이르지 않고 섣달 초하루는 이듬해 2월을 넘지 않는다.
  const last = Date.UTC(toYear + 1, 1, 28);
  for (let ms = Date.UTC(fromYear, 0, 1); ms <= last; ms += DAY_MS) {
    const solarStart = new Date(ms).toISOString().slice(0, 10);
    const lunar = solarToLunar(solarStart);
    if (lunar === null || lunar.day !== 1 || lunar.year < fromYear || lunar.year > toYear) continue;
    fromSolar.push({ lunarYear: lunar.year, lunarMonth: lunar.month, leap: lunar.leap, solarStart, via: "solarToLunar" });
  }

  const fromLunar: LunarMonthStart[] = [];
  for (let lunarYear = fromYear; lunarYear <= toYear; lunarYear += 1) {
    for (let lunarMonth = 1; lunarMonth <= 12; lunarMonth += 1) {
      for (const leap of [false, true]) {
        const solarStart = lunarFirstDay(lunarYear, lunarMonth, leap);
        if (solarStart !== null) fromLunar.push({ lunarYear, lunarMonth, leap, solarStart, via: "lunarToSolar" });
      }
    }
  }
  return [...fromSolar, ...fromLunar];
}

/** 그 해에 없는 달이면 null 이다. `lunarToSolar` 는 없는 달에서 던진다. */
function lunarFirstDay(year: number, month: number, leap: boolean): string | null {
  try {
    const solar = lunarToSolar({ year, month, day: 1, leap });
    return `${solar.year}-${pad(solar.month)}-${pad(solar.day)}`;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- 화면

/** 영어 화면은 두 환경 변수가 함께 있어야 열린다. 그리는 동안만 켜고 되돌린다. */
async function withLocalesOpen<T>(run: () => Promise<T>): Promise<T> {
  const opened = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" };
  const before = Object.keys(opened).map((name) => [name, process.env[name]] as const);
  Object.assign(process.env, opened);
  try {
    return await run();
  } finally {
    for (const [name, value] of before) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

/** 저장할 때마다 새로 생기는 결과 아이디를 바꿔 적는 글자. */
const FIXED_RESULT_ID = "calendar-result";

/** 그 입력의 개인 결과 화면 HTML. 시험용 DB 에 저장한 뒤 실제 결과 페이지를 그린다. */
export async function renderPersonalResultHtml(input: BirthInput, locale: AppLocale): Promise<string> {
  const { seedLegacyShares } = await import("./reading-accuracy");
  // 넣을 행 없이 불러 시험용 DB 만 연다.
  await seedLegacyShares([]);
  const { store } = await import("../lib/db");
  const { resultPageElement } = await import("../components/result-layout/result-page-element");
  const { renderToHtml } = await import("../scripts/ops/subtype-plain-renderer");
  const { id } = await store().saveReading(input);
  const html = await withLocalesOpen(async () => renderToHtml(await resultPageElement(locale, id)));
  return html.replaceAll(id, FIXED_RESULT_ID);
}

/**
 * 생년월일 입력 화면의 폼 칸을 문서 순서로 읽는다. 제출 단추만 뺀다.
 * 숨은 칸은 `label` 이 빈 글자이고 제출하지 않는 칸은 `name` 이 빈 글자다.
 */
export async function renderBirthInputFields(
  locale: AppLocale,
): Promise<readonly { name: string; label: string }[]> {
  const { default: BirthPage } = await import("../app/[locale]/birth/page");
  const { withI18nProvider } = await import("../components/open-step/refund-policy-page");
  const { renderToHtml } = await import("../scripts/ops/subtype-plain-renderer");
  const html = await withLocalesOpen(async () => {
    const page = await BirthPage({ params: Promise.resolve({ locale }), searchParams: Promise.resolve({}) });
    return renderToHtml(withI18nProvider(locale, page));
  });

  const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
    JSDOM: new (html: string) => { window: { document: Document; close(): void } };
  };
  const { window } = new JSDOM(html);
  try {
    const controls = window.document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      "form input:not([type=submit]), form select, form textarea",
    );
    return [...controls].map((control) => ({ name: control.name, label: labelOf(control) }));
  } finally {
    window.close();
  }
}

function labelOf(control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  const label = control.getAttribute("aria-label") ?? control.labels?.[0]?.textContent ?? "";
  return label.replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------- 재생성과 경계

/**
 * 재생성을 두 번 돌려 디스크에 쓴 바이트와 영향 값이 같은지 본다. `diff` 는 다른 파일의 저장소 상대 경로다.
 * 영향 값이 다르면 `diff` 에 `impact` 를 넣는다. `stdout` 은 첫 실행의 영향 줄과 갈래 줄이다.
 */
export async function regenerateTwiceWithReport(
  outDirA: string,
  outDirB: string,
): Promise<{ identical: boolean; diff: readonly string[]; stdout: string; report: ReadingRegenImpact }> {
  const { formatBranchLine, formatImpactLine, regenerateReadingData } = await import("../scripts/regenerate-reading-data");
  const baseDump = await loadCalendarBaseDump();
  const first = await regenerateReadingData({ outDir: outDirA, baseDump });
  const second = await regenerateReadingData({ outDir: outDirB, baseDump });
  const diff = first.files
    .map((file) => file.path)
    .filter((file) => !readFileSync(path.join(outDirA, file)).equals(readFileSync(path.join(outDirB, file))));
  if (JSON.stringify(first.impact) !== JSON.stringify(second.impact)) diff.push("impact");
  return {
    identical: diff.length === 0,
    diff,
    stdout: `${formatImpactLine(first.impact)}\n${formatBranchLine(first.impact)}\n`,
    report: first.impact,
  };
}

const SCREEN_DIRS = ["apps/web/app", "apps/web/components", "apps/web/server"];
const SOURCE_FILE = /\.(?:[cm]?[jt]s|[jt]sx)$/;
const INTERNAL_CORRECTIONS = /["'`][^"'`]*\/internal\/corrections["'`]/;

/** 화면 코드가 갈래를 고르는 계산(`internal/corrections`)을 가져온 줄. 파일 경로 순서다. */
export async function findInternalCorrectionImports(
  rootDir: string,
): Promise<readonly { file: string; line: number }[]> {
  const found: { file: string; line: number }[] = [];
  for (const dir of SCREEN_DIRS) {
    for (const file of await sourceFilesUnder(rootDir, dir)) {
      const lines = (await readFile(path.join(rootDir, file), "utf8")).split("\n");
      lines.forEach((text, index) => {
        if (INTERNAL_CORRECTIONS.test(text)) found.push({ file, line: index + 1 });
      });
    }
  }
  return found;
}

/** `dir` 이 없으면 빈 목록이다. */
async function sourceFilesUnder(rootDir: string, dir: string): Promise<string[]> {
  const entries = await readdir(path.join(rootDir, dir), { recursive: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  return entries
    .filter((entry) => SOURCE_FILE.test(entry))
    .map((entry) => path.posix.join(dir, entry.split(path.sep).join("/")))
    .sort();
}
