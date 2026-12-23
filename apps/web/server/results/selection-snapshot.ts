import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";

import { buildReadingBundle } from "../result-view/result-reading";
import type { ReadingSentence, SentenceSource } from "../result-view/result-reading-source";

export type BirthFixtureInput = BirthInput;

export interface SelectionSnapshot {
  type32: string;
  scores: Readonly<Record<string, number>>;
  crossVerdicts: readonly string[];
  sections: readonly { sectionId: string; sources: readonly SentenceSource[]; texts: readonly string[] }[];
}

export interface SnapshotDiff {
  path: string;
  field: "text" | "other";
  before: unknown;
  after: unknown;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * 칸마다 재귀로 내려가 값이 다른 곳마다 차이 하나를 낸다. `holder` 는 지금 값을 담은 칸 이름이고 배열 원소는 배열의 칸 이름을 물려받는다.
 * `texts` 배열의 문자열 원소가 다르면 문장 글 차이(`text`)다. 그 밖의 값, 배열 길이, 키 집합이 다르면 `other` 이고 그 아래는 더 견주지 않는다.
 */
function walkDiff(path: string, holder: string, before: unknown, after: unknown, out: SnapshotDiff[]): void {
  if (Array.isArray(before) && Array.isArray(after)) {
    if (before.length !== after.length) {
      out.push({ path, field: "other", before, after });
      return;
    }
    before.forEach((item, index) => walkDiff(`${path}[${index}]`, holder, item, after[index], out));
    return;
  }
  if (isPlainObject(before) && isPlainObject(after)) {
    const beforeKeys = Object.keys(before).sort();
    const afterKeys = Object.keys(after).sort();
    if (beforeKeys.join("\n") !== afterKeys.join("\n")) {
      out.push({ path, field: "other", before, after });
      return;
    }
    for (const key of beforeKeys) walkDiff(path === "" ? key : `${path}.${key}`, key, before[key], after[key], out);
    return;
  }
  if (Object.is(before, after)) return;
  const isText = holder === "texts" && typeof before === "string" && typeof after === "string";
  out.push({ path, field: isText ? "text" : "other", before, after });
}

/**
 * 두 골든(또는 두 `snapshots`)을 견줘 문장 글 차이(`text`)와 그 밖 칸 차이(`other`)를 낸다.
 * 둘 다 `snapshots` 칸을 가진 골든 파일 통째면 `snapshots` 와 `referenceTime` 만 견준다. `baseCommit` 은 다시 뽑을 때마다 바뀌어 보지 않는다.
 */
export function diffSelectionSnapshots(before: unknown, after: unknown): readonly SnapshotDiff[] {
  const out: SnapshotDiff[] = [];
  if (isPlainObject(before) && isPlainObject(after) && "snapshots" in before && "snapshots" in after) {
    walkDiff(
      "",
      "",
      { referenceTime: before.referenceTime, snapshots: before.snapshots },
      { referenceTime: after.referenceTime, snapshots: after.snapshots },
      out,
    );
  } else {
    walkDiff("", "", before, after, out);
  }
  return out;
}

export const SELECTION_REFERENCE_TIME: Date = new Date("2026-09-06T12:00:00+09:00");

/** 골든은 `ENABLED_LOCALES` 가 아니라 이 두 로캘로 뽑는다. 이 main 에서 en 은 꺼져 있다. */
export const SELECTION_LOCALES: readonly AppLocale[] = ["ko", "en"];

/**
 * 골든 파일은 키를 이름순으로 쓴다. 덤프도 같은 순서로 내야 `JSON.stringify` 로 견주는 시험이 값이 같을 때 통과한다.
 */
function sortedByKey<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) as T;
}

function section(sectionId: string, sentences: readonly ReadingSentence[]) {
  return {
    sectionId,
    sources: sentences.map((s) => sortedByKey(s.source)),
    texts: sentences.map((s) => s.text),
  };
}

