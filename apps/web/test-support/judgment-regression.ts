// 시험 도움 모듈이라 운영 코드가 import 하지 않는다. 판정 규칙을 바꾸기 전 판의 값을 뽑아 바꾼 판과 견준다(ADR-0033 2.7·6절).
// `dump-judgment-regression`·`dump-judgment-base` 스크립트가 Node 로 직접 읽으므로 타입만 가져올 때는 `import type` 으로 적는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { computeAxes, crossRead } from "@crossfate/axes";
import type { E2Judgement, E3Judgement, SubAxisId, TypeKey } from "@crossfate/axes";
import { computeAll, computeSajuBirth } from "@crossfate/engines";
import type { BirthInput, SajuPillars } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { JUDGMENT_AUDIT, auditSystemOf, narrateMatch } from "@crossfate/narrate";
import type { Locale as AppLocale } from "@crossfate/narrate";

import type { Stem } from "../server/fortune-calendar/calendar-math";
import { kstWeekKey, kstYear } from "../server/fortune-calendar/kst-period";
import type { WeekKey } from "../server/fortune-calendar/kst-period";
import type { FortunePerson } from "../server/fortune-calendar/person-source";
import { computeWeeklyBasis } from "../server/fortune-calendar/weekly-basis";
import { weeklyLine } from "../server/fortune-calendar/weekly-content";
import { yearFortune } from "../server/fortune-calendar/year-content";
import { buildReadingBundle } from "../server/result-view/result-reading";
import type { ReadingSentence } from "../server/result-view/result-reading-source";
import { sajuJudgmentValueOf } from "../../../packages/narrate/src/audit/saju-judgment";
import { judgmentValueOf } from "./judgment-golden";

import { JUDGMENT_BASE_COMMIT, REGRESSION_BASE_PATH as BASE_PATH } from "./judgment-base";

/** 기준 파일 경로(저장소 뿌리 기준). 값은 `judgment-base.ts` 가 정한다. */
export const REGRESSION_BASE_PATH: string = BASE_PATH;

/** 기준 커밋. 1증분 `dump-judgment-regression` 스크립트가 쓰는 옛 이름이라 `JUDGMENT_BASE_COMMIT` 과 같은 값의 별칭으로 둔다. */
export const REGRESSION_BASE_COMMIT: string = JUDGMENT_BASE_COMMIT;

/**
 * 2증분 기준 시각 R0 의 글. 서브유형 기준(`subtype-regression`)과 다른 에픽 인수 시험이 함께 쓰므로 바꾸지 않는다.
 * 이 증분 판정 기준 넷은 `JUDGMENT_REFERENCE_TEXT` 를 쓴다.
 */
export const REGRESSION_REFERENCE_TEXT: string = "2026-11-17T00:00:00+09:00";

/** 2증분 기준 시각 R0. */
export const REGRESSION_REFERENCE_TIME: Date = new Date(REGRESSION_REFERENCE_TEXT);

/** 이 증분 기준 시각 R0 의 글(epic-20261115-i3-redo 테스트 계획 1절). 판정 기준 넷 머리의 `referenceTime` 이 이 글이다. */
export const JUDGMENT_REFERENCE_TEXT: string = "2026-12-13T00:00:00+09:00";

/** 이 증분 기준 시각 R0. */
export const JUDGMENT_REFERENCE_TIME: Date = new Date(JUDGMENT_REFERENCE_TEXT);

export const REGRESSION_LOCALES: readonly AppLocale[] = ["ko", "en"];

/**
 * 판정 골든 경로(저장소 뿌리 기준). `judgment-golden.ts` 의 `JUDGMENT_GOLDEN_PATH` 와 같은 글이다.
 * 두 파일이 서로 맞물려 읽으므로 상수를 가져오지 않고 다시 적는다.
 */
const GOLDEN_FILE = "apps/web/test-support/__fixtures__/judgment-golden.json";
const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/** 기준 파일의 키라서 id 는 바꾸지 않는다. 성별·출생 시각의 있음·없음 네 조합을 담는다. r09 는 자시, r10 은 입춘 무렵이다. */
const BASE_FIXTURE_INPUTS: readonly { id: string; input: BirthInput }[] = [
  { id: "r01", input: { date: "1990-05-15", time: "14:30", gender: "male" } },
  { id: "r02", input: { date: "1985-11-03", time: "06:10", gender: "female" } },
  { id: "r03", input: { date: "1990-05-15", gender: "male" } },
  { id: "r04", input: { date: "1978-02-20", gender: "female" } },
  { id: "r05", input: { date: "2001-08-09", time: "21:45" } },
  { id: "r06", input: { date: "1969-12-25", time: "09:00" } },
  { id: "r07", input: { date: "1996-03-30" } },
  { id: "r08", input: { date: "2004-07-18" } },
  { id: "r09", input: { date: "1990-05-15", time: "23:30", gender: "female" } },
  { id: "r10", input: { date: "1984-02-04", time: "03:15", gender: "male" } },
];

