// @vitest-environment node
/**
 * TASK-4(결과 문장 고침) 몫 TC-033 이다. 결과 문장을 새 판으로 다시 뽑아도 문장 글 밖 칸(유형 키·축 점수·궁합 판정·출처)은 같아야 한다.
 * 바뀌기 전 골든(`selection-base.before.json`)과 다시 뽑은 골든(`selection-base.json`)을 견준다.
 * 차이 견줌 `diffSelectionSnapshots` 가 빈 배열만 내면 차이를 보는 단언이 거저 통과한다. 그래서 실제 골든을 견주는 시험도
 * 견본 쌍을 먼저 넣어 차이를 잡는지 확인한다. 두 골든의 머리 칸 `baseCommit` 은 견주지 않는다(뽑은 판이 서로 다르다).
 * 궁합 판정을 보는 기존 단위 시험은 CIC-0001 이 기대값을 바꾸지 않은 채 돌린다. 이 파일은 돌리지 않는다.
 * 골든은 git 을 부르지 않고 커밋된 파일만 읽는다.
 *
 * 골든 대체(ADR-0073 2.6): 시기 부호·지지 십신·태국 요일·달 황경을 고치며 `selection-base.json` 을 다시 뽑고 결과 13개를 더했다.
 * 그래서 셋째 시험은 「차이 0건」 대신 고친 계산이 닿는 칸에서만 차이가 나는지 본다. 바뀌기 전 골든은 그대로 두고 견준다.
 * 유형 키는 스냅숏의 소축 점수에서 시험이 따로 계산해 두 골든을 모두 검사한다.
 *
 * 가르는 값 교체(ADR-0079 2.1·2.2): 영역 글자를 0 대신 표본에서 정한 값으로 가른다. 유형 32개를 모두 담으려고 결과 13개(t46~t58)를 더했다.
 * 셋째 시험은 앞 골든과 겹치는 결과의 차이가 두 ADR 이 바꾸는 칸 안에 있는지 본다. 어느 ADR 이 낸 차이인지는 가르지 않는다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

import { describe, expect, it, vi } from "vitest";

import { TYPE_DOMAIN_CUTS } from "../../../packages/axes/src/type-cuts.generated";
import { readQGolden } from "./__golden__/q-read-golden";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const AFTER_GOLDEN = fileURLToPath(new URL("../../../apps/web/server/results/__fixtures__/selection-base.json", import.meta.url));

type Snapshots = Record<string, Record<string, unknown>>;
interface SnapshotShape {
  type32: string;
  scores: Record<string, number>;
  crossVerdicts: string[];
  sections: { sectionId: string; sources: unknown[]; texts: string[] }[];
}

type TimingSigns = readonly [e1: number, e2: number, e3: number];
/** 고치기 전에는 시기 영역도 세 소축의 단순 평균이었다. */
const OLD_TIMING_SIGNS: TimingSigns = [1, 1, 1];
/** ADR-0073 2.1: E2 는 양수가 조기라 부호를 뒤집어 평균한다. */
const NEW_TIMING_SIGNS: TimingSigns = [1, -1, 1];

/** 영역마다 [큰 쪽, 작은 쪽] 이름이다. */
const AREA_LETTERS = { A: ["out", "acc"], B: ["cir", "acc"], C: ["fast", "slow"], D: ["exp", "dep"] } as const;

type Cuts = Readonly<Record<"A" | "B" | "C" | "D" | "E", { cut: number; tieTo: "positive" | "negative" }>>;
/** 가르는 값을 바꾸기 전에는 모든 영역을 0 에서 갈랐고 0 은 큰 쪽이었다. 동률 허용 폭이 없다. */
const OLD_CUTS = null;
/** ADR-0079 2.1: 이만큼 안의 차이는 가르는 값과 같은 것으로 보고 `tieTo` 쪽을 고른다. */
const TIE_EPSILON = 1e-9;

const meanOf = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;

function isPlusSide(value: number, area: keyof Cuts, cuts: Cuts | null): boolean {
  if (cuts === null) return value >= 0;
  const { cut, tieTo } = cuts[area];
  return Math.abs(value - cut) <= TIE_EPSILON ? tieTo === "positive" : value > cut;
}

/**
 * 소축 점수만 보고 유형 키를 계산한다. 구현의 유형 함수를 부르지 않는다.
 * 시기 영역은 부호를 맞춘 세 소축이 모두 0 이상이면 만기, 모두 0 미만이면 일찍이고 섞이면 평균을 가르는 값으로 가른다(ADR-0079 2.2).
 * 옛 규칙(0 에서 가름)에서는 이 순서가 「평균이 0 이상이면 만기」와 같은 답을 낸다.
 */
