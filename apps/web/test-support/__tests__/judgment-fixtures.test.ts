/**
 * ADR-0033 판정 대조표에서 끌어낸 목록과 시험 도움 모듈을 지킨다.
 * epic-20261115-i3-redo 대조 task 가 B2 를 문헌과 견줘 mismatch 로 적어 고친 판정은 B2 하나다.
 * 고친 판정의 다른 경우 도출은 합성 표로 고정한다.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { SUB_AXIS_IDS, TYPE_KEYS } from "@crossfate/axes";
import { julianDayNumber, termJdn } from "@crossfate/engines";
import { MATCH_AXES } from "@crossfate/match";
import { JUDGMENT_AUDIT, auditSystemOf, dependentSystems, fixedSystems } from "@crossfate/narrate";
import type { JudgmentAuditRow } from "@crossfate/narrate";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  DEPENDENT_SYSTEMS,
  FIXED_SYSTEMS,
  FIXED_TRAIT_AXES,
  fieldItemOf,
  fixedTraitAxesOf,
} from "@/server/result-view/fixed-judgments";
import { buildResultReading } from "@/server/result-view/result-reading";
import { TRAIT_AXES } from "@/server/result-view/timing-item";

import { sajuJudgmentValueOf } from "../../../../packages/narrate/src/audit/saju-judgment";
import {
  judgmentValueOf,
  readJudgmentGolden,
  sentencesForValue,
  unverifiableBaseline,
} from "../judgment-golden";
import type { JudgmentGoldenCase } from "../judgment-golden";
import { findOppositeSentences } from "../opposite-sentence-scan";
import { JUDGMENT_BASE_COMMIT } from "../judgment-base";
import {
  REGRESSION_BASE_PATH,
  REGRESSION_FIXTURE_INPUTS,
  REGRESSION_LOCALES,
  REGRESSION_PAIRS,
  // 판정 기준 넷은 이 증분 기준 시각으로 뽑았다(ADR-0063, 테스트 계획 1절).
  JUDGMENT_REFERENCE_TIME as REGRESSION_REFERENCE_TIME,
  compatSnapshot,
  diffOutsideFixed,
  regressionSnapshot,
} from "../judgment-regression";
import type { RegressionSentence, RegressionSnapshot } from "../judgment-regression";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

function makeRow(over: Partial<JudgmentAuditRow> & { system: string }): JudgmentAuditRow {
  return {
    area: "personality",
    subAxis: null,
    name: "합성 행",
    nameEn: "Synthetic row",
    source: null,
    codeRule: null,
    sourceRef: "",
    sourceRule: "",
    codeRuleBefore: "",
    verdict: "unverifiable",
    inputsFrom: [],
    values: [],
    evidence: [],
    ...over,
  };
}

describe("대조표에서 끌어낸 목록", () => {
  it("FIXED_SYSTEMS 와 DEPENDENT_SYSTEMS 는 대조표에서 함수로 끌어낸 값과 같다", () => {
    expect(FIXED_SYSTEMS).toEqual(fixedSystems(JUDGMENT_AUDIT));
    expect(DEPENDENT_SYSTEMS).toEqual(dependentSystems(JUDGMENT_AUDIT));
  });

  it("기둥 행은 많아야 하나이고 그 행의 system 은 pillars 다", () => {
    const pillarRows = JUDGMENT_AUDIT.filter((row) => row.area === "pillars");
    expect(pillarRows.length).toBeLessThanOrEqual(1);
    expect(pillarRows.every((row) => row.system === "pillars")).toBe(true);
  });

  it("FIXED_TRAIT_AXES 는 TRAIT_AXES 의 부분집합이고 E2 와 E3 가 없다", () => {
    expect(FIXED_TRAIT_AXES.filter((axis) => !TRAIT_AXES.includes(axis))).toEqual([]);
    expect(FIXED_TRAIT_AXES).not.toContain("E2");
    expect(FIXED_TRAIT_AXES).not.toContain("E3");
  });
});

describe("고친 성격 축 도출(합성 표)", () => {
  it("소축 A2 가 mismatch 이고 영역 A 가 그 소축을 읽으면 A2 와 type 을 TRAIT_AXES 순서로 낸다", () => {
    const audit = [
      makeRow({ system: "axis:A2", subAxis: "A2", verdict: "mismatch" }),
      makeRow({ system: "axis:A1", subAxis: "A1" }),
      makeRow({ system: "domain:A", inputsFrom: ["axis:A1", "axis:A2"] }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual(["A2", "type"]);
  });

  it("영역 A 만 mismatch 이면 type 하나를 낸다", () => {
    const audit = [
      makeRow({ system: "axis:A1", subAxis: "A1" }),
      makeRow({ system: "domain:A", verdict: "mismatch", inputsFrom: ["axis:A1"] }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual(["type"]);
  });

  it("기둥 행과 재물 행이 mismatch 여도 성격 축은 비어 있다", () => {
    const audit = [
      makeRow({ system: "pillars", area: "pillars", verdict: "mismatch" }),
      makeRow({ system: "axis:B1", subAxis: "B1", area: "wealth", verdict: "mismatch" }),
      makeRow({ system: "domain:A", inputsFrom: ["axis:A1"] }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual([]);
  });

  it("E2 와 E3 행이 mismatch 여도 성격 축에 넣지 않는다", () => {
    const audit = [
      makeRow({ system: "axis:E2", subAxis: "E2", verdict: "mismatch" }),
      makeRow({ system: "axis:E3", subAxis: "E3", verdict: "mismatch" }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual([]);
  });
});

describe("재물·사업 문장 출처의 항목", () => {
  it.each([
    [{ system: "axis", verdict: "B1_positive", slot: 0 }, "wealth"],
    [{ system: "domain", verdict: "D_nuance", slot: 0 }, "business"],
    [{ system: "axis", verdict: "B1_split", slot: 0 }, null],
    [{ system: "domain", verdict: "A_positive", slot: 0 }, null],
    [{ system: "axis_e2", verdict: "early", slot: 0 }, null],
  ] as const)("출처 %j 의 항목은 %s 이다", (source, expected) => {
    expect(fieldItemOf(source)).toBe(expected);
  });
});

describe("회귀 기준 픽스처가 읽는 문장 출처", () => {
  const personalityKeys = new Set(
    JUDGMENT_AUDIT.filter((row) => row.area === "personality").map((row) => row.system),
  );

  it.each(REGRESSION_LOCALES)(
    "%s 판 모든 픽스처의 성격 설명 특징 문장 출처는 대조표 성격 행에 있다",
    async (locale) => {
      const missing: string[] = [];
      for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
        const reading = await buildResultReading(input, locale, REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
        for (const sentence of [...reading.personality.features, ...reading.personality.others]) {
          const key = auditSystemOf(sentence.source);
          if (!personalityKeys.has(key)) missing.push(`${id}:${key}`);
        }
      }
      expect(missing).toEqual([]);
    },
  );

  it("재물·사업 구획의 문장은 wealth·business 이고 그 밖 구획과 성격 설명 문장은 null 이다", async () => {
    const [first] = REGRESSION_FIXTURE_INPUTS;
    const reading = await buildResultReading(first!.input, "ko", REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
    const itemsOf = (id: string) => {
      const section = reading.sections.find((s) => s.id === id);
      if (section === undefined || section.kind !== "sentences") return [];
      return section.sentences.map((s) => fieldItemOf(s.source));
    };
    const wealth = itemsOf("domain_b");
    const business = itemsOf("domain_d");
    expect(wealth.length).toBeGreaterThan(0);
    expect(business.length).toBeGreaterThan(0);
    expect(wealth.every((item) => item === "wealth")).toBe(true);
    expect(business.every((item) => item === "business")).toBe(true);
    const others = ["domain_c", "life_flow", "luck_flow", "domain_e", "cautions"].flatMap(itemsOf);
    const personality = [...reading.personality.features, ...reading.personality.others].map((s) =>
      fieldItemOf(s.source),
    );
    expect(others.length).toBeGreaterThan(0);
    expect([...others, ...personality].every((item) => item === null)).toBe(true);
  });
});

describe("회귀 기준 스냅숏", () => {
  let base: RegressionSnapshot;

  beforeAll(async () => {
    const [first] = REGRESSION_FIXTURE_INPUTS;
    base = await regressionSnapshot(first!.input, "ko", REGRESSION_REFERENCE_TIME);
  });

  it("같은 입력으로 두 번 뽑으면 같은 스냅숏이 나온다", async () => {
    const [first] = REGRESSION_FIXTURE_INPUTS;
    const again = await regressionSnapshot(first!.input, "ko", REGRESSION_REFERENCE_TIME);
    expect(again).toEqual(base);
  });

  it("소축 값은 열아홉 개이고 유형 키는 유형 목록에 든다", () => {
    expect(Object.keys(base.subAxes).sort()).toEqual([...SUB_AXIS_IDS].sort());
    expect(TYPE_KEYS).toContain(base.typeKey);
  });

  it("궁합 짝마다 여섯 축을 낸다", async () => {
    const byId = new Map(REGRESSION_FIXTURE_INPUTS.map(({ id, input }) => [id, input]));
    for (const pair of REGRESSION_PAIRS) {
      const snapshot = await compatSnapshot(
        byId.get(pair.a)!,
        byId.get(pair.b)!,
        "ko",
        REGRESSION_REFERENCE_TIME,
      );
      expect(snapshot.axes.map((axis) => axis.id)).toEqual(["M1", "M2", "M3", "M4", "M5", "M6"]);
    }
  });

  interface Draft {
    pillars: { year: string; month: string; day: string; hour: string | null };
    subAxes: Record<string, number>;
    typeName: string;
    yearFortune: string;
    sections: Record<string, RegressionSentence[]>;
  }

  /** 기준 스냅숏을 복사해 고친 사본을 낸다. */
  function changed(mutate: (draft: Draft) => void): RegressionSnapshot {
    const copy = JSON.parse(JSON.stringify(base)) as Draft;
    mutate(copy);
    return copy as unknown as RegressionSnapshot;
  }

  /** 성격 설명 특징 첫 문장의 대조표 열쇠. */
  function firstFeatureKey(): string {
    return auditSystemOf(base.sections.personality_features![0]!);
  }

  it("안 바꾼 사본과의 차이는 없다", () => {
    expect(diffOutsideFixed(base, changed(() => {}), [])).toEqual([]);
  });

  it("올해 운세 글만 바꾼 사본은 yearFortune 하나가 다르다", () => {
    const after = changed((draft) => {
      draft.yearFortune = `${draft.yearFortune} 바꿈`;
    });
    expect(diffOutsideFixed(base, after, [])).toEqual(["yearFortune"]);
  });

  it("기둥이 다르면 다른 칸이 달라도 pillars 하나로 끝낸다", () => {
    const after = changed((draft) => {
      draft.pillars.day = "바꿈";
      draft.yearFortune = "바꿈";
    });
    expect(diffOutsideFixed(base, after, [])).toEqual(["pillars"]);
  });

  it("제외한 열쇠의 문장만 바꾼 사본은 차이가 없다", () => {
    const after = changed((draft) => {
      draft.sections.personality_features![0]!.text = "바꿈";
    });
    expect(diffOutsideFixed(base, after, [firstFeatureKey()])).toEqual([]);
  });

  it("제외하지 않은 열쇠의 문장을 바꾸면 그 문장 경로가 나온다", () => {
    const after = changed((draft) => {
      draft.sections.personality_features![0]!.text = "바꿈";
    });
    expect(diffOutsideFixed(base, after, [])).toEqual(["sections.personality_features[0].text"]);
  });

  it("구획의 문장 수가 다르면 그 구획 길이 경로가 나온다", () => {
    const after = changed((draft) => {
      draft.sections.domain_b!.pop();
    });
    expect(diffOutsideFixed(base, after, [])).toEqual(["sections.domain_b.length"]);
  });

  it("제외한 열쇠가 있으면 유형 이름 차이를 보지 않는다", () => {
    const after = changed((draft) => {
      draft.typeName = "바꿈";
    });
    expect(diffOutsideFixed(base, after, [firstFeatureKey()])).toEqual([]);
  });

  it("걷어 낼 열쇠가 없으면 유형 이름 차이를 낸다(기둥 열쇠만 있어도 같다)", () => {
    const after = changed((draft) => {
      draft.typeName = "바꿈";
    });
    expect(diffOutsideFixed(base, after, ["pillars"])).toEqual(["typeName"]);
  });

  it("제외한 소축의 값은 보지 않고 제외하지 않은 소축의 값은 본다", () => {
    const after = changed((draft) => {
      draft.subAxes.A1 = 99;
      draft.subAxes.A2 = 99;
    });
    expect(diffOutsideFixed(base, after, ["axis:A1"])).toEqual(["subAxes.A2"]);
  });
});