export function dumpSelection(
  input: BirthFixtureInput,
  locale: AppLocale,
  referenceTime: Date,
): Promise<SelectionSnapshot> {
  const { reading, type32, scores, crossVerdicts } = buildReadingBundle(input, locale, referenceTime);
  return Promise.resolve({
    type32,
    scores: sortedByKey(scores),
    crossVerdicts,
    sections: [
      section("year_fortune", reading.yearFortune),
      section("month_fortune", []),
      section("personality_features", reading.personality.features),
      section("personality_others", reading.personality.others),
      ...reading.sections.flatMap((s) => (s.kind === "sentences" ? [section(s.id, s.sentences)] : [])),
    ],
  });
}

/** t33~t58 은 합성 표본(`auditSample`)에서 골라 출생지 칸까지 그대로 옮긴다. */
const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 } as const;

/**
 * 골든의 키라서 id 를 한 번 정하면 바꾸지 않는다. t01~t58 을 합치면 유형 32개를 모두 덮고 edge-* 는 경계 입력이다.
 * t01~t32 는 판정 규칙을 고치기 전에 유형마다 하나씩 고른 입력이다. 규칙이 바뀌어 빠진 유형이 생길 때마다
 * 그 유형의 입력을 뒤에 더했다(출생 값 바로잡기 뒤 t33~t45, 유형을 가르는 값을 바꾼 뒤 t46~t58).
 * 규칙이 또 바뀌어 빠진 유형이 생기면 같은 방법으로 뒤에 더한다.
 */