/**
 * 범위 안 판정 열다섯 행의 문장이 모두 결과에 나오도록 더한 지어낸 출생 입력이다(`BASE_FIXTURE_INPUTS` 만으로는 덮지 못했다).
 * 기준 파일의 키라서 id 는 바꾸지 않는다.
 */
const EXTRA_FIXTURE_INPUTS: readonly { id: string; input: BirthInput }[] = [];

/** 판정 골든 케이스의 입력 가운데 위 두 목록에 없는 것. 같은 입력은 한 번만 담는다. */
function goldenFixtureInputs(known: readonly BirthInput[]): { id: string; input: BirthInput }[] {
  const cases = JSON.parse(readFileSync(resolve(REPO_ROOT, GOLDEN_FILE), "utf8")) as { input: BirthInput }[];
  const seen = new Set(known.map((input) => JSON.stringify(input)));
  const added: { id: string; input: BirthInput }[] = [];
  for (const { input } of cases) {
    const key = JSON.stringify(input);
    if (seen.has(key)) continue;
    seen.add(key);
    added.push({ id: `g${String(added.length + 1).padStart(2, "0")}`, input });
  }
  return added;
}

/** 판정 골든 입력을 모두 담는다. 골든에서 온 입력(id `g`)이 앞이고 기준 파일의 키(id `r`·`x`)는 그대로다. */
export const REGRESSION_FIXTURE_INPUTS: readonly { id: string; input: BirthInput }[] = [
  ...goldenFixtureInputs([...BASE_FIXTURE_INPUTS, ...EXTRA_FIXTURE_INPUTS].map(({ input }) => input)),
  ...BASE_FIXTURE_INPUTS,
  ...EXTRA_FIXTURE_INPUTS,
];

/** 궁합 짝. `a`·`b` 는 `REGRESSION_FIXTURE_INPUTS` 의 id 다. */
export const REGRESSION_PAIRS: readonly { id: string; a: string; b: string }[] = [
  { id: "p01", a: "r01", b: "r02" },
  { id: "p02", a: "r03", b: "r07" },
  { id: "p03", a: "r05", b: "r08" },
  { id: "p04", a: "r09", b: "r04" },
];

export interface RegressionSentence {
  system: string;
  verdict: string;
  slot: number;
  text: string;
}

export interface RegressionSnapshot {
  pillars: SajuPillars;
  subAxes: Readonly<Record<SubAxisId, number>>;
  typeKey: TypeKey;
  typeName: string;
  yearFortune: string;
  weekly: { week: WeekKey; line: string };
  /** 구획 id 마다 고른 문장. 성격 설명(`personality_features`·`personality_others`)을 포함한다. */
  sections: Readonly<Record<string, readonly RegressionSentence[]>>;
  timing: { e2: E2Judgement; e3: E3Judgement };
  /** 대조표 행 열쇠(기둥 행 포함) → 그 판정의 판정 값. 그 판정의 문장이 결과에 안 나오면 null 이다. */
  judgments: Readonly<Record<string, string | null>>;
  /**
   * 범위 안 행 열쇠 → 사주 판정 값(ADR-0063 2.1, `sajuJudgmentValueOf`). 언어와 상관없는 값이다.
   * 소축 사주 점수가 0 이면 null 이다. 2증분 기준 파일에는 없던 칸이라 선택 칸으로 둔다.
   */
  sajuJudgments?: Readonly<Record<string, string | null>>;
}

export interface CompatSnapshot {
  axes: readonly { id: string; value: string; text: string }[];
}

/**
 * 회귀 기준 파일을 읽은 꼴(ADR-0063 6절). `fixtures`·`compat` 는 한국어 판이다.
 * 기준 파일 자체는 로캘마다 담으므로(`snapshots[id][locale]`·`compat[pair][locale]`) 그 원본도 함께 둔다.
 */
export interface RegressionBase {
  baseCommit: string;
  referenceTime: string;
  /** 픽스처 id → 한국어 스냅숏. `sajuJudgments` 가 반드시 있다. */
  fixtures: Readonly<Record<string, RegressionSnapshot & { sajuJudgments: Readonly<Record<string, string | null>> }>>;
  /** `REGRESSION_PAIRS` id → 한국어 궁합 6축. */
  compat: Readonly<Record<string, CompatSnapshot>>;
  /** 기준 파일 원본. 픽스처 id → 로캘 → 스냅숏. */
  snapshotsByLocale: Readonly<Record<string, Readonly<Record<string, RegressionSnapshot>>>>;
  /** 기준 파일 원본. 짝 id → 로캘 → 궁합. */
  compatByLocale: Readonly<Record<string, Readonly<Record<string, CompatSnapshot>>>>;
}