function expectedType32(scores: Record<string, number>, signs: TimingSigns, cuts: Cuts | null): string {
  const letters = (["A", "B", "C", "D"] as const).map((area) => {
    const [plus, minus] = AREA_LETTERS[area];
    return isPlusSide(meanOf([1, 2, 3, 4].map((index) => scores[`${area}${index}`] ?? Number.NaN)), area, cuts) ? plus : minus;
  });
  const timing = signs.map((sign, index) => sign * (scores[`E${index + 1}`] ?? Number.NaN));
  const late = timing.every((value) => value >= 0) || (!timing.every((value) => value < 0) && isPlusSide(meanOf(timing), "E", cuts));
  return [...letters, late ? "late" : "early"].join("-");
}

function typeProblems(snapshots: Snapshots, signs: TimingSigns, cuts: Cuts | null): string[] {
  return Object.entries(snapshots).flatMap(([id, perLocale]) =>
    Object.entries(perLocale).flatMap(([locale, value]) => {
      const { type32, scores } = value as SnapshotShape;
      const expected = expectedType32(scores, signs, cuts);
      return type32 === expected ? [] : [`${id}.${locale}: ${type32} 기대 ${expected}`];
    }),
  );
}

/** ADR-0073·ADR-0079 가 바꿀 수 있는 칸이다. E2·E3 점수와 구획 이름·차례는 들지 않는다. */
const ALLOWED_DIFF = /^[^.]+\.(ko|en)\.(type32|scores\.([A-D][1-4]|E1)|crossVerdicts\[\d+\]|sections\[\d+\]\.(sources|texts)(\[\d+\](\.\w+)?)?)$/;

/** 시기 영역(E) 평균으로 문장을 고르는 구획이다. */
const TIMING_SECTION = "domain_e";

function isUntouchedAxis(verdict: string): boolean {
  return verdict.startsWith("E2:") || verdict.startsWith("E3:");
}

function diffOf(before: unknown, after: unknown) {
  return import("@/server/results/selection-snapshot").then(({ diffSelectionSnapshots }) => diffSelectionSnapshots(before, after));
}

/** 골든 `snapshots` 의 (결과 아이디 로캘) 쌍 수다. */
function snapshotCount(snapshots: Snapshots): number {
  return Object.values(snapshots).reduce((sum, perLocale) => sum + Object.keys(perLocale).length, 0);
}

/** 문장이 든 구획과 그 구획이 속한 스냅숏을 처음 것으로 고른다. */
function firstWithTexts(snapshots: Snapshots): { snapshot: SnapshotShape; texts: string[] } | null {
  for (const perLocale of Object.values(snapshots)) {
    for (const value of Object.values(perLocale)) {
      const snapshot = value as SnapshotShape;
      const section = snapshot.sections.find((candidate) => candidate.texts.length > 0);
      if (section !== undefined) return { snapshot, texts: section.texts };
    }
  }
  return null;
}

