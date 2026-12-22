/**
 * 만세력·일진·택일 인수 시험의 공용 도우미.
 *
 * 이 에픽이 새로 만드는 엔진 모듈은 여기서 부르지 않는다. 기존 엔진 함수와
 * 고정 파일, 시험 안에서 따로 정한 기준값만 둔다.
 */
import { expect } from "vitest";

import { computePillars, type BirthInput, type TenGod } from "../../../packages/engines/src/index";
import {
  dayPillar,
  stemElement,
  stemPolarity,
  type Branch,
  type Element,
  type Pillar,
  type Stem,
} from "../../../packages/engines/src/saju/ganzhi";
import { tenGod } from "../../../packages/engines/src/saju/tenGods";

import kasi2027Json from "./fixtures/kasi-2027.json";
import kasiSamplesJson from "./fixtures/kasi-samples.json";
import manseSamplesJson from "./fixtures/manse-samples.json";

export const STEMS_KO = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const satisfies readonly Stem[];
export const BRANCHES_KO = [
  "자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해",
] as const satisfies readonly Branch[];

/** 엔진의 간지는 한글 글자라 두 글자를 잇기만 한다. */
export function ganji(p: Pillar): string {
  return p.stem + p.branch;
}

/** 60갑자에서 `steps` 칸 옮긴 간지. */
export function shiftGanji(p: Pillar, steps: number): string {
  const stem = STEMS_KO[(((STEMS_KO.indexOf(p.stem) + steps) % 10) + 10) % 10];
  const branch = BRANCHES_KO[(((BRANCHES_KO.indexOf(p.branch) + steps) % 12) + 12) % 12];
  return `${stem}${branch}`;
}

/** 출생 입력. 시각과 성별이 없으면 칸을 넣지 않는다. */
export function birth(date: string, time?: string, gender?: "male" | "female"): BirthInput {
  return {
    date,
    ...(time === undefined ? {} : { time }),
    ...(gender === undefined ? {} : { gender }),
  };
}

// ── 독립 십신과 지장간 ──────────────────────────────────

/** 십신 이름 열 개. 비견부터 정인까지 음양 같은 쪽이 앞이다. */
export const TEN_GOD_KO_REF = [
  "비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인",
] as const satisfies readonly TenGod[];

/**
 * 시험 안에서 따로 낸 십신. 천간 번호를 둘로 나눈 몫이 오행(목화토금수)이고
 * 상생 차례에서 떨어진 칸 수가 십신의 짝을 정한다.
 */
export function expectedTenGod(dayMaster: Stem, other: Stem): TenGod {
  const dm = STEMS_KO.indexOf(dayMaster);
  const target = STEMS_KO.indexOf(other);
  const distance = (Math.floor(target / 2) - Math.floor(dm / 2) + 5) % 5;
  const samePolarity = dm % 2 === target % 2;
  return TEN_GOD_KO_REF[distance * 2 + (samePolarity ? 0 : 1)]!;
}

/** 기존 엔진의 십신을 두 천간으로 부른다. */
export function engineTenGod(dayMaster: Stem, other: Stem): TenGod {
  return tenGod(stemElement(dayMaster), stemPolarity(dayMaster), stemElement(other), stemPolarity(other));
}