describe("판정 골든 점검", () => {
  // 대조할 행(match·mismatch)은 B2 하나다. 점검 함수는 합성 표로도 고정한다.
  const comparedRows = (audit: readonly JudgmentAuditRow[]) =>
    audit.filter((row) => row.verdict === "match" || row.verdict === "mismatch");

  /** 대조할 행마다 값 케이스 하나 이상과 경계 앞뒤 케이스 하나씩이 있는지, 케이스 형식이 맞는지 본다. */
  function goldenShapeProblems(
    cases: readonly JudgmentGoldenCase[],
    audit: readonly JudgmentAuditRow[],
  ): string[] {
    const problems: string[] = [];
    for (const row of comparedRows(audit)) {
      const own = cases.filter((c) => c.system === row.system);
      for (const value of row.values) {
        if (!own.some((c) => c.expectedValue === value.value)) problems.push(`${row.system}/${value.value}: no case`);
      }
      for (const side of ["below", "above"] as const) {
        if (!own.some((c) => c.boundary === side)) problems.push(`${row.system}: no ${side} case`);
      }
    }
    for (const c of cases) {
      if (c.handComputation.trim() === "") problems.push(`${c.id}: empty handComputation`);
      if (!audit.some((row) => row.system === c.system)) problems.push(`${c.id}: unknown system ${c.system}`);
    }
    return problems;
  }

  /** 입력의 출생일이 12 절의 앞뒤 해 절입일에서 하루 안에 드는 케이스를 낸다. */
  function nearTermCases(cases: readonly JudgmentGoldenCase[]): string[] {
    return cases
      .filter((c) => {
        const [year = 0, month = 1, day = 1] = c.input.date.split("-").map(Number);
        const birth = julianDayNumber(year, month, day);
        return [year - 1, year, year + 1].some((y) =>
          Array.from({ length: 12 }, (_, index) => index).some((index) => Math.abs(birth - termJdn(y, index)) <= 1),
        );
      })
      .map((c) => c.id);
  }

  const fixedRow = (over: Partial<JudgmentAuditRow> = {}): JudgmentAuditRow =>
    makeRow({
      system: "axis:A1",
      subAxis: "A1",
      verdict: "mismatch",
      values: ["A1_positive", "A1_negative"].map((value) => ({ value, sourceMeaning: "", sentences: [] })),
      ...over,
    });

  const goldenCase = (over: Partial<JudgmentGoldenCase>): JudgmentGoldenCase => ({
    id: "g01",
    system: "axis:A1",
    input: { date: "1990-05-15" },
    expectedValue: "A1_positive",
    boundary: "none",
    handComputation: "손으로 센 과정",
    basis: "saju",
    ...over,
  });

  it("커밋한 판정 골든은 형식 문제가 없다", async () => {
    expect(goldenShapeProblems(await readJudgmentGolden(), JUDGMENT_AUDIT)).toEqual([]);
  });

  it("값 케이스와 경계 앞뒤 케이스가 빠지면 합성 표에서 문제로 잡는다", () => {
    const problems = goldenShapeProblems([goldenCase({})], [fixedRow()]);
    expect(problems.sort()).toEqual([
      "axis:A1/A1_negative: no case",
      "axis:A1: no above case",
      "axis:A1: no below case",
    ]);
  });

  it("커밋한 판정 골든 입력은 12 절 절입일 하루 안에 들지 않는다", async () => {
    expect(nearTermCases(await readJudgmentGolden())).toEqual([]);
  });

  it("출생일이 입춘 절입일이면 합성 케이스를 절입일 근처로 잡는다", () => {
    const onTerm = goldenCase({ id: "near", input: { date: "1990-02-04" } });
    const far = goldenCase({ id: "far" });
    expect(nearTermCases([onTerm, far])).toEqual(["near"]);
  });

  // 골든 기대값은 사주 판정 값이라(ADR-0063 2.5) 지금 판의 사주 판정 값과 견준다.
  it("고친 행마다 지금 판의 사주 판정 값이 기대 값과 다른 케이스가 하나 이상이다", async () => {
    const cases = await readJudgmentGolden();
    const missing: string[] = [];
    for (const row of comparedRows(JUDGMENT_AUDIT).filter((r) => r.verdict === "mismatch")) {
      const differing: string[] = [];
      for (const c of cases.filter((item) => item.system === row.system)) {
        if (sajuJudgmentValueOf(row.system, c.input) !== c.expectedValue) differing.push(c.id);
      }
      if (differing.length === 0) missing.push(row.system);
    }
    expect(missing).toEqual([]);
  });
});

