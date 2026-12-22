/**
 * 출생 입력에서 만세력 표를 만든다(Product ADR-0071 2절 2·6절).
 * 기둥·오행·대운은 기존 사주 엔진의 값을 그대로 쓴다. 지장간 표는 기존 엔진에 없어 여기에 새로 둔다.
 */

import { ALL_CORRECTIONS } from "../corrections";
import { DISCLAIMER_TEXT, MANSE_RULES_TEXT } from "../manse-texts";
import { computeSajuBirth } from "../saju";
import { stemElement, stemPolarity, type Branch, type Pillar, type Stem } from "../saju/ganzhi";
import { luckPeriods } from "../saju/luck";
import { tenGod, type TenGod } from "../saju/tenGods";
import { termClockWith } from "../time/clock";
import type { BirthInput } from "../types";
import { readDate, type ManseColumn, type ManseResult, type ManseTable } from "./types";

/** 만세력이 보여 주는 대운 줄 수. 기존 사주 결과는 여덟 줄이다. */
const DAEWOON_ROWS = 10;

/** 지지마다 숨은 천간. 여기·중기·정기 순이고 중기가 없는 지지는 둘이다. */
export const HIDDEN_STEMS: Readonly<Record<Branch, readonly Stem[]>> = {
  자: ["임", "계"],
  축: ["계", "신", "기"],
  인: ["무", "병", "갑"],
  묘: ["갑", "을"],
  진: ["을", "계", "무"],
  사: ["무", "경", "병"],
  오: ["병", "기", "정"],
  미: ["정", "을", "기"],
  신: ["무", "임", "경"],
  유: ["경", "신"],
  술: ["신", "정", "무"],
  해: ["무", "갑", "임"],
};

/** 태어난 날 천간에서 본 다른 천간의 십신. */
export function stemTenGod(dayMaster: Stem, stem: Stem): TenGod {
  return tenGod(stemElement(dayMaster), stemPolarity(dayMaster), stemElement(stem), stemPolarity(stem));
}

function columnOf(dayMaster: Stem, pillar: Pillar): ManseColumn {
  const hiddenStems = HIDDEN_STEMS[pillar.branch].map((stem) => ({ stem, tenGod: stemTenGod(dayMaster, stem) }));
  return {
    pillar,
    stemTenGod: stemTenGod(dayMaster, pillar.stem),
    // 지지의 십신은 본기(정기) 천간으로 본다. 지지 음양으로 보는 `computeSajuBirth` 의 `stages` 와는 자·사·오·해에서 갈린다.
    branchTenGod: hiddenStems[hiddenStems.length - 1]!.tenGod,
    hiddenStems,
  };
}

function daewoonOf(input: BirthInput, year: Pillar, month: Pillar, direction: "forward" | "backward" | null): ManseTable["daewoon"] {
  if (!input.gender || !direction) return null;
  const { civil, offset } = termClockWith(input, ALL_CORRECTIONS);
  const periods = luckPeriods(
    civil.year,
    civil.month,
    civil.day,
    input.gender,
    { year, month },
    DAEWOON_ROWS,
    offset,
  );
  return {
    direction,
    rows: periods.map(({ fromAge, pillar }, index) => ({ index, startAge: fromAge, pillar })),
  };
}

export function computeManseTable(input: BirthInput): ManseResult {
  const read = readDate(input.date);
  if (!read.ok) return read;

  const { year, month, day, hour, elements, luckDirection } = computeSajuBirth(input).raw;
  const dayMaster = day.stem;
  const daewoon = daewoonOf(input, year, month, luckDirection);

  return {
    ok: true,
    year: columnOf(dayMaster, year),
    month: columnOf(dayMaster, month),
    day: { ...columnOf(dayMaster, day), stemTenGod: "day_master" },
    hour: hour && columnOf(dayMaster, hour),
    dayMaster,
    elements,
    daewoon,
    daewoonMissingReason: daewoon ? null : "no_gender",
    rules: MANSE_RULES_TEXT,
    disclaimer: DISCLAIMER_TEXT,
  };
}