export const SELECTION_FIXTURE_INPUTS: readonly { id: string; input: BirthFixtureInput }[] = [
  { id: "t01", input: { date: "1960-01-01", time: "03:20" } },
  { id: "t02", input: { date: "1960-01-12", time: "08:45", gender: "male" } },
  { id: "t03", input: { date: "1960-01-23", time: "12:00", gender: "female" } },
  { id: "t04", input: { date: "1960-02-03", time: "15:30" } },
  { id: "t05", input: { date: "1960-03-07", time: "03:20" } },
  { id: "t06", input: { date: "1960-03-18", time: "08:45", gender: "male" } },
  { id: "t07", input: { date: "1960-04-09", time: "15:30" } },
  { id: "t08", input: { date: "1960-05-12", time: "03:20" } },
  { id: "t09", input: { date: "1960-06-03", time: "12:00", gender: "female" } },
  { id: "t10", input: { date: "1960-06-14", time: "15:30" } },
  { id: "t11", input: { date: "1960-01-01", time: "08:45" } },
  { id: "t12", input: { date: "1960-10-02", time: "08:45", gender: "male" } },
  { id: "t13", input: { date: "1960-10-24", time: "15:30" } },
  { id: "t14", input: { date: "1960-11-15", time: "22:05", gender: "female" } },
  { id: "t15", input: { date: "1960-11-26", time: "03:20" } },
  { id: "t16", input: { date: "1960-01-02", time: "19:10" } },
  { id: "t17", input: { date: "1961-05-21", time: "19:10", gender: "male" } },
  { id: "t18", input: { date: "1961-12-05", time: "19:10", gender: "male" } },
  { id: "t19", input: { date: "1962-07-24", time: "08:45", gender: "male" } },
  { id: "t20", input: { date: "1960-01-05", time: "22:05" } },
  { id: "t21", input: { date: "1960-01-09", time: "03:20" } },
  { id: "t22", input: { date: "1960-01-15", time: "15:30" } },
  { id: "t23", input: { date: "1964-03-31", time: "15:30" } },
  { id: "t24", input: { date: "1965-03-07", time: "19:10", gender: "male" } },
  { id: "t25", input: { date: "1966-05-10", time: "08:45", gender: "male" } },
  { id: "t26", input: { date: "1966-08-28", time: "22:05", gender: "female" } },
  { id: "t27", input: { date: "1960-01-31", time: "12:00", gender: "female" } },
  { id: "t28", input: { date: "1967-09-06", time: "15:30" } },
  { id: "t29", input: { date: "1960-04-02", time: "03:20" } },
  { id: "t30", input: { date: "1971-06-12", time: "12:00", gender: "female" } },
  { id: "t31", input: { date: "1977-03-13", time: "08:45", gender: "male" } },
  { id: "t32", input: { date: "1960-10-05", time: "03:20" } },
  { id: "t33", input: { date: "1923-11-07", time: "06:06", gender: "male", ...SEOUL } },
  { id: "t34", input: { date: "1933-08-28", time: "11:17", gender: "female", ...SEOUL } },
  { id: "t35", input: { date: "1923-09-01", time: "16:40", gender: "male", ...SEOUL } },
  { id: "t36", input: { date: "1973-03-01", time: "04:40", gender: "male", ...SEOUL } },
  { id: "t37", input: { date: "1920-03-07", time: "14:26", gender: "male", ...SEOUL } },
  { id: "t38", input: { date: "1925-09-06", time: "02:26", gender: "male", ...SEOUL } },
  { id: "t39", input: { date: "1931-03-08", time: "14:26", gender: "male", ...SEOUL } },
  { id: "t40", input: { date: "1921-02-05", time: "12:36", gender: "male", ...SEOUL } },
  { id: "t41", input: { date: "1920-05-13", time: "04:52", gender: "male", ...SEOUL } },
  { id: "t42", input: { date: "1921-04-13", time: "02:02", gender: "male", ...SEOUL } },
  { id: "t43", input: { date: "1925-08-04", time: "19:13", gender: "female", ...SEOUL } },
  { id: "t44", input: { date: "1927-07-08", time: "22:46", gender: "male", ...SEOUL } },
  { id: "t45", input: { date: "1922-03-14", time: "00:12", gender: "male", ...SEOUL } },
  { id: "t46", input: { date: "1921-09-28", gender: "female", ...SEOUL } },
  { id: "t47", input: { date: "1920-08-22", gender: "female", ...SEOUL } },
  { id: "t48", input: { date: "1934-10-04", time: "23:53", gender: "female", ...SEOUL } },
  { id: "t49", input: { date: "1920-04-10", gender: "female", ...SEOUL } },
  { id: "t50", input: { date: "1931-12-01", time: "22:10", gender: "male", ...SEOUL } },
  { id: "t51", input: { date: "1943-04-14", time: "02:02", gender: "male", ...SEOUL } },
  { id: "t52", input: { date: "1920-10-28", time: "15:57", gender: "female", ...SEOUL } },
  { id: "t53", input: { date: "1920-11-30", time: "22:10", gender: "male", ...SEOUL } },
  { id: "t54", input: { date: "1926-09-10", time: "07:49", gender: "female", ...SEOUL } },
  { id: "t55", input: { date: "1925-04-25", time: "22:34", gender: "male", ...SEOUL } },
  { id: "t56", input: { date: "1922-02-09", gender: "female", ...SEOUL } },
  { id: "t57", input: { date: "1921-07-23", time: "23:41", gender: "female", ...SEOUL } },
  { id: "t58", input: { date: "1928-09-15", gender: "female", ...SEOUL } },
  { id: "edge-2300", input: { date: "1990-05-15", time: "23:00", gender: "male" } },
  { id: "edge-2359", input: { date: "1990-05-15", time: "23:59", gender: "female" } },
  { id: "edge-0000", input: { date: "1990-05-16", time: "00:00" } },
  { id: "edge-leap-2000", input: { date: "2000-02-29", time: "12:00", gender: "male" } },
  { id: "edge-leap-2004", input: { date: "2004-02-29", time: "06:30" } },
  { id: "edge-year-end-1999", input: { date: "1999-12-31", time: "23:30", gender: "female" } },
  { id: "edge-year-end-2023", input: { date: "2023-12-31", time: "12:00" } },
];
