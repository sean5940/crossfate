/**
 * 사주 엔진.
 *
 * 대운은 성별을 받았을 때만 계산한다. 순행과 역행이 성별로 갈리기 때문이다.
 * 성별을 받지 못하면 시기는 두 가지로만 본다. 네 기둥을 인생의 네 구간에
 * 대응시키는 전통 해석과, 성별과 무관한 세운이다.
 */

import { ALL_CORRECTIONS, type Corrections } from "../corrections";
import { standardCivil } from "../julian";
import { kstYear } from "../kst";
import { termClockWith } from "../time/clock";
import type { BirthInput, SystemReading } from "../types";
import { sajuBirthPillarsWith } from "./birth-pillars";
import {
  BRANCHES,
  STEMS,
  branchElement,
  branchPolarity,
  stemElement,
  stemPolarity,
  type Element,
  type Pillar,
} from "./ganzhi";
import { currentLuck, luckDirection, luckPeriods, type LuckPeriod } from "./luck";
import {
  emptyElementCount,
  emptyTenGodCount,
  groupTenGods,
  tenGod,
  type ElementCount,
  type TenGod,
  type TenGodCount,
  type TenGodGroups,
} from "./tenGods";

/** 네 기둥이 각각 맡는 인생 구간. */
export type LifeStage = "초년" | "청년" | "중년" | "말년";

export interface StageReading {
  stage: LifeStage;
  pillar: Pillar;
  /** 그 기둥의 지지가 일간에게 어떤 십신인지. */
  tenGod: TenGod;
}

export interface SajuRaw {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  /** 일간. 십신 판정의 기준점. */
  dayStem: string;
  dayElement: Element;
  tenGods: TenGodCount;
  groups: TenGodGroups;
  elements: ElementCount;
  /** 정재와 편재의 비율. 재물 축이 이 값을 본다. */
  wealthBalance: { 정재: number; 편재: number };
  /** 정관과 편관의 비율. 조직 적합도 축이 본다. */
  authorityBalance: { 정관: number; 편관: number };
  /** 식신과 상관의 비율. 표현 방식 축이 본다. */
  outputBalance: { 식신: number; 상관: number };
  stages: StageReading[];
  /** 올해 세운이 일간에게 어떤 십신인지. */
  currentYear: { year: number; pillar: Pillar; tenGod: TenGod };
  hasHour: boolean;
  /**
   * 대운. 성별을 받았을 때만 채워진다. 방향이 성별로 갈리기 때문이다.
   */
  luck: Array<LuckPeriod & { tenGod: TenGod }> | null;
  /**
   * 대운이 나아가는 방향. 양의 해에 난 남자와 음의 해에 난 여자가 `forward`(순행)다.
   * 대운과 마찬가지로 성별을 받았을 때만 채워진다.
   */
  luckDirection: "forward" | "backward" | null;
  /** 지금 지나고 있는 대운. */
  currentLuck: (LuckPeriod & { tenGod: TenGod; age: number }) | null;
}

/** 출생 정보만으로 정해지는 사주 값. 세운과 지금 지나는 대운은 기준 시각이 있어야 해서 뺀다. */
export type SajuBirthRaw = Omit<SajuRaw, "currentYear" | "currentLuck">;

/** 사주 여덟 글자를 모아 십신과 오행을 집계한다. */
function tally(
  dayEl: Element,
  dayPol: "양" | "음",
  pillars: Array<{ pillar: Pillar; skipStem?: boolean }>,
): { tenGods: TenGodCount; elements: ElementCount } {
  const tenGods = emptyTenGodCount();
  const elements = emptyElementCount();

  for (const { pillar, skipStem } of pillars) {
    if (!skipStem) {
      const el = stemElement(pillar.stem);
      elements[el] += 1;
      tenGods[tenGod(dayEl, dayPol, el, stemPolarity(pillar.stem))] += 1;
    }
    const bEl = branchElement(pillar.branch);
    elements[bEl] += 1;
    tenGods[tenGod(dayEl, dayPol, bEl, branchPolarity(pillar.branch))] += 1;
  }

  return { tenGods, elements };
}

/** 기준 시각을 읽지 않는 사주 값. 세운과 지금 지나는 대운은 `computeSaju` 가 더한다. */
export function computeSajuBirth(input: BirthInput): SystemReading<SajuBirthRaw> {
  return computeSajuBirthWith(input, ALL_CORRECTIONS);
}

