// @vitest-environment node
import { describe, expect, it } from "vitest";
import { ITEM_KEY_PATTERN } from "../reaction-items";
import { buildReadingBundle, buildResultReading } from "../result-reading";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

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
        expect(source.system).toBe("domain");
        expect(source.slot).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("올해 문장은 하나이고 결과 읽기에 이달 운세 칸이 없다", async () => {
    const reading = await buildResultReading(WITH_GENDER, "ko", REFERENCE);
    expect(reading.yearFortune).toHaveLength(1);
    expect(Object.keys(reading).sort()).toEqual([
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
