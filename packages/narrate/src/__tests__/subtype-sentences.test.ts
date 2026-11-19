import { TYPE_KEYS } from "@crossfate/axes";
import { afterEach, describe, expect, it, vi } from "vitest";

import { domainCopy } from "../domainCopy";
import {
  normalizeSentenceForOverlap,
  sharedTypeSentences,
  subtypeSentenceOverlaps,
  type SubtypeOverlapData,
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
  // 실제 자료 파일은 문장 task 가 채웠으므로 두 자료 파일을 빈 자료로 바꿔 다시 불러온다.
  async function loadEmpty() {
    vi.resetModules();
    vi.doMock("../subtypes/data/types-01-16", () => ({ SUBTYPE_SENTENCES_01_16: { ko: {}, en: {} } }));
    vi.doMock("../subtypes/data/types-17-32", () => ({ SUBTYPE_SENTENCES_17_32: { ko: {}, en: {} } }));
    return import("../subtypes/subtype-sentences");
  }

  afterEach(() => {
    vi.doUnmock("../subtypes/data/types-01-16");
    vi.doUnmock("../subtypes/data/types-17-32");
    vi.resetModules();
  });

  it("문장 자료가 비어 있으면 유형 키 32개 모두 로캘마다 null 이다", async () => {
    const mod = await loadEmpty();
    for (const locale of LOCALES) {
      expect(Object.keys(mod.SUBTYPE_SENTENCES[locale]).sort()).toEqual([...TYPE_KEYS].sort());
      for (const typeKey of TYPE_KEYS) {
        expect(mod.SUBTYPE_SENTENCES[locale][typeKey], `${locale} ${typeKey}`).toBeNull();
      }
    }
  });

  it("문장 자료가 비어 있으면 모든 유형·세부형·절에서 빈 목록이 나온다", async () => {
    const mod = await loadEmpty();
    for (const typeKey of TYPE_KEYS) {
      for (const locale of LOCALES) {
        expect(mod.subtypeSentences(typeKey, 1, "personality", locale)).toEqual([]);
        expect(mod.subtypeSentences(typeKey, 2, "wealth", locale)).toEqual([]);
      }
    }
  });

  it("문장 자료가 비어 있고 자료를 주지 않고 부르면 겹치는 문장 쌍이 하나도 나오지 않는다", async () => {
    const mod = await loadEmpty();
    expect(mod.subtypeSentenceOverlaps()).toEqual([]);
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

  it("자료에 없는 유형 키는 null 이고 두 자료 파일의 유형 키가 한 표로 합쳐진다", async () => {
    const mod = await loadWithData();

    expect(mod.SUBTYPE_SENTENCES.ko[typeA]).not.toBeNull();
    expect(mod.SUBTYPE_SENTENCES.ko[typeB]).not.toBeNull();
    const others = TYPE_KEYS.filter((typeKey) => typeKey !== typeA && typeKey !== typeB);
    for (const typeKey of others) {
      expect(mod.SUBTYPE_SENTENCES.ko[typeKey], typeKey).toBeNull();
    }
  });

  it("세부형 번호 1 은 첫째 묶음, 2 는 둘째 묶음의 문장을 낸다", async () => {
    const mod = await loadWithData();
    expect(mod.subtypeSentences(typeA, 1, "personality", "ko")).toEqual(["천천히 가요."]);
    expect(mod.subtypeSentences(typeA, 2, "personality", "ko")).toEqual(["빠르게 가요."]);
    expect(mod.subtypeSentences(typeB, 2, "wealth", "en")).toEqual(["save early"]);
  });

  it("자료가 없는 유형 키는 자료가 있는 다른 유형 때문에 빈 목록이 바뀌지 않는다", async () => {
    const mod = await loadWithData();
    expect(mod.subtypeSentences(TYPE_KEYS[1]!, 1, "personality", "ko")).toEqual([]);
  });

  it("자료 인자 없이 부르면 합쳐진 자료에서 다른 유형 사이의 겹침을 낸다", async () => {
    const mod = await loadWithData();
    // 한국어 성격: A-1 의 "천천히 가요." 와 B-1 의 "천천히, 가요!" 가 겹친다.
    // 한국어 재물: A-1 의 "천천히 가요." 는 같은 세부형 성격 문장과 같아도 B 의 재물 문장과는 다르다.
    // 영어 재물: A-2 의 "Save Early." 와 B-2 의 "save early" 가 대소문자만 달라 겹친다.
    expect(mod.subtypeSentenceOverlaps()).toEqual([
      {
        locale: "ko",
        section: "personality",
        a: { typeKey: typeA, n: 1 },
        against: "subtype",
        b: { typeKey: typeB, n: 1 },
        text: "천천히 가요.",
      },
      {
        locale: "en",
        section: "wealth",
        a: { typeKey: typeA, n: 2 },
        against: "subtype",
        b: { typeKey: typeB, n: 2 },
        text: "Save Early.",
      },
    ]);
  });
});

describe("subtypeSentenceOverlaps 에 손으로 만든 자료를 줄 때", () => {
  const typeA = TYPE_KEYS[0]!;
  const typeB = TYPE_KEYS[16]!;
  // 나눌 수 없는 대유형이다. 성격 공용 문장은 발산 쪽, 재물 공용 문장은 축적 쪽이다.
  const undivided = "발산-축적-속전-심화-만기";

  const empty = { personality: [], wealth: [] };
  const none: SubtypeOverlapData["sentences"] = { ko: {}, en: {} };

  it("같은 대유형의 두 세부형 문장이 같으면 세부형 쌍 겹침으로 낸다", () => {
    const data: SubtypeOverlapData = {
      sentences: {
        ko: {
          [typeA]: [
            { personality: ["같이 가요."], wealth: [] },
            { personality: ["같이, 가요!"], wealth: [] },
          ],
        },
        en: {},
      },
      undividedTypes: [],
    };

    expect(subtypeSentenceOverlaps(data)).toEqual([
      {
        locale: "ko",
        section: "personality",
        a: { typeKey: typeA, n: 1 },
        against: "subtype",
        b: { typeKey: typeA, n: 2 },
        text: "같이 가요.",
      },
    ]);
  });

  it("다른 대유형 사이의 겹침은 로캘·절마다 정규화 뒤 같은 문장만 낸다", () => {
    const data: SubtypeOverlapData = {
      sentences: {
        ko: {
          [typeA]: [
            { personality: ["천천히 가요."], wealth: ["다르게 써요."] },
            { personality: ["빠르게 가요."], wealth: ["돈을 모아요."] },
          ],
          [typeB]: [
            { personality: ["천천히, 가요!"], wealth: ["나눠 써요."] },
            { personality: ["멀리 가요."], wealth: ["돈을 모아요"] },
          ],
        },
        en: {
          [typeA]: [
            { personality: ["Go on."], wealth: ["Save now."] },
            { personality: ["Go fast."], wealth: ["Save Early."] },
          ],
          [typeB]: [
            { personality: ["Stay put."], wealth: ["Spend now."] },
            { personality: ["Stay here."], wealth: ["save early"] },
          ],
        },
      },
      undividedTypes: [],
    };

    expect(subtypeSentenceOverlaps(data)).toEqual([
      {
        locale: "ko",
        section: "personality",
        a: { typeKey: typeA, n: 1 },
        against: "subtype",
        b: { typeKey: typeB, n: 1 },
        text: "천천히 가요.",
      },
      {
        locale: "ko",
        section: "wealth",
        a: { typeKey: typeA, n: 2 },
        against: "subtype",
        b: { typeKey: typeB, n: 2 },
        text: "돈을 모아요.",
      },
      {
        locale: "en",
        section: "wealth",
        a: { typeKey: typeA, n: 2 },
        against: "subtype",
        b: { typeKey: typeB, n: 2 },
        text: "Save Early.",
      },
    ]);
  });

  it("같은 세부형 안에서 성격과 재물 문장이 같은 것은 겹침이 아니다", () => {
    const data: SubtypeOverlapData = {
      sentences: {
        ko: { [typeA]: [{ personality: ["같이 가요."], wealth: ["같이 가요."] }, empty] },
        en: {},
      },
      undividedTypes: [],
    };

    expect(subtypeSentenceOverlaps(data)).toEqual([]);
  });

  it("세부형 문장이 나눌 수 없는 대유형의 공용 문장과 같으면 공용 문장 겹침으로 내고 b 의 번호는 null 이다", () => {
    const sharedPersonality = sharedTypeSentences(undivided, "personality", "ko")[2]!;
    const sharedWealth = sharedTypeSentences(undivided, "wealth", "en")[1]!;
    const data: SubtypeOverlapData = {
      sentences: {
        ko: { [typeB]: [empty, { personality: [`${sharedPersonality} `], wealth: [] }] },
        en: { [typeA]: [{ personality: [], wealth: [sharedWealth] }, empty] },
      },
      undividedTypes: [undivided],
    };

    expect(subtypeSentenceOverlaps(data)).toEqual([
      {
        locale: "ko",
        section: "personality",
        a: { typeKey: typeB, n: 2 },
        against: "shared",
        b: { typeKey: undivided, n: null },
        text: `${sharedPersonality} `,
      },
      {
        locale: "en",
        section: "wealth",
        a: { typeKey: typeA, n: 1 },
        against: "shared",
        b: { typeKey: undivided, n: null },
        text: sharedWealth,
      },
    ]);
  });

  it("공용 문장 겹침은 나눌 수 없는 대유형으로 준 유형 키하고만 견준다", () => {
    // 이 문장은 발산 쪽 성격 공용 문장이다. 나눌 수 없는 유형 목록이 비어 있으면 견줄 대상이 없다.
    const sharedPersonality = sharedTypeSentences(undivided, "personality", "ko")[2]!;
    const data: SubtypeOverlapData = {
      sentences: { ko: { [typeA]: [{ personality: [sharedPersonality], wealth: [] }, empty] }, en: {} },
      undividedTypes: [],
    };

    expect(subtypeSentenceOverlaps(data)).toEqual([]);
  });

  it("나눌 수 없는 대유형이 여럿이어도 세부형 문장이 없으면 겹침이 없다", () => {
    expect(subtypeSentenceOverlaps({ sentences: none, undividedTypes: [undivided, "축적-순환-만전-심화-조기"] })).toEqual(
      [],
    );
  });

  it("자료의 칸이 null 인 유형은 건너뛴다", () => {
    const data: SubtypeOverlapData = {
      sentences: { ko: { [typeA]: null, [typeB]: [{ personality: ["가요."], wealth: [] }, empty] }, en: {} },
      undividedTypes: [],
    };

    expect(subtypeSentenceOverlaps(data)).toEqual([]);
  });
});
