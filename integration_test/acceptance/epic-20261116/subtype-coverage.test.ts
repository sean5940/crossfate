// @vitest-environment node
/**
 * TC-epic-20261116-001(integration): 604명 표본의 결과마다 세부형 코드가 하나이고 나눌 수 있는 대유형은 2~4개,
 * 나눌 수 없는 대유형은 1개이며 세부형마다 한 명 이상이다.
 *
 * 픽스처 F·기준 파일·옛 결과 덤프는 읽지 않는다. 604명 표본을 결과 읽기로 한 번 돌려 오래 걸리므로 시간 제한은 이 파일 안에서만 올린다.
 */

import { describe, expect, it, vi } from "vitest";

import { R0, loadAxes, sampleTypeCounts } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

describe("세부형 표본 범위", () => {
  it("TC-epic-20261116-001 604명 표본의 결과마다 세부형 코드가 정확히 하나이고 나눌 수 있는 대유형마다 2~4 개, 나눌 수 없는 대유형마다 1개이며 세부형마다 한 명 이상이다", async () => {
    const { syntheticSample604 } = await import("@/test-support/timing-sample");
    const { subtypeCoverage } = await import("@/test-support/subtype-sample");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { SUBTYPE_CODES, typeCodeOf } = await import("@/server/result-view/subtypes");
    const { TYPE_KEYS, SUBTYPES_PER_TYPE, computeAxes, isDividedType, subtypeCountOf } = await loadAxes();

    // 머리 단언
    const sample = syntheticSample604();
    expect(sample, "머리: 표본 길이").toHaveLength(604);
    expect(new Set(sample.map((person) => person.id)).size, "머리: 표본 id 가 서로 다르다").toBe(604);
    const { count, divided, undivided } = await sampleTypeCounts(sample);
    expect(
      TYPE_KEYS.filter((typeKey) => (count[typeKey] ?? 0) < 1),
      "머리: 표본에 한 명도 없는 유형 키",
    ).toEqual([]);
    expect(SUBTYPES_PER_TYPE, "머리: SUBTYPES_PER_TYPE 는 2 이상 4 이하").toBeGreaterThanOrEqual(2);
    expect(SUBTYPES_PER_TYPE, "머리: SUBTYPES_PER_TYPE 는 2 이상 4 이하").toBeLessThanOrEqual(4);
    expect(new Set(TYPE_KEYS.map((typeKey) => typeCodeOf(typeKey))).size, "머리: typeCodeOf 가 유형마다 서로 다른 값을 낸다").toBe(TYPE_KEYS.length);

    // 동작
    const received = new Map<string, Map<string, number>>(); // 유형 키 -> 세부형 코드 -> 인원
    const wrongReadings: string[] = [];
    for (const { id, input } of sample) {
      const reading = await buildResultReading(input, "ko", R0());
      const typeKey = computeAxes(input).typeKey;
      const subtype = reading.subtype;
      const expectedCode = (n: number) => `${typeCodeOf(typeKey)}-${n}`;
      const codeOk =
        subtype !== undefined &&
        typeof subtype.code === "string" &&
        subtype.code === expectedCode(subtype.n) &&
        subtype.n >= 1 &&
        subtype.n <= subtypeCountOf(typeKey) &&
        subtype.typeKey === typeKey &&
        SUBTYPE_CODES.includes(subtype.code);
      if (!codeOk) {
        wrongReadings.push(`${id}(유형 ${typeKey}, code ${JSON.stringify(subtype?.code)}, n ${subtype?.n})`);
        continue;
      }
      const byCode = received.get(typeKey) ?? new Map<string, number>();
      byCode.set(subtype.code, (byCode.get(subtype.code) ?? 0) + 1);
      received.set(typeKey, byCode);
    }
    const coverage = subtypeCoverage(sample);

    // 관측 결과
    expect(
      wrongReadings,
      `결과 읽기의 subtype.code 가 typeCodeOf(t)-n 꼴이 아닌 표본 ${wrongReadings.length}명. 앞 다섯: ${wrongReadings.slice(0, 5).join(", ")}`,
    ).toEqual([]);

    for (const typeKey of divided) {
      expect(isDividedType(typeKey), `표본 셈은 나눌 수 있는 대유형인데 isDividedType 이 거짓인 유형 키: ${typeKey}(인원 ${count[typeKey]})`).toBe(true);
      const codes = received.get(typeKey)?.size ?? 0;
      expect(codes, `${typeKey}(인원 ${count[typeKey]}) 의 서로 다른 세부형 코드 수는 2 이상 4 이하`).toBeGreaterThanOrEqual(2);
      expect(codes, `${typeKey}(인원 ${count[typeKey]}) 의 서로 다른 세부형 코드 수는 2 이상 4 이하`).toBeLessThanOrEqual(4);
    }
    for (const typeKey of undivided) {
      expect(isDividedType(typeKey), `표본 셈은 나눌 수 없는 대유형인데 isDividedType 이 참인 유형 키: ${typeKey}`).toBe(false);
      expect([...(received.get(typeKey)?.keys() ?? [])], `${typeKey}(인원 1) 가 받은 세부형 코드`).toEqual([`${typeCodeOf(typeKey)}-1`]);
    }

    const observedCodes = new Set([...received.values()].flatMap((byCode) => [...byCode.keys()]));
    expect(new Set(SUBTYPE_CODES).size, "SUBTYPE_CODES 에 중복이 없다").toBe(SUBTYPE_CODES.length);
    expect(new Set(SUBTYPE_CODES), "SUBTYPE_CODES 가 표본에서 나온 코드 집합과 같다").toEqual(observedCodes);
    expect(coverage.missing, "표본에서 한 명도 받지 않은 세부형 코드").toEqual([]);
    expect(new Set(coverage.singletonTypes), "singletonTypes 가 표본 인원 1명인 유형 집합과 같다").toEqual(new Set(undivided));
    for (const typeKey of TYPE_KEYS) {
      expect(coverage.byType[typeKey], `byType 의 ${typeKey} 코드별 인원이 위에서 센 값과 같다`).toEqual(Object.fromEntries(received.get(typeKey) ?? []));
    }
  });
});
