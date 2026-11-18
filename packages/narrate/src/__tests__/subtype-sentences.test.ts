import { TYPE_KEYS } from "@crossfate/axes";
import { afterEach, describe, expect, it, vi } from "vitest";

import { domainCopy } from "../domainCopy";
import {
  normalizeSentenceForOverlap,
  sharedTypeSentences,
  subtypeSentenceOverlaps,
  subtypeSentences,
} from "../subtypes/subtype-sentences";

const LOCALES = ["ko", "en"] as const;

describe("대유형 공용 문장 목록", () => {
  it("유형 32개의 성격·재물 공용 문장은 ko·en 모두 일곱 개다", () => {
    expect(TYPE_KEYS).toHaveLength(32);
    for (const typeKey of TYPE_KEYS) {
      for (const locale of LOCALES) {
        expect(sharedTypeSentences(typeKey, "personality", locale)).toHaveLength(7);
        expect(sharedTypeSentences(typeKey, "wealth", locale)).toHaveLength(7);
      }
    }
  });

  it.each([
    ["발산-순환-속전-확장-만기", 1, 1],
    ["발산-축적-속전-확장-만기", 1, -1],
    ["축적-순환-속전-확장-만기", -1, 1],
    ["축적-축적-속전-확장-만기", -1, -1],
  ])(
    "유형 키 %s 의 성격은 영역 A 의 %i 쪽, 재물은 영역 B 의 %i 쪽 문장이고 제목줄·설명이 앞 두 칸이다",
    (typeKey, aSide, bSide) => {
      for (const locale of LOCALES) {
        const a = domainCopy("A", aSide, locale);
        const b = domainCopy("B", bSide, locale);
        expect(sharedTypeSentences(typeKey, "personality", locale)).toEqual([a.headline, a.copy, ...a.points]);
        expect(sharedTypeSentences(typeKey, "wealth", locale)).toEqual([b.headline, b.copy, ...b.points]);

        // 반대쪽 문장과 같으면 쪽을 잘못 골라도 통과하므로 두 쪽이 다른 글인지도 함께 본다.
        const aOpposite = domainCopy("A", -aSide, locale);
        const bOpposite = domainCopy("B", -bSide, locale);
        expect(a.headline).not.toBe(aOpposite.headline);
        expect(b.headline).not.toBe(bOpposite.headline);
      }
    },
  );
});

describe("겹침 비교용 문장 정규화", () => {
  it("한국어 문장의 공백·구두점·기호를 지우고 한글과 대소문자는 그대로 둔다", () => {
    expect(normalizeSentenceForOverlap("  오늘은, 천천히 가요! ★ A+b  ", "ko")).toBe("오늘은천천히가요Ab");
  });

  it("영어 문장의 공백·구두점·기호를 지우고 소문자로 바꾼다", () => {
    expect(normalizeSentenceForOverlap("  Take it SLOW, please! ($)  ", "en")).toBe("takeitslowplease");
  });
});

describe("세부형 문장 자료가 비어 있을 때", () => {
  it("문장 자료를 아직 채우지 않아 모든 유형·세부형·절에서 빈 목록이 나온다", () => {
    for (const typeKey of TYPE_KEYS) {
      for (const locale of LOCALES) {
        expect(subtypeSentences(typeKey, 1, "personality", locale)).toEqual([]);
        expect(subtypeSentences(typeKey, 2, "wealth", locale)).toEqual([]);
      }
    }
  });

  it("자료가 비어 있으면 겹치는 문장 쌍이 하나도 나오지 않는다", () => {
    expect(subtypeSentenceOverlaps()).toEqual([]);
  });
});

describe("세부형 문장 자료가 있을 때", () => {
  const typeA = TYPE_KEYS[0]!;
  const typeB = TYPE_KEYS[16]!;

  async function loadWithData() {
    vi.resetModules();
    vi.doMock("../subtypes/data/types-01-16", () => ({
      SUBTYPE_SENTENCES_01_16: {
        ko: {
          [typeA]: [
            { personality: ["천천히 가요."], wealth: ["천천히 가요."] },
            { personality: ["빠르게 가요."], wealth: ["돈을 모아요."] },
          ],
        },
        en: {
          [typeA]: [
            { personality: ["Go on."], wealth: ["Save now."] },
            { personality: ["Go fast."], wealth: ["Save Early."] },
          ],
        },
      },
    }));
    vi.doMock("../subtypes/data/types-17-32", () => ({
      SUBTYPE_SENTENCES_17_32: {
        ko: {
          [typeB]: [
            { personality: ["천천히, 가요!"], wealth: ["다르게 써요."] },
            { personality: ["멀리 가요."], wealth: ["나눠 써요."] },
          ],
        },
        en: {
          [typeB]: [
            { personality: ["Stay put."], wealth: ["Spend now."] },
            { personality: ["Stay here."], wealth: ["save early"] },
          ],
        },
      },
    }));
    return import("../subtypes/subtype-sentences");
  }

  afterEach(() => {
    vi.doUnmock("../subtypes/data/types-01-16");
    vi.doUnmock("../subtypes/data/types-17-32");
    vi.resetModules();
  });

  it("세부형 번호 1 은 첫째 묶음, 2 는 둘째 묶음의 문장을 낸다", async () => {
    const mod = await loadWithData();
    expect(mod.subtypeSentences(typeA, 1, "personality", "ko")).toEqual(["천천히 가요."]);
    expect(mod.subtypeSentences(typeA, 2, "personality", "ko")).toEqual(["빠르게 가요."]);
    expect(mod.subtypeSentences(typeB, 2, "wealth", "en")).toEqual(["save early"]);
  });

  it("다른 유형의 같은 절에서 정규화 뒤 같은 문장만 로캘마다 겹침으로 낸다", async () => {
    const mod = await loadWithData();
    // 한국어 성격: A-1 의 "천천히 가요." 와 B-1 의 "천천히, 가요!" 가 겹친다.
    // 한국어 재물: A-1 의 "천천히 가요." 는 같은 세부형 성격 문장과 같아도 B 의 재물 문장과는 다르다.
    // 영어 재물: A-2 의 "Save Early." 와 B-2 의 "save early" 가 대소문자만 달라 겹친다.
    expect(mod.subtypeSentenceOverlaps()).toEqual([
      {
        locale: "ko",
        section: "personality",
        a: { typeKey: typeA, n: 1 },
        b: { typeKey: typeB, n: 1 },
        text: "천천히 가요.",
      },
      {
        locale: "en",
        section: "wealth",
        a: { typeKey: typeA, n: 2 },
        b: { typeKey: typeB, n: 2 },
        text: "Save Early.",
      },
    ]);
  });
});
