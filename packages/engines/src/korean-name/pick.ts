/**
 * 태어난 날로 한국 이름을 고르는 규칙이다. 순수 함수뿐이고 같은 입력이면 늘 같은 이름을 같은 차례로 낸다.
 *
 * 1. 여섯 글자의 오행을 만세력과 같은 함수로 센다. 태어난 시각은 받지 않는다.
 * 2. 가장 적은 오행을 고른다. 같으면 일간을 낳는 오행, 그것도 아니면 목·화·토·금·수 차례다.
 * 3. 그 오행의 이름을 일주에서 시작하는 차례로 세우고 셋씩 묶는다.
 */
import { computeManseTable } from "../manse/table";
import type { ManseError } from "../manse/types";
import { BRANCHES, STEMS, type Element, type Pillar, type Stem } from "../saju/ganzhi";
import { stemElement } from "../saju/ganzhi";
import type { BirthInput } from "../types";
import { KOREAN_NAMES, type KoreanName, type NameFeel } from "./names";

export const NAME_ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];

/** 한 번에 보이는 이름 수다. */
export const NAMES_PER_SET = 3;

/** 고르는 사람이 바라는 느낌이다. `any` 는 상관없음이다. */
export type NameWish = "f" | "m" | "any";

/** 이보다 앞에 태어난 사람에게는 2000년보다 앞에 많이 쓰인 이름을 하나 넣는다. */
const OLDER_BIRTH = 1995;
const OLDER_NAME = 2000;

/** 나를 낳는 오행이다. 물이 나무를, 나무가 불을 낳는다. */
export function motherElement(element: Element): Element {
  return NAME_ELEMENTS[(NAME_ELEMENTS.indexOf(element) + 4) % 5] ?? element;
}

export function scarceElement(counts: Readonly<Record<Element, number>>, dayMaster: Stem): Element {
  const least = Math.min(...NAME_ELEMENTS.map((element) => counts[element]));
  const scarce = NAME_ELEMENTS.filter((element) => counts[element] === least);
  const mother = motherElement(stemElement(dayMaster));
  return scarce.includes(mother) ? mother : (scarce[0] ?? mother);
}

/** 육십갑자 번호다. 갑자가 0, 계해가 59 다. */
export function pillarIndex({ stem, branch }: Pillar): number {
  const [s, b] = [STEMS.indexOf(stem), BRANCHES.indexOf(branch)];
  return (6 * s - 5 * b + 60) % 60;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** 묶음 크기와 서로소인 걸음이다. 묶음의 5분의 2 쯤을 건너뛰어 번호가 이웃한 이름이 나란히 나오지 않게 한다. */
function strideOf(size: number): number {
  let stride = Math.max(1, Math.round(size * 0.4));
  while (gcd(stride, size) !== 1) stride += 1;
  return stride;
}

/** 한글이나 가나가 같으면 한 번에 함께 내지 않는다. 유나와 윤아는 일본어로 같은 이름이다. */
function clashes(a: KoreanName, b: KoreanName): boolean {
  return a.hangul === b.hangul || a.kana === b.kana;
}

function suitsWish(feel: NameFeel, wish: NameWish): boolean {
  return wish === "any" || feel === "u" || feel === wish;
}

/** 태어난 때에 어울리는 이름인가. 젊은 사람에게는 태어난 연대에 많이 쓰인 이름이다. */
export function suitsBirthYear(name: KoreanName, birthYear: number): boolean {
  if (birthYear < OLDER_BIRTH) return name.from < OLDER_NAME;
  const decade = Math.floor(birthYear / 10) * 10;
  return name.from <= decade && decade <= name.to;
}

export interface NameQuery {
  element: Element;
  wish: NameWish;
  /** 일주의 육십갑자 번호다. */
  day: number;
  birthYear: number;
}

/**
 * 그 사람에게 내놓을 이름을 셋씩 묶어 모두 낸다. 첫 묶음이 먼저 보이고 「셋 더 보기」 가 다음 묶음을 보인다.
 * 마지막 묶음에 이름이 모자라면 앞에 나온 이름으로 채운다.
 */
export function nameSets({ element, wish, day, birthYear }: NameQuery): readonly (readonly KoreanName[])[] {
  const pool = KOREAN_NAMES.filter((name) => name.element === element && suitsWish(name.feel, wish));
  const stride = strideOf(pool.length);
  const line = pool.flatMap((_, turn) => pool[(day + turn * stride) % pool.length] ?? []);

  const left = [...line];
  const sets: KoreanName[][] = [];
  while (left.length > 0) {
    const set: KoreanName[] = [];
    const take = (from: readonly KoreanName[], fits: (name: KoreanName) => boolean): void => {
      const found = from.find((name) => fits(name) && !set.some((one) => clashes(one, name)));
      if (found === undefined) return;
      set.push(found);
      const at = left.indexOf(found);
      if (at >= 0) left.splice(at, 1);
    };
    while (set.length < NAMES_PER_SET) {
      const before = set.length;
      const last = sets.length === 0 && before === NAMES_PER_SET - 1;
      if (last && !set.some((name) => suitsBirthYear(name, birthYear))) take(left, (name) => suitsBirthYear(name, birthYear));
      if (set.length === before) take(left, () => true);
      if (set.length === before) take(line, () => true);
      if (set.length === before) throw new Error(`${element} 이름이 셋이 되지 않는다`);
    }
    sets.push(set);
  }
  return sets;
}

export interface NameReading {
  ok: true;
  /** 연·월·일 기둥이다. */
  pillars: { year: Pillar; month: Pillar; day: Pillar };
  counts: Readonly<Record<Element, number>>;
  element: Element;
  /** 여섯 글자에 하나도 없으면 참이다. 아니면 가장 적은 오행이다. */
  missing: boolean;
  sets: readonly (readonly KoreanName[])[];
}

/** 시각은 받아도 쓰지 않는다. 만세력에서 시각을 비웠을 때와 같은 여섯 글자가 나온다. */
export function readKoreanNames(input: BirthInput, wish: NameWish): NameReading | { ok: false; error: ManseError } {
  const table = computeManseTable({ ...input, time: undefined });
  if (!table.ok) return table;
  const element = scarceElement(table.elements, table.dayMaster);
  return {
    ok: true,
    pillars: { year: table.year.pillar, month: table.month.pillar, day: table.day.pillar },
    counts: table.elements,
    element,
    missing: table.elements[element] === 0,
    sets: nameSets({ element, wish, day: pillarIndex(table.day.pillar), birthYear: Number(input.date.slice(0, 4)) }),
  };
}
