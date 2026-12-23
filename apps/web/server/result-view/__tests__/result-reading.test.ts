// @vitest-environment node
import { TYPE_KEYS, computeAxes, judgeE2, computeTimingIndicators, subtypeOf } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";
import { ITEM_KEY_PATTERN } from "../reaction-items";
import { buildReadingBundle, buildResultReading, distributePersonality } from "../result-reading";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { SUBTYPE_SYSTEM, subtypeCodeOf, typeCodeOf } from "../subtypes";
import { isTimingSource } from "../timing-item";
import { REGRESSION_REFERENCE_TIME } from "@/test-support/judgment-regression";
import { subtypeFixtureInputs } from "@/test-support/subtype-sample";
import { REFERENCE_TIME_2026_09_06, syntheticSample604 } from "@/test-support/timing-sample";

// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다. 바꾸지 않은 표는 `subtypes.test.ts` 가 읽는다.
vi.mock("../../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../../../test-support/undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../../packages/axes/src/subtypes.generated")>());
});

// 합성 표본 604명을 한 번씩 읽는 시험이 병렬 부하에서 기본 5초를 넘길 수 있다.
vi.setConfig({ testTimeout: 60_000 });

const REFERENCE = REFERENCE_TIME_2026_09_06;
const WITH_GENDER = { date: "1990-05-15", time: "14:30", gender: "male" as const };
const WITHOUT_GENDER = { date: "1985-11-02", time: "07:10" };

function allSentences(reading: ResultReading): ReadingSentence[] {
  return [
    ...reading.yearFortune,
    ...reading.personality.features,
    ...reading.personality.others,
    ...reading.sections.flatMap((s) => (s.kind === "sentences" ? s.sentences : [])),
  ];
}