describe("고친 소축과 궁합 6축 sources 의 겹침(ADR-0033 N절 상류 확인 요청 셋째)", () => {
  const matchSources = new Set<string>(MATCH_AXES.flatMap((def) => def.sources));

  function fixedSubAxesInMatch(audit: readonly JudgmentAuditRow[]): string[] {
    const fixed = new Set(fixedSystems(audit));
    return audit
      .filter((row) => row.subAxis !== null && fixed.has(row.system) && matchSources.has(row.subAxis))
      .map((row) => row.subAxis as string);
  }

  it("지금 대조표에서 고친 소축은 궁합 6축 sources 와 겹치지 않는다", () => {
    expect(
      fixedSubAxesInMatch(JUDGMENT_AUDIT),
      "고친 소축이 궁합 6축 sources 에 든다. ADR-0033 N절 상류 확인 요청 셋째(그 판정을 견주는 목록에서 뺄지)를 연다",
    ).toEqual([]);
  });

  it("합성 표에서 고친 소축 A1 은 궁합 6축 sources 와 겹친다고 잡는다", () => {
    const audit = [makeRow({ system: "axis:A1", subAxis: "A1", verdict: "mismatch" })];
    expect(fixedSubAxesInMatch(audit)).toEqual(["A1"]);
  });
});