/** 회귀 기준 파일 원본 꼴. `dump-judgment-base` 가 이 꼴로 쓴다. */
export interface RegressionBaseFile {
  baseCommit: string;
  referenceTime: string;
  snapshots: Record<string, Record<string, RegressionSnapshot>>;
  compat: Record<string, Record<string, CompatSnapshot>>;
}

/**
 * 회귀 기준 파일을 읽는다(기본 `REGRESSION_BASE_PATH`, 저장소 뿌리 기준 상대 경로나 절대 경로).
 * 한국어 스냅숏에 `sajuJudgments` 가 없는 픽스처가 있으면 던진다(2증분 기준 파일을 잘못 읽은 것이다).
 */
export function readRegressionBase(path: string = REGRESSION_BASE_PATH): Promise<RegressionBase> {
  const file = JSON.parse(readFileSync(resolve(REPO_ROOT, path), "utf8")) as RegressionBaseFile;
  const fixtures: Record<string, RegressionSnapshot & { sajuJudgments: Readonly<Record<string, string | null>> }> = {};
  for (const [id, byLocale] of Object.entries(file.snapshots)) {
    const ko = byLocale.ko;
    if (ko === undefined || ko.sajuJudgments === undefined) {
      throw new Error(`회귀 기준 ${path} 의 ${id} 에 한국어 사주 판정 값이 없다`);
    }
    fixtures[id] = { ...ko, sajuJudgments: ko.sajuJudgments };
  }
  const compat: Record<string, CompatSnapshot> = {};
  for (const [id, byLocale] of Object.entries(file.compat)) {
    const ko = byLocale.ko;
    if (ko !== undefined) compat[id] = ko;
  }
  return Promise.resolve({
    baseCommit: file.baseCommit,
    referenceTime: file.referenceTime,
    fixtures,
    compat,
    snapshotsByLocale: file.snapshots,
    compatByLocale: file.compat,
  });
}

/** 궁합 축 수(`MATCH_AXES`). 기준과 견줄 때 이 수가 아니면 꼴이 틀린 것이다. */
const COMPAT_AXIS_COUNT = 6;

/**
 * 두 궁합 스냅숏이 다른 자리의 경로 목록(ADR-0063 6절). 같으면 빈 목록이다.
 * 어느 쪽이든 축 수가 6이 아니면 `['axes.length']` 만 낸다.
 * 자리마다 `axes[i].id`·`axes[i].value`·`axes[i].text` 를 따로 견준다.
 */
export function diffCompat(before: CompatSnapshot, after: CompatSnapshot): readonly string[] {
  if (before.axes.length !== COMPAT_AXIS_COUNT || after.axes.length !== COMPAT_AXIS_COUNT) return ["axes.length"];
  const paths: string[] = [];
  before.axes.forEach((left, index) => {
    const right = after.axes[index]!;
    if (left.id !== right.id) paths.push(`axes[${index}].id`);
    if (left.value !== right.value) paths.push(`axes[${index}].value`);
    if (left.text !== right.text) paths.push(`axes[${index}].text`);
  });
  return paths;
}

const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];

/** `person-source.ts` 의 `toPerson` 과 같은 식이다(그 파일은 서버 전용). */
function personOf(input: BirthInput): FortunePerson {
  const [year = 0, month = 1, day = 1] = input.date.split("-").map(Number);
  const dayStem = computeSajuBirth(input).raw.dayStem;
  const dayMaster = STEM_NAMES.indexOf(dayStem);
  if (dayMaster < 0) throw new Error(`알 수 없는 일간: ${dayStem}`);
  return { birth: { year, month, day }, dayMaster: dayMaster as Stem };
}

function sentencesOf(list: readonly ReadingSentence[]): RegressionSentence[] {
  return list.map((s) => ({ system: s.source.system, verdict: s.source.verdict, slot: s.source.slot, text: s.text }));
}

function pillarText(pillar: { stem: string; branch: string }): string {
  return `${pillar.stem}${pillar.branch}`;
}

