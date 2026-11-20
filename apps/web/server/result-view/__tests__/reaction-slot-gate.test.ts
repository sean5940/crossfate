// @vitest-environment node
/**
 * ADR-0045 6절 필수 게이트 시험이다(CIC-0001). 합성 604명 표본으로 반응 항목 마지막 자리 규칙을 전수로 본다.
 */
import { computeAxes } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { sanitizeEventParams } from "@/lib/analytics/events";
import { REGRESSION_REFERENCE_TIME } from "@/test-support/judgment-regression";
import { syntheticSample604 } from "@/test-support/timing-sample";
import { isDividedType } from "../../../../../packages/axes/src/subtypes";

import { selectReactionItems, selectReactionItemsFor } from "../reaction-items";
import { buildResultReading } from "../result-reading";
import type { ResultReading } from "../result-reading-source";
import { SUBTYPE_CODES, SUBTYPE_SENTENCE_CODES, SUBTYPE_SYSTEM, typeCodeOf, variantOfSource } from "../subtypes";
import { traitAxisOfSource } from "../timing-item";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const sample = syntheticSample604();
const readings = new Map<string, Promise<ResultReading>>();

function readingOf(input: BirthInput, locale: "ko" | "en"): Promise<ResultReading> {
  const key = `${locale}:${JSON.stringify(input)}`;
  let reading = readings.get(key);
  if (reading === undefined) {
    reading = buildResultReading(input, locale, REGRESSION_REFERENCE_TIME);
    readings.set(key, reading);
  }
  return reading;
}

describe("반응 항목 마지막 자리(ADR-0045 2.1)", () => {
  it("reaction candidate for every divided result", async () => {
    const withoutCandidate: string[] = [];
    let divided = 0;
    for (const { id, input } of sample) {
      if (!isDividedType(computeAxes(input).typeKey)) continue;
      divided += 1;
      for (const locale of ["ko", "en"] as const) {
        const reading = await readingOf(input, locale);
        const items = selectReactionItemsFor(reading.personality);
        if (!items.some((item) => item.source.system === SUBTYPE_SYSTEM)) withoutCandidate.push(`${id}:${locale}`);
      }
    }
    expect(divided, "나눌 수 있는 대유형 결과가 표본에 있다").toBeGreaterThan(0);
    expect(withoutCandidate, "세부형 문장 항목이 없는 나눌 수 있는 대유형 결과").toEqual([]);
  });

  // `reaction keys match selected items`(ko·en)는 `reaction-keys.test.ts` 에 있다.

  it("마지막 자리만 바뀌고 앞 항목과 항목 수는 지금 규칙 그대로다", async () => {
    let changed = 0;
    let axisOnly = 0;
    for (const { input } of sample) {
      const { personality } = await readingOf(input, "ko");
      const before = selectReactionItems(personality.features);
      const after = selectReactionItemsFor(personality);
      expect(after.length).toBe(before.length);
      expect(after.slice(0, -1)).toEqual(before.slice(0, -1));
      if (after.at(-1)?.itemKey !== before.at(-1)?.itemKey) changed += 1;
      // 특징 문장이 모두 소축 문장인(axis-only) 결과만 마지막 자리가 바뀐다.
      const hasSubtypeFeature = personality.features.some((f) => f.source.system === SUBTYPE_SYSTEM);
      if (before.length > 0 && !hasSubtypeFeature && personality.others.some((o) => o.source.system === SUBTYPE_SYSTEM)) {
        axisOnly += 1;
      }
    }
    expect(axisOnly, "axis-only 결과가 있다").toBeGreaterThan(0);
    expect(changed, "마지막 자리가 바뀐 결과 수는 axis-only 결과 수와 같다").toBe(axisOnly);
  });
});

describe("반응 이벤트 매개변수(ADR-0045 2.2)", () => {
  it("reaction_view params are subtype codes", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const variant of SUBTYPE_CODES) {
      expect(sanitizeEventParams("reaction_view", { variant })).toEqual({ variant });
    }
    expect(sanitizeEventParams("reaction_view", { variant: "t99-9" })).toBeNull();
    expect(sanitizeEventParams("reaction_view", { variant: "" })).toBeNull();
    expect(sanitizeEventParams("reaction_view", {} as { variant: string })).toBeNull();
    warn.mockRestore();
  });

  it("reaction_view 의 매개변수는 variant 하나뿐이고 다른 칸은 버린다", () => {
    const params = sanitizeEventParams("reaction_view", { variant: SUBTYPE_CODES[0]!, resultId: "x" } as { variant: string });
    expect(Object.keys(params ?? {})).toEqual(["variant"]);
  });

  it("trait_feedback variant is subtype sentence code", async () => {
    let checked = 0;
    for (const { input } of sample) {
      const typeKey = computeAxes(input).typeKey;
      const reading = await readingOf(input, "ko");
      for (const item of selectReactionItemsFor(reading.personality)) {
        const variant = variantOfSource(item.source);
        if (variant === undefined) continue;
        checked += 1;
        expect((SUBTYPE_SENTENCE_CODES as readonly string[]).includes(variant), `${item.itemKey}`).toBe(true);
        expect(variant, `${item.itemKey} 는 그 결과의 세부형 코드`).toBe(reading.subtype.code);
        expect(variant.startsWith(`${typeCodeOf(typeKey)}-`)).toBe(true);
        expect(
          sanitizeEventParams("trait_feedback", { axis: traitAxisOfSource(item.source), value: "yes", variant }),
        ).toEqual({ axis: "type", value: "yes", variant });
      }
    }
    expect(checked, "세부형 문장 항목을 확인했다").toBeGreaterThan(0);
  });
});