describe("판정 값과 문장 데이터를 읽는 도움 함수", () => {
  const ratedRows = JUDGMENT_AUDIT.filter((row) => row.area !== "pillars");

  it("픽스처 입력의 판정 값은 null 이거나 그 행 값 목록의 positive·negative 중 하나다", async () => {
    const outside: string[] = [];
    let found = 0;
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      for (const row of ratedRows) {
        const value = await judgmentValueOf(row.system, input, "ko", REGRESSION_REFERENCE_TIME);
        if (value === null) continue;
        found += 1;
        if (!row.values.some((v) => v.value === value)) outside.push(`${id}:${row.system}:${value}`);
      }
    }
    expect(found).toBeGreaterThan(0);
    expect(outside).toEqual([]);
  });

  it("뜻이 반대가 아닌 대조표 문장의 after 는 문장 데이터가 그 값에 매긴 글과 같다", () => {
    const differing: string[] = [];
    for (const row of ratedRows) {
      for (const value of row.values) {
        for (const locale of ["ko", "en"] as const) {
          const data = sentencesForValue(row.system, value.value, locale);
          for (const s of value.sentences.filter((item) => item.locale === locale && !item.opposite)) {
            if (data[s.slot] !== s.after) differing.push(`${row.system}/${value.value}/${locale}#${s.slot}`);
          }
        }
      }
    }
    expect(differing).toEqual([]);
  });
});