describe("결과 문장 골든", () => {
  it("TC-epic-20261104-033 문장 글 하나만 바뀐 쌍은 text 차이 1건을 낸다", async () => {
    const before = readQGolden("selection-base.before").snapshots;
    const after = structuredClone(before);
    const target = firstWithTexts(after);
    expect(target, "문장이 든 구획").not.toBeNull();
    if (target !== null) target.texts[0] = `${target.texts[0]}(바뀐 문장)`;

    const diffs = await diffOf(before, after);

    expect(diffs.map((diff) => diff.field)).toEqual(["text"]);
  });

  it("TC-epic-20261104-033 유형 키 하나만 바뀐 쌍은 other 차이 1건을 낸다", async () => {
    const before = readQGolden("selection-base.before").snapshots;
    const after = structuredClone(before);
    const target = firstWithTexts(after);
    expect(target, "문장이 든 구획").not.toBeNull();
    if (target !== null) target.snapshot.type32 = `${target.snapshot.type32}-바뀜`;

    const diffs = await diffOf(before, after);

    expect(diffs.map((diff) => diff.field)).toEqual(["other"]);
  });

  it("TC-epic-20261104-033 바뀌기 전 골든과 지금 골든은 기준 시각이 같고 문장 밖 칸 차이가 ADR-0073·ADR-0079 가 고친 계산에서만 난다", async () => {
    const before = readQGolden("selection-base.before");
    const after = JSON.parse(readFileSync(AFTER_GOLDEN, "utf8")) as { referenceTime: string; snapshots: Snapshots };
    expect(Object.keys(before.snapshots), "바뀌기 전 골든의 결과 아이디 수").toHaveLength(39);

    // 견본을 먼저 넣어 본다(테스트 계획 TC-033 동작 줄). 차이를 못 잡는 견줌이면 아래 「차이 0건」이 거저 통과한다.
    const probe = structuredClone(before.snapshots);
    const probeTarget = firstWithTexts(probe);
    expect(probeTarget, "문장이 든 구획").not.toBeNull();
    if (probeTarget !== null) probeTarget.snapshot.type32 = `${probeTarget.snapshot.type32}-바뀜`;
    const probeDiffs = await diffOf(before.snapshots, probe);
    expect(probeDiffs.map((diff) => diff.field), "견본 쌍에서 잡은 차이").toEqual(["other"]);

    expect(after.referenceTime, "기준 시각").toBe(before.referenceTime);
    expect(Object.keys(before.snapshots).filter((id) => after.snapshots[id] === undefined), "새 골든에서 빠진 결과 아이디").toEqual([]);
    const kept: Snapshots = Object.fromEntries(Object.keys(before.snapshots).map((id) => [id, after.snapshots[id] ?? {}]));
    expect(snapshotCount(before.snapshots), "앞 골든의 결과·언어 쌍 수").toBe(78);
    expect(snapshotCount(kept), "앞 골든과 겹치는 결과·언어 쌍 수").toBe(78);
    expect(snapshotCount(after.snapshots), "새 골든의 결과·언어 쌍 수").toBe(130);

    // 유형 키는 골든을 믿지 않고 그 스냅숏의 소축 점수에서 시험이 따로 계산한다. 앞 골든은 옛 규칙, 새 골든은 ADR-0073 부호와 ADR-0079 가르는 값이다.
    expect(typeProblems(before.snapshots, OLD_TIMING_SIGNS, OLD_CUTS), "앞 골든의 유형 키와 옛 규칙의 차이").toEqual([]);
    expect(typeProblems(after.snapshots, NEW_TIMING_SIGNS, TYPE_DOMAIN_CUTS), "새 골든의 유형 키와 ADR-0079 규칙의 차이").toEqual([]);
    expect(new Set(Object.values(after.snapshots).flatMap((perLocale) => Object.values(perLocale).map((value) => (value as SnapshotShape).type32))).size, "새 골든이 담은 유형 수").toBe(32);

    // 계산 수정이 닿지 않는 칸은 그대로다. E2·E3 점수와 교차 판정, 구획 차례가 여기 든다.
    const diffs = (await diffOf(before.snapshots, kept)).filter((diff) => diff.field === "other");
    expect(diffs.map((diff) => diff.path).filter((path) => !ALLOWED_DIFF.test(path)), "ADR-0073·ADR-0079 가 허용하지 않은 칸 차이의 경로").toEqual([]);
    let sameJudgmentCount = 0;
    for (const [id, perLocale] of Object.entries(before.snapshots)) {
      for (const [locale, value] of Object.entries(perLocale)) {
        const old = value as SnapshotShape;
        const now = kept[id]?.[locale] as SnapshotShape;
        const label = `${id}.${locale}`;
        expect(now.crossVerdicts.filter(isUntouchedAxis), `${label} E2·E3 교차 판정`).toEqual(old.crossVerdicts.filter(isUntouchedAxis));
        // 점수·유형 키·교차 판정이 모두 그대로인 결과는 시기 구획만 바뀔 수 있다. 시기 영역 평균은 E2 부호 때문에 점수가 같아도 바뀐다.
        const sameJudgment = !diffs.some((diff) => diff.path.startsWith(`${label}.`) && !diff.path.startsWith(`${label}.sections`));
        if (!sameJudgment) continue;
        sameJudgmentCount += 1;
        const changed = old.sections.filter((section, index) => !isDeepStrictEqual(section.sources, now.sections[index]?.sources)).map((section) => section.sectionId);
        expect(changed.filter((sectionId) => sectionId !== TIMING_SECTION), `${label} 시기 밖 구획의 문장 출처`).toEqual([]);
      }
    }
    expect(sameJudgmentCount, "점수가 그대로라 출처까지 견준 결과·언어 쌍 수").toBe(2);
  });
});