export async function regressionSnapshot(
  input: BirthInput,
  locale: AppLocale,
  referenceTime: Date,
): Promise<RegressionSnapshot> {
  const raw = computeSajuBirth(input).raw;
  const judgments: Record<string, string | null> = {};
  const sajuJudgments: Record<string, string | null> = {};
  for (const row of JUDGMENT_AUDIT) {
    judgments[row.system] = await judgmentValueOf(row.system, input, locale, referenceTime);
    if (row.area !== "pillars") sajuJudgments[row.system] = sajuJudgmentValueOf(row.system, input);
  }
  const { reading } = buildReadingBundle(input, locale, referenceTime);
  const person = personOf(input);
  const week = kstWeekKey(referenceTime);
  const sections: Record<string, readonly RegressionSentence[]> = {
    year_fortune: sentencesOf(reading.yearFortune),
    personality_features: sentencesOf(reading.personality.features),
    personality_others: sentencesOf(reading.personality.others),
  };
  for (const section of reading.sections) {
    if (section.kind === "sentences") sections[section.id] = sentencesOf(section.sentences);
  }
  return {
    pillars: {
      year: pillarText(raw.year),
      month: pillarText(raw.month),
      day: pillarText(raw.day),
      hour: raw.hour === null ? null : pillarText(raw.hour),
    },
    subAxes: computeAxes(input).subAxes,
    typeKey: reading.typeKey,
    typeName: reading.typeBlock.name,
    yearFortune: yearFortune(person, kstYear(referenceTime)),
    // 이번 주 줄은 두 사람이 필요해 자기 자신과 짝지어 센다.
    weekly: { week, line: weeklyLine(computeWeeklyBasis({ a: person, b: person }, week)) },
    sections,
    timing: crossRead(computeAll(input, referenceTime)).timing,
    judgments,
    sajuJudgments,
  };
}

export function compatSnapshot(
  a: BirthInput,
  b: BirthInput,
  locale: AppLocale,
  referenceTime: Date,
): Promise<CompatSnapshot> {
  const match = matchRead(crossRead(computeAll(a, referenceTime)), crossRead(computeAll(b, referenceTime)));
  return Promise.resolve({
    axes: match.verdicts.map((item) => {
      const narrative = narrateMatch(item, locale);
      const { kind, direction, average } = item.verdict;
      return {
        id: item.def.id,
        value: [kind, direction, average].join(":"),
        text: [narrative.headline, narrative.body, narrative.advice].join("\n"),
      };
    }),
  });
}

function sameJson(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/**
 * `excluded` 밖에서 두 스냅숏이 다른 경로 목록을 낸다. 같으면 빈 목록이다.
 * 기둥이 다르면 `['pillars']` 로 끝낸다. `excluded` 의 `pillars` 는 쓰지 않는다.
 * 구획 문장은 `auditSystemOf` 가 `excluded` 에 드는 것을 걷어 낸 뒤 구획마다 길이와 글·출처를 견준다.
 * 걷어 낼 열쇠가 있으면 유형 키·유형 이름과 `excluded` 의 소축(`axis:<id>`) 값은 견주지 않는다. 고친 판정의 결과라서다.
 */
export function diffOutsideFixed(
  before: RegressionSnapshot,
  after: RegressionSnapshot,
  excluded: readonly string[],
): readonly string[] {
  if (!sameJson(before.pillars, after.pillars)) return ["pillars"];

  const skipped = new Set(excluded.filter((system) => system !== "pillars"));
  const paths: string[] = [];

  const keep = (list: readonly RegressionSentence[]) => list.filter((s) => !skipped.has(auditSystemOf(s)));
  const sectionIds = [...new Set([...Object.keys(before.sections), ...Object.keys(after.sections)])].sort();
  for (const id of sectionIds) {
    const left = keep(before.sections[id] ?? []);
    const right = keep(after.sections[id] ?? []);
    if (left.length !== right.length) {
      paths.push(`sections.${id}.length`);
      continue;
    }
    left.forEach((item, index) => {
      const other = right[index]!;
      if (item.text !== other.text) paths.push(`sections.${id}[${index}].text`);
      else if (!sameJson([item.system, item.verdict, item.slot], [other.system, other.verdict, other.slot])) {
        paths.push(`sections.${id}[${index}].source`);
      }
    });
  }

  if (skipped.size === 0) {
    if (before.typeKey !== after.typeKey) paths.push("typeKey");
    if (before.typeName !== after.typeName) paths.push("typeName");
  }
  const axisIds = [...new Set([...Object.keys(before.subAxes), ...Object.keys(after.subAxes)])].sort();
  for (const id of axisIds) {
    if (skipped.size > 0 && skipped.has(`axis:${id}`)) continue;
    if (before.subAxes[id as SubAxisId] !== after.subAxes[id as SubAxisId]) paths.push(`subAxes.${id}`);
  }

  if (before.yearFortune !== after.yearFortune) paths.push("yearFortune");
  if (!sameJson(before.weekly, after.weekly)) paths.push("weekly");
  if (!sameJson(before.timing.e2, after.timing.e2)) paths.push("timing.e2");
  if (!sameJson(before.timing.e3, after.timing.e3)) paths.push("timing.e3");
  return paths;
}