describe("회귀 기준 파일(바꾸기 전 판)", () => {
  interface BaseFile {
    baseCommit: string;
    referenceTime: string;
    snapshots: Record<string, Record<string, RegressionSnapshot>>;
    compat: Record<string, Record<string, { axes: unknown[] }>>;
  }

  const base = JSON.parse(readFileSync(resolve(REPO_ROOT, REGRESSION_BASE_PATH), "utf8")) as BaseFile;
  const inputById = new Map(REGRESSION_FIXTURE_INPUTS.map(({ id, input }) => [id, input]));

  it("기준 파일에 뽑은 커밋과 기준 시각이 적혀 있다", () => {
    expect(base.baseCommit).toBe(JUDGMENT_BASE_COMMIT);
    expect(new Date(base.referenceTime).toISOString()).toBe(REGRESSION_REFERENCE_TIME.toISOString());
  });

  it("픽스처는 성별과 출생 시각의 있음·없음 네 조합을 모두 담는다", () => {
    const combos = new Set(
      REGRESSION_FIXTURE_INPUTS.map(({ input }) => `${input.gender === undefined ? "성별 없음" : "성별 있음"}/${input.time === undefined ? "시각 없음" : "시각 있음"}`),
    );
    expect([...combos].sort()).toEqual(["성별 없음/시각 없음", "성별 없음/시각 있음", "성별 있음/시각 없음", "성별 있음/시각 있음"]);
  });

  it("판정 골든의 입력은 모두 픽스처에 들어 있다", async () => {
    const goldenInputs = (await readJudgmentGolden()).map((c) => JSON.stringify(c.input));
    const fixtureInputs = new Set(REGRESSION_FIXTURE_INPUTS.map(({ input }) => JSON.stringify(input)));
    expect(goldenInputs.filter((input) => !fixtureInputs.has(input))).toEqual([]);
  });

  it("궁합 짝은 셋 이상이고 두 사람이 모두 픽스처에 있다", () => {
    expect(REGRESSION_PAIRS.length).toBeGreaterThanOrEqual(3);
    expect(REGRESSION_PAIRS.filter((pair) => !inputById.has(pair.a) || !inputById.has(pair.b))).toEqual([]);
  });

  it("기준 파일은 픽스처와 궁합 짝마다 두 로캘의 스냅숏을 담는다", () => {
    const missing: string[] = [];
    for (const { id } of REGRESSION_FIXTURE_INPUTS) {
      for (const locale of REGRESSION_LOCALES) {
        if (Object.keys(base.snapshots[id]?.[locale]?.subAxes ?? {}).length !== SUB_AXIS_IDS.length) missing.push(`${id}/${locale}`);
      }
    }
    for (const { id } of REGRESSION_PAIRS) {
      for (const locale of REGRESSION_LOCALES) {
        if (base.compat[id]?.[locale]?.axes.length !== 6) missing.push(`${id}/${locale}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("지금 판의 스냅숏은 기둥이 같은 픽스처에서 기준 파일과 차이가 없다", async () => {
    const differing: string[] = [];
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      for (const locale of REGRESSION_LOCALES) {
        const now = await regressionSnapshot(input, locale, REGRESSION_REFERENCE_TIME);
        const paths = diffOutsideFixed(base.snapshots[id]![locale]!, now, [...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS]);
        // 기둥이 달라진 픽스처는 이 비교에서 뺀다(기둥을 고치는 증분이 따로 본다).
        if (paths.length > 0 && paths[0] !== "pillars") differing.push(`${id}/${locale}: ${paths.join(", ")}`);
      }
    }
    expect(differing).toEqual([]);
  });

  it("판정을 대조하지 못한 행은 지금 판정 값이 기준 파일의 바꾸기 전 값과 같다", async () => {
    const unverifiable = JUDGMENT_AUDIT.filter((row) => row.verdict === "unverifiable" && row.area !== "pillars");
    const differing: string[] = [];
    let compared = 0;
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      for (const row of unverifiable) {
        const before = await unverifiableBaseline(row.system, input);
        const now = await judgmentValueOf(row.system, input, "ko", REGRESSION_REFERENCE_TIME);
        if (before !== null) compared += 1;
        if (before !== now) differing.push(`${id}:${row.system}`);
      }
    }
    expect(compared).toBeGreaterThan(0);
    expect(differing).toEqual([]);
  });

  it("기준 파일에 없는 입력의 바꾸기 전 값은 null 이다", async () => {
    expect(await unverifiableBaseline("domain:A", { date: "1955-01-01" })).toBeNull();
  });
});

describe("뜻이 반대인 문장의 옛 글 찾기", () => {
  const root = mkdtempSync(join(tmpdir(), "opposite-scan-"));
  const flipped = makeRow({
    system: "axis:A1",
    subAxis: "A1",
    values: [
      {
        value: "A1_positive",
        sourceMeaning: "",
        sentences: [{ locale: "ko", slot: 0, before: "반대 글 하나", opposite: true, after: "고친 글 하나" }],
      },
    ],
  });

  function put(relativePath: string, text: string): void {
    const file = join(root, relativePath);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }

  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it("문구 파일에 남은 옛 글은 파일과 줄을 내고 시험·대조표·시험 자료 안은 건너뛴다", async () => {
    put("packages/narrate/src/locales/ko/x.json", '{\n  "a": "반대 글 하나",\n  "b": "다른 글"\n}\n');
    put("apps/web/components/Y.tsx", 'export const t = "반대 글 하나";\n');
    put("packages/narrate/src/__tests__/z.test.ts", 'const t = "반대 글 하나";\n');
    put("packages/narrate/src/audit/rows.ts", 'const t = "반대 글 하나";\n');
    put("apps/web/test-support/q.ts", 'const t = "반대 글 하나";\n');

    const hits = await findOppositeSentences(root, [flipped]);

    expect(hits.map((hit) => `${hit.file}:${hit.line}`).sort()).toEqual([
      "apps/web/components/Y.tsx:1",
      "packages/narrate/src/locales/ko/x.json:2",
    ]);
    expect(hits[0]).toMatchObject({ system: "axis:A1", value: "A1_positive", locale: "ko", text: "반대 글 하나" });
  });
});