describe("결과 읽기 어댑터", () => {
  it("한국어와 영어 모두 모든 문장의 출처가 항목 키 꼴을 지킨다", async () => {
    for (const input of [WITH_GENDER, WITHOUT_GENDER]) {
      for (const locale of ["ko", "en"] as const) {
        const reading = await buildResultReading(input, locale, REFERENCE);
        for (const { source } of allSentences(reading)) {
          const key = `${source.system}:${source.verdict}:${source.slot}`;
          expect(key).toMatch(ITEM_KEY_PATTERN);
          expect(key.length).toBeLessThanOrEqual(128);
        }
      }
    }
  });

  it("성격 특징 문장은 5개이고 소축 문장은 앞 두 칸 안, 영역 문장은 2번 칸부터 온다", async () => {
    const reading = await buildResultReading(WITH_GENDER, "ko", REFERENCE);
    const { features } = reading.personality;
    expect(features).toHaveLength(5);
    for (const { source } of features) {
      if (source.system === "axis") expect(source.slot).toBeLessThan(2);
      else {
        expect(["domain", SUBTYPE_SYSTEM]).toContain(source.system);
        expect(source.slot).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("올해 문장은 하나이고 결과 읽기에 이달 운세 칸이 없다", async () => {
    const reading = await buildResultReading(WITH_GENDER, "ko", REFERENCE);
    expect(reading.yearFortune).toHaveLength(1);
    // 시기 문장(timing)과 유형 키(typeKey)와 세부형(subtype)은 따로 시험하므로 기존 칸만 견준다.
    expect(
      Object.keys(reading)
        .filter((key) => key !== "timing" && key !== "typeKey" && key !== "subtype")
        .sort(),
    ).toEqual([
      "birthTimeKnown",
      "locale",
      "personality",
      "resultId",
      "sections",
      "typeBlock",
      "yearFortune",
    ]);
  });

  it("출생 시각을 넣으면 birthTimeKnown 이 참이고 자정 00:00 도 참이다", async () => {
    for (const time of ["14:30", "00:00"]) {
      const reading = await buildResultReading({ ...WITH_GENDER, time }, "ko", REFERENCE);
      expect(reading.birthTimeKnown).toBe(true);
    }
  });

  it("출생 시각이 없거나 빈 문자열이면 birthTimeKnown 이 거짓이다", async () => {
    const noTime = await buildResultReading({ date: "1990-05-15" }, "ko", REFERENCE);
    const emptyTime = await buildResultReading({ date: "1990-05-15", time: "" }, "ko", REFERENCE);
    expect(noTime.birthTimeKnown).toBe(false);
    expect(emptyTime.birthTimeKnown).toBe(false);
  });

  it("성별을 넣지 않으면 10년 흐름 문장이 비고 넣으면 채워진다", async () => {
    const find = (r: ResultReading) => r.sections.find((s) => s.id === "luck_flow");
    const without = find(await buildResultReading(WITHOUT_GENDER, "ko", REFERENCE));
    const withGender = find(await buildResultReading(WITH_GENDER, "ko", REFERENCE));
    expect(without?.kind === "sentences" && without.sentences).toEqual([]);
    expect(withGender?.kind === "sentences" && withGender.sentences.length).toBeGreaterThan(0);
  });

  it("유형 코드는 다섯 방향을 영문으로 이은 꼴이다", () => {
    const { type32 } = buildReadingBundle(WITH_GENDER, "ko", REFERENCE);
    expect(type32).toMatch(/^(out|acc)-(cir|acc)-(fast|slow)-(exp|dep)-(late|early)$/);
  });

  it("같은 입력을 두 번 읽으면 결과가 글자까지 같다", async () => {
    const first = await buildResultReading(WITH_GENDER, "en", REFERENCE);
    const second = await buildResultReading(WITH_GENDER, "en", REFERENCE);
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });
});

describe("결과 읽기의 시기 칸과 유형 키", () => {
  it("성별이 있든 없든 시기 칸은 E2 판정 구간과 그 구간을 가리키는 출처를 담는다", async () => {
    for (const input of [WITH_GENDER, WITHOUT_GENDER]) {
      const { band } = judgeE2(computeTimingIndicators(input));

      const reading = await buildResultReading(input, "ko", REFERENCE);

      expect(reading.timing.band).toBe(band);
      expect(reading.timing.source).toEqual({ system: "axis_e2", verdict: band, slot: 0 });
      expect(reading.timing.text).not.toBe("");
    }
  });

  it("합성 표본 604명을 읽으면 유형 키가 서른두 개 안에 있고 성격 특징이 3개 이상이며 시기 출처 문장이 없다", async () => {
    const featureCounts: number[] = [];
    for (const { id, input } of syntheticSample604()) {
      const reading = await buildResultReading(input, "ko", REFERENCE);
      expect(TYPE_KEYS, id).toContain(reading.typeKey);
      expect(reading.personality.features.filter((f) => isTimingSource(f.source)), id).toEqual([]);
      featureCounts.push(reading.personality.features.length);
    }
    // 반응 항목을 고르려면 특징이 3개는 있어야 한다(REACTION_ITEMS_MIN).
    expect(Math.min(...featureCounts)).toBeGreaterThanOrEqual(3);
  });
});

describe("결과 읽기의 세부형 칸", () => {
  it("세부형 픽스처를 읽으면 세부형 코드가 유형 키·번호로 만든 코드이고 유형 키·번호·가르는 소축은 출생 입력의 세부형과 같다", async () => {
    const fixtures = subtypeFixtureInputs();
    for (const { id, input } of fixtures) {
      const { subtype } = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME);
      const expected = subtypeOf(computeAxes(input));
      expect(subtype.code, id).toBe(subtypeCodeOf(expected));
      expect({ typeKey: subtype.typeKey, n: subtype.n, axis: subtype.axis }, id).toEqual(expected);
    }
    // 픽스처에 세부형 2 와 나눌 수 없는 대유형이 함께 있어야 번호와 빈 소축을 모두 본다.
    const subtypes = fixtures.map(({ input }) => subtypeOf(computeAxes(input)));
    expect(subtypes.some((subtype) => subtype.n === 2)).toBe(true);
    expect(subtypes.some((subtype) => subtype.axis === null)).toBe(true);
  });

  it("세부형 문장으로 바꾸지 않는 읽기도 세부형 코드가 세부형 문장으로 바꾼 읽기와 같다", async () => {
    for (const { id, input } of subtypeFixtureInputs()) {
      const plain = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
      const full = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME);
      expect(plain.subtype.code, id).toBe(full.subtype.code);
      expect(plain.subtype.code, id).not.toBe("");
    }
  });

  it("나눌 수 없는 대유형을 읽으면 세부형 코드는 유형 코드에 번호 1 을 붙인 값이다", async () => {
    const undivided = subtypeFixtureInputs().find(({ input }) => subtypeOf(computeAxes(input)).axis === null);
    expect(undivided).toBeDefined();
    const { subtype } = await buildResultReading(undivided!.input, "ko", REGRESSION_REFERENCE_TIME);
    expect(subtype.code).toBe(`${typeCodeOf(subtype.typeKey)}-1`);
  });

  it("넷째 인자로 해를 숫자로 주든 summaryYear 칸으로 주든 올해 운세 문장이 같고 해를 주지 않은 읽기와는 다르다", async () => {
    const byNumber = await buildResultReading(WITH_GENDER, "ko", REFERENCE, 2030);
    const byOptions = await buildResultReading(WITH_GENDER, "ko", REFERENCE, { summaryYear: 2030 });
    const withoutYear = await buildResultReading(WITH_GENDER, "ko", REFERENCE);

    expect(byOptions.yearFortune).toEqual(byNumber.yearFortune);
    expect(byNumber.yearFortune).not.toEqual(withoutYear.yearFortune);
  });
});

describe("성격 문장 나누기", () => {
  const at = (system: string, verdict: string, slot: number): ReadingSentence => ({
    text: `${verdict}:${slot}`,
    source: { system, verdict, slot },
  });
  const a1 = at("axis", "A1_positive", 0);
  const e2 = at("axis", "E2_positive", 0);
  const e3 = at("axis", "E3_negative", 1);
  const domain = at("domain", "A_positive", 2);

  it("특징에서는 E2·E3 문장을 빼고 나머지에서는 E2 문장만 뺀다", () => {
    const { features, others } = distributePersonality([a1, e2, e3], [a1, e2, e3, domain]);

    expect(features).toEqual([a1]);
    expect(others).toEqual([e3, domain]);
  });

  it("특징에 E2·E3 문장이 없으면 특징은 그대로이고 특징에 든 문장은 나머지에 다시 끼지 않는다", () => {
    const { features, others } = distributePersonality([a1], [a1, domain]);

    expect(features).toEqual([a1]);
    expect(others).toEqual([domain]);
  });
});
