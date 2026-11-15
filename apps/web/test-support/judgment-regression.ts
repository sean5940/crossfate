// 시험 도움 모듈이라 운영 코드가 import 하지 않는다. 판정 규칙을 바꾸기 전 판의 값을 뽑아 바꾼 판과 견준다(ADR-0033 2.7·6절).
// `dump-judgment-regression` 스크립트가 Node 로 직접 읽으므로 타입만 가져올 때는 `import type` 으로 적는다.
import { computeAxes, crossRead } from "@crossfate/axes";
import type { E2Judgement, E3Judgement, SubAxisId, TypeKey } from "@crossfate/axes";
import { computeAll, computeSajuBirth } from "@crossfate/engines";
import type { BirthInput, SajuPillars } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { auditSystemOf, narrateMatch } from "@crossfate/narrate";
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

/** 기준 파일 경로(저장소 뿌리 기준). */
export const REGRESSION_BASE_PATH: string = "apps/web/test-support/__fixtures__/judgment-regression-base.json";

/** 기준 파일을 뽑은 커밋. 에픽 뿌리가 갈라진 main 커밋이다. */
export const REGRESSION_BASE_COMMIT: string = "bf5ee444";

/** 기준 시각 R0(테스트 계획 1절). */
export const REGRESSION_REFERENCE_TIME: Date = new Date("2026-11-15T00:00:00+09:00");

export const REGRESSION_LOCALES: readonly AppLocale[] = ["ko", "en"];

/** 기준 파일의 키라서 id 는 바꾸지 않는다. 성별·출생 시각의 있음·없음 네 조합을 담는다. r09 는 자시, r10 은 입춘 무렵이다. */
export const REGRESSION_FIXTURE_INPUTS: readonly { id: string; input: BirthInput }[] = [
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
}

export interface CompatSnapshot {
  axes: readonly { id: string; value: string; text: string }[];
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

export function regressionSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<RegressionSnapshot> {
  const raw = computeSajuBirth(input).raw;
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
  return Promise.resolve({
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
  });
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