/** 지장간을 여기·중기·정기 차례로 적은 표. 마지막 천간이 본기다. */
export const HIDDEN_STEMS_REF: Readonly<Record<Branch, readonly Stem[]>> = {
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

export function mainStemOf(branch: Branch): Stem {
  return HIDDEN_STEMS_REF[branch].at(-1)!;
}

/** 기둥의 천간과 지지 본기로 센 오행 분포. */
export function countElements(pillars: readonly Pillar[]): Record<Element, number> {
  const count: Record<Element, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  for (const p of pillars) {
    count[stemElement(p.stem)] += 1;
    count[stemElement(mainStemOf(p.branch))] += 1;
  }
  return count;
}

export function sum(values: readonly number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

// ── 고정 파일 ──────────────────────────────────────────

export interface KasiDay {
  date: string;
  lunar: { year: number; month: number; day: number; leap: boolean };
  iljin: string;
  secha: string;
  /** 윤달이면 빈 글이다. */
  wolgeon: string;
}

export const SAMPLE_TAGS = ["jeolip", "midnight", "leap", "dst", "no_time", "no_gender"] as const;
export type SampleTag = (typeof SAMPLE_TAGS)[number];

export interface ManseSample {
  id: string;
  input: { date: string; time?: string; gender?: "male" | "female" };
  tags: SampleTag[];
  corrected: { date: string; time: string } | null;
  expected: { year: string; month: string; day: string; hour: string | null };
  note: string;
}

export const KASI_2027: readonly KasiDay[] = kasi2027Json;
export const KASI_SAMPLES: readonly KasiDay[] = kasiSamplesJson;
export const SAMPLES = manseSamplesJson as readonly ManseSample[];

export function sampleInput(sample: ManseSample): BirthInput {
  return birth(sample.input.date, sample.input.time, sample.input.gender);
}

/** 실패 메시지에 붙이는 표본 이름표. */
export function sampleLabel(sample: ManseSample): string {
  const corrected = sample.corrected ? `${sample.corrected.date} ${sample.corrected.time}` : "시각 없음";
  return `${sample.id} [${sample.tags.join(", ")}] 보정 ${corrected}`;
}

export function samplesWithTag(tag: SampleTag): ManseSample[] {
  return SAMPLES.filter((s) => s.tags.includes(tag));
}

/** 일진·택일 시험이 함께 쓰는 출생 입력(S01). */
export const S01_INPUT: BirthInput = birth("1950-06-15", "10:30", "male");

// ── 시험 입력 ──────────────────────────────────────────

/** 양력 날짜에 날 수를 더한다. 세계시 자정만 써서 실행 환경의 시간대와 상관없다. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** 같은 날 안에서 한 시간 앞 시각이다. 01:00 앞 시각은 날짜가 바뀌므로 받지 않는다. */
function oneHourEarlier(time: string): string {
  const hour = Number(time.slice(0, 2));
  if (hour < 1) throw new Error(`한 시간을 빼면 날짜가 바뀐다: ${time}`);
  return `${String(hour - 1).padStart(2, "0")}${time.slice(2)}`;
}

export const DM10: readonly BirthInput[] = Array.from({ length: 10 }, (_, i) =>
  birth(addDays("1990-06-01", i), "12:00", "male"),
);
export const D10: readonly string[] = Array.from({ length: 10 }, (_, i) => addDays("2027-01-01", i));

export const PURPOSES = ["move", "marriage", "opening", "contract"] as const;
export const MONTHS_2027: readonly string[] = Array.from(
  { length: 12 },
  (_, i) => `2027-${String(i + 1).padStart(2, "0")}`,
);

/** 앱의 출생 입력이 받는 범위(1900~2100년). */
export const RANGE_FROM = "1900-01-01";
export const RANGE_TO = "2100-12-31";

/** 기존 계산이 낸 일간. */
export function dayMasterOf(input: BirthInput): Stem {
  return computePillars(input).day.charAt(0) as Stem;
}

// ── 글 판정 ────────────────────────────────────────────

export const FORBIDDEN = [
  // 겁주는 말
  "죽음", "사망", "사고", "재앙", "재난", "횡액", "액운", "흉사", "불길", "저주", "파멸", "망하", "큰일 나", "화를 입",
  // 건강 조언
  "질병", "병원", "수술", "입원", "치료", "진단", "복용", "건강검진",
  // 투자 조언
  "투자", "주식", "코인", "부동산", "매수", "매도", "대출", "수익률", "재테크", "복권", "로또",
] as const;

export const MANSE_RULE_MARKS = ["서머타임", "경도", "야자시"] as const;
export const TAEKIL_RULE_MARKS = ["손 없는 날", "일간"] as const;
export const DISCLAIMER_MARKS = ["오락", "참고"] as const;

/** 글마다 걸린 금지 낱말. 하나도 없으면 빈 배열이다. */
export function forbiddenHits(texts: Iterable<string>): string[] {
  return [...new Set(texts)].flatMap((text) =>
    FORBIDDEN.filter((word) => text.includes(word)).map((word) => `「${word}」 ← ${text}`),
  );
}

export function missingMarks(text: string, marks: readonly string[]): string[] {
  return marks.filter((mark) => !text.includes(mark));
}

// ── 시험 머리 단언 ──────────────────────────────────────

/** 표본 32개의 꼴과 천문연 자료와의 이어짐을 본다. */
export function assertSamplesFixture(): void {
  expect(SAMPLES.map((s) => s.id)).toEqual(
    Array.from({ length: 32 }, (_, i) => `S${String(i + 1).padStart(2, "0")}`),
  );
  const kasiByDate = new Map([...KASI_SAMPLES, ...KASI_2027].map((d) => [d.date, d]));

  for (const s of SAMPLES) {
    const label = sampleLabel(s);
    expect(Object.keys(s).sort(), label).toEqual(["corrected", "expected", "id", "input", "note", "tags"]);
    expect(s.note.trim(), label).not.toBe("");
    // 시각·성별이 빠진 표본에만 그 표지가 붙는다.
    expect(s.tags.includes("no_time"), label).toBe(s.input.time === undefined);
    expect(s.tags.includes("no_gender"), label).toBe(s.input.gender === undefined);
    // 출생지가 비어 경도 보정이 없다. 서머타임 표본만 한 시간 앞이고 나머지는 입력 그대로다(ADR-0080 2.2·2.3).
    expect(s.corrected, label).toEqual(
      s.input.time === undefined
        ? null
        : { date: s.input.date, time: s.tags.includes("dst") ? oneHourEarlier(s.input.time) : s.input.time },
    );
    expect(s.expected.hour === null, label).toBe(s.input.time === undefined);
    // 자정에 날이 바뀌므로 일주는 언제나 그 양력 날의 천문연 일진이다.
    expect(s.expected.day, label).toBe(kasiByDate.get(s.input.date)?.iljin);
  }

  for (const tag of SAMPLE_TAGS) {
    expect(samplesWithTag(tag).length, `${tag} 표본 수`).toBeGreaterThan(0);
  }

  // 윤달 표본의 note 는 천문연 자료의 윤달 줄을 가리킨다.
  const leapSamples = samplesWithTag("leap");
  expect(leapSamples.map((s) => s.id)).toEqual(["S21", "S22", "S23"]);
  for (const s of leapSamples) {
    const day = KASI_SAMPLES.find((d) => d.date === s.input.date);
    expect(day?.lunar.leap, s.id).toBe(true);
    expect(s.note, s.id).toContain(`kasi-samples.json ${s.input.date} 줄`);
    expect(s.note, s.id).toContain(`윤${day?.lunar.month}월 ${day?.lunar.day}일(leap true)`);
  }
}

/** 2027년 365일이 빠짐없이 이어지는지 본다. */
export function assertKasi2027Fixture(): void {
  expect(KASI_2027).toHaveLength(365);
  expect(KASI_2027.map((d) => d.date)).toEqual(
    Array.from({ length: 365 }, (_, i) => addDays("2027-01-01", i)),
  );
  expect(KASI_2027.filter((d) => d.lunar.day < 1 || d.lunar.day > 30)).toEqual([]);
}

/** 독립 십신이 기존 엔진의 십신과 100조합 모두 같은지 본다. */
export function assertTenGodReference(): void {
  const mismatched = STEMS_KO.flatMap((dm) =>
    STEMS_KO.filter((other) => expectedTenGod(dm, other) !== engineTenGod(dm, other)).map(
      (other) => `${dm}→${other}`,
    ),
  );
  expect(mismatched).toEqual([]);
}

/** 일간 열 입력이 열 천간을 모두 덮는지 본다. */
export function assertDayMasterInputs(): void {
  expect(new Set(DM10.map(dayMasterOf))).toEqual(new Set(STEMS_KO));
}

/** 일진 열 날짜의 천간이 모두 다른지 본다. */
export function assertIljinDates(): void {
  const stems = D10.map((date) => {
    const [y, m, d] = date.split("-").map(Number);
    return dayPillar(y!, m!, d!).stem;
  });
  expect(new Set(stems).size).toBe(10);
}