export function computeSajuBirthWith(
  input: BirthInput,
  corrections: Corrections,
): SystemReading<SajuBirthRaw> {
  // 기둥은 `computePillars` 와 같은 한 곳(`sajuBirthPillarsWith`)에서 받는다.
  // 대운 날수는 월주가 절기와 견주는 날짜로 센다.
  const { civil, offset } = termClockWith(input, corrections);
  const hasHour = Boolean(input.time);

  const { year, month, day, hour } = sajuBirthPillarsWith(input, corrections);

  const dayEl = stemElement(day.stem);
  const dayPol = stemPolarity(day.stem);

  // 일간 자신은 십신 집계에서 뺀다. 자기 자신은 비견이 아니다.
  const { tenGods, elements } = tally(dayEl, dayPol, [
    { pillar: year },
    { pillar: month },
    { pillar: day, skipStem: true },
    ...(hour ? [{ pillar: hour }] : []),
  ]);
  elements[dayEl] += 1;

  const stageDefs: Array<[LifeStage, Pillar | null]> = [
    ["초년", year],
    ["청년", month],
    ["중년", day],
    ["말년", hour],
  ];
  const stages: StageReading[] = stageDefs
    .filter((entry): entry is [LifeStage, Pillar] => entry[1] !== null)
    .map(([stage, pillar]) => ({
      stage,
      pillar,
      tenGod: tenGod(
        dayEl,
        dayPol,
        branchElement(pillar.branch),
        branchPolarity(pillar.branch),
      ),
    }));

  // 대운은 성별을 받았을 때만 낸다. 방향을 정할 수 없으면 계산이 성립하지
  // 않는다. 없으면 시기 판단은 네 기둥과 세운에 기댄다.
  let luck: SajuRaw["luck"] = null;
  let direction: SajuRaw["luckDirection"] = null;

  if (input.gender) {
    direction = luckDirection(year.stem, input.gender) === 1 ? "forward" : "backward";
    const periods = luckPeriods(
      civil.year,
      civil.month,
      civil.day,
      input.gender,
      { year, month },
      8,
      offset,
      corrections.has("term_table"),
    );
    luck = periods.map((p) => ({
      ...p,
      tenGod: tenGod(
        dayEl,
        dayPol,
        stemElement(p.pillar.stem),
        stemPolarity(p.pillar.stem),
      ),
    }));
  }

  const raw: SajuBirthRaw = {
    year,
    month,
    day,
    hour,
    dayStem: day.stem,
    dayElement: dayEl,
    tenGods,
    groups: groupTenGods(tenGods),
    elements,
    wealthBalance: { 정재: tenGods.정재, 편재: tenGods.편재 },
    authorityBalance: { 정관: tenGods.정관, 편관: tenGods.편관 },
    outputBalance: { 식신: tenGods.식신, 상관: tenGods.상관 },
    stages,
    hasHour,
    luck,
    luckDirection: direction,
  };

  const pillarText = [year, month, day, hour]
    .filter((p): p is Pillar => p !== null)
    .map((p) => `${p.stem}${p.branch}`)
    .join(" ");

  return {
    system: "saju",
    raw,
    summary: `${pillarText} · 일간 ${day.stem}(${dayEl})`,
  };
}

export function computeSaju(
  input: BirthInput,
  now: Date,
): SystemReading<SajuRaw> {
  return computeSajuWith(input, now, ALL_CORRECTIONS);
}

export function computeSajuWith(
  input: BirthInput,
  now: Date,
  corrections: Corrections,
): SystemReading<SajuRaw> {
  const birth = computeSajuBirthWith(input, corrections);
  const { hasHour, luck, luckDirection: direction, ...head } = birth.raw;
  const dayEl = birth.raw.dayElement;
  const dayPol = stemPolarity(birth.raw.day.stem);

  const thisYear = kstYear(now);
  const yearIdx = ((thisYear - 4) % 60 + 60) % 60;
  const currentPillar: Pillar = {
    stem: STEMS[yearIdx % 10]!,
    branch: BRANCHES[yearIdx % 12]!,
  };

  let nowLuck: SajuRaw["currentLuck"] = null;
  if (luck) {
    // 한국 나이로 센다. 사주에서 대운을 셀 때 쓰는 방식이다. 태어난 해는 절기와 견주는
    // 시각이 아니라 태어난 곳의 달력에서 읽는다. 앞의 것은 연말 밤에 다음 해로 넘어간다.
    const age = thisYear - standardCivil(input).year + 1;
    const found = currentLuck(luck, age);
    if (found) nowLuck = { ...found, age };
  }

  const raw: SajuRaw = {
    ...head,
    currentYear: {
      year: thisYear,
      pillar: currentPillar,
      tenGod: tenGod(
        dayEl,
        dayPol,
        stemElement(currentPillar.stem),
        stemPolarity(currentPillar.stem),
      ),
    },
    hasHour,
    luck,
    luckDirection: direction,
    currentLuck: nowLuck,
  };

  return { system: "saju", raw, summary: birth.summary };
}

export * from "./ganzhi";
export * from "./tenGods";
export * from "./luck";
