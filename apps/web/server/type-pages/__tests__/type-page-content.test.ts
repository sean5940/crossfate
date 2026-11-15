import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { TYPE_PAGE_COPY_KO, TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import type { TypePageCopy } from "@/content/type-pages/type-pages.ko";

import { SYSTEM_VALUE_LABELS_KO, SYSTEM_VALUE_SHORT_KO } from "../system-values";
import type { SystemId } from "../system-values";
import {
  typeFaqItems,
  typePageCopyViolations,
  typePageDescription,
  typePageTitle,
  typeSystemRows,
  typeSystemValueLine,
  validateTypePageCopy,
} from "../type-page-content";
import { getTypeProfiles } from "../type-profiles";
import type { TypeProfilesFile } from "../type-profiles";

/**
 * 유형 32개의 통계와 문구를 합성 값으로 대체한다. 실제 생성 파일과 실제 문구는 이 시험이 보지 않는다
 * (그쪽은 type-pages.test.ts 가 본다). 대체하는 협력자는 생성 파일과 문구 상수 둘이다.
 */
const synth = vi.hoisted(() => {
  const ids = {
    saju: ["jeong", "gap", "eul", "byeong", "mu", "gi", "gyeong", "sin", "im", "gye"],
    western: ["aquarius", "aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "pisces"],
    numerology: ["7", "11", "1", "2", "3", "4", "5", "6", "8", "9", "22", "33"],
    thai: ["tue", "sun", "mon", "wed", "thu", "fri", "sat"],
  };
  /** 유형 `index` 번째가 체계마다 끌리는 값 하나다. 0번째만 예시가 없다. */
  const leadingAt = (index: number) => ({
    saju: [ids.saju[index % 10] ?? ""],
    western: [ids.western[index % 12] ?? ""],
    numerology: [ids.numerology[index % 12] ?? ""],
    thai: [ids.thai[index % 7] ?? ""],
  });
  type Tables = Record<"saju" | "western" | "numerology" | "thai", Record<string, string>>;
  /** 풀이마다 그 유형 키와 끌린 값 이름이 들어 유형끼리 겹치지 않고 규칙을 지키는 합성 문구다. */
  const copyAt = (typeKey: string, heading: string, index: number, short: Tables, label: Tables) => {
    const leading = leadingAt(index);
    const at = (tables: Tables, system: keyof Tables): string => tables[system][leading[system][0] ?? ""] ?? "";
    type Item = { question: string; answer: string };
    const faq: [Item, Item] = [
      { question: `${heading}은 일간 ${at(short, "saju")} 이 많은가요?`, answer: `${typeKey} 의 첫 답이에요.` },
      { question: `${at(label, "western")} 이면 모두 같은 유형인가요?`, answer: `${typeKey} 의 둘째 답이에요.` },
    ];
    return {
      systems: {
        saju: `${typeKey} 쪽 하루를 ${at(short, "saju")}으로 읽어요.`,
        western: `${typeKey} 쪽 해는 ${at(short, "western")}로 풀어요.`,
        numerology: `${typeKey} 쪽 길은 ${at(short, "numerology")}로 풀어요.`,
        thai: `${typeKey} 쪽 요일은 ${at(short, "thai")}로 풀어요.`,
      },
      faq,
    };
  };
  return { leadingAt, copyAt };
});

vi.mock("@/content/type-pages/type-system-profiles.generated.json", async () => {
  const { TYPE_KEYS: keys } = await import("@crossfate/axes");
  const types = Object.fromEntries(
    keys.map((typeKey, index) => [
      typeKey,
      {
        typeKey,
        inputs: 10,
        systems: { saju: [], western: [], numerology: [], thai: [] },
        leading: synth.leadingAt(index),
        examples: index === 0 ? [] : [{ date: "1992-02-11", gender: null }],
      },
    ]),
  );
  const maxLiftBySystem = { saju: 2, western: 2, numerology: 2, thai: 2 };
  return { default: { version: 1, scan: {}, totalInputs: 10, maxLiftBySystem, types } };
});

vi.mock("@/content/type-pages/type-pages.ko", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/content/type-pages/type-pages.ko")>();
  const { TYPE_KEYS: keys } = await import("@crossfate/axes");
  const { typeNames: names } = await import("@crossfate/narrate");
  const values = await import("@/server/type-pages/system-values");
  // 마지막 유형은 문구가 없는 유형으로 남긴다.
  const entries = keys.slice(0, -1).map((typeKey, index) => [
    typeKey,
    synth.copyAt(typeKey, names("ko")[typeKey]?.name ?? "", index, values.SYSTEM_VALUE_SHORT_KO, values.SYSTEM_VALUE_LABELS_KO),
  ]);
  return { ...original, TYPE_PAGE_COPY_KO: Object.fromEntries(entries) };
});

const KEY = (index: number): string => TYPE_KEYS[index] ?? "";
const LAST = KEY(TYPE_KEYS.length - 1);
const heading = (typeKey: string): string => typeNames("ko")[typeKey]?.name ?? "";
const full: Record<string, TypePageCopy> = {
  ...TYPE_PAGE_COPY_KO,
  [LAST]: synth.copyAt(LAST, heading(LAST), TYPE_KEYS.length - 1, SYSTEM_VALUE_SHORT_KO, SYSTEM_VALUE_LABELS_KO),
};

function without<Value>(record: Readonly<Record<string, Value>>, typeKey: string): Record<string, Value> {
  return Object.fromEntries(Object.entries(record).filter(([key]) => key !== typeKey));
}

/** 유형 하나의 문구 일부를 바꾼 복사본이다. */
function patched(typeKey: string, change: (copy: TypePageCopy) => TypePageCopy): Record<string, TypePageCopy> {
  const original = full[typeKey];
  if (original === undefined) throw new Error(`합성 문구에 없는 유형: ${typeKey}`);
  return { ...full, [typeKey]: change(original) };
}

describe("typeSystemRows 와 typeSystemValueLine", () => {
  it("네 체계를 사주·서양 점성술·수비학·태국 점성술 순서로 그 유형 끌린 값의 라벨과 풀이와 함께 낸다", () => {
    // 1번째 유형은 갑목·양자리·생명수 11·일요일에 끌린다.
    const rows = typeSystemRows(KEY(1));
    expect(rows.map((row) => row.name)).toEqual(["사주", "서양 점성술", "수비학", "태국 점성술"]);
    expect(rows.map((row) => row.valueLabels)).toEqual([["일간 갑목"], ["양자리"], ["생명수 11"], ["일요일"]]);
    expect(rows.map((row) => row.body)).toEqual(Object.values(TYPE_PAGE_COPY_KO[KEY(1)]?.systems ?? {}));
  });

  it("끌린 값이 둘이면 라벨을 쉼표와 공백으로 잇는다", () => {
    expect(typeSystemValueLine({ system: "saju", name: "사주", valueLabels: ["일간 정화", "일간 갑목"], body: "" })).toBe("일간 정화, 일간 갑목");
  });

  it("문구가 없는 유형은 풀이가 빈 문자열이고 FAQ 가 없다", () => {
    expect(typeSystemRows(LAST).map((row) => row.body)).toEqual(["", "", "", ""]);
    expect(typeFaqItems(LAST)).toEqual([]);
  });
});

describe("typeFaqItems", () => {
  it("유형 질문 둘 뒤에 모든 유형이 같은 고정 질문 하나를 붙여 셋을 낸다", () => {
    const faq = TYPE_PAGE_COPY_KO[KEY(2)]?.faq ?? [];
    expect(typeFaqItems(KEY(2))).toEqual([...faq, TYPE_PAGE_UI_COPY_KO.faqFixed]);
    expect(typeFaqItems(KEY(2))).toHaveLength(3);
  });
});

describe("typePageTitle 과 typePageDescription", () => {
  it("제목은 유형 이름 뒤에 사주 끌린 값과 서양 끌린 값 첫 라벨을 붙인다", () => {
    expect(typePageTitle(KEY(1))).toBe(`${heading(KEY(1))}: 사주 일간 갑목·양자리 유형 풀이`);
  });

  it("설명은 네 체계 끌린 값 첫 라벨을 잇고 예시가 있으면 생년월일 예시를 말한다", () => {
    expect(typePageDescription(KEY(1))).toBe(
      `사주·서양 점성술·수비학·태국 점성술로 본 ${heading(KEY(1))}. 일간 갑목, 양자리, 생명수 11, 일요일에서 자주 나오는 유형의 풀이와 생년월일 예시를 볼 수 있어요.`,
    );
  });

  it("예시가 없는 유형의 설명에서는 생년월일 예시를 뺀다", () => {
    expect(typePageDescription(KEY(0))).toBe(
      `사주·서양 점성술·수비학·태국 점성술로 본 ${heading(KEY(0))}. 일간 정화, 물병자리, 생명수 7, 화요일에서 자주 나오는 유형의 풀이를 볼 수 있어요.`,
    );
  });
});

describe("validateTypePageCopy", () => {
  it("규칙을 모두 지키는 문구 32개는 위반이 없다", () => {
    expect(validateTypePageCopy(full)).toEqual([]);
  });

  it("유형 키 하나의 문구가 없으면 그 키를 짚는다", () => {
    expect(validateTypePageCopy(without(full, KEY(5)))).toEqual([`${KEY(5)}: 문구가 없다`]);
  });

  it("유형 키가 아닌 키가 있으면 그 키를 짚는다", () => {
    expect(validateTypePageCopy({ ...full, 없는유형: full[KEY(0)] as TypePageCopy })).toEqual(["없는유형: 유형 키가 아니다"]);
  });

  it("풀이가 공백뿐이면 그 체계 풀이가 비었다고 짚는다", () => {
    const copy = patched(KEY(3), (c) => ({ ...c, systems: { ...c.systems, western: "  " } }));
    expect(validateTypePageCopy(copy)).toContain(`${KEY(3)}: 서양 점성술 풀이가 비었다`);
  });

  it("풀이에 그 체계 끌린 값의 짧은 이름이 없으면 그 값을 짚는다", () => {
    // 1번째 유형의 사주 값은 갑목이다.
    const copy = patched(KEY(1), (c) => ({ ...c, systems: { ...c.systems, saju: "하루를 다른 말로 읽어요." } }));
    expect(validateTypePageCopy(copy)).toEqual([`${KEY(1)}: 사주 풀이에 갑목 이(가) 없다`]);
  });

  it("첫째 질문에 사주 첫 값이 없으면 짚는다", () => {
    const copy = patched(KEY(1), (c) => ({ ...c, faq: [{ question: `${heading(KEY(1))}은 많은가요?`, answer: "네." }, c.faq[1]] }));
    expect(validateTypePageCopy(copy)).toEqual([`${KEY(1)}: FAQ 1 질문에 유형 이름과 갑목 이(가) 모두 있어야 한다`]);
  });

  it("첫째 질문에 유형 이름이 없으면 짚는다", () => {
    const copy = patched(KEY(1), (c) => ({ ...c, faq: [{ question: "일간 갑목 이 많은가요?", answer: "네." }, c.faq[1]] }));
    expect(validateTypePageCopy(copy)).toEqual([`${KEY(1)}: FAQ 1 질문에 유형 이름과 갑목 이(가) 모두 있어야 한다`]);
  });

  it("둘째 질문에 서양·수비학·태국 값 이름이 하나도 없으면 짚는다", () => {
    const copy = patched(KEY(1), (c) => ({ ...c, faq: [c.faq[0], { question: "모두 같은 유형인가요?", answer: "네." }] }));
    expect(validateTypePageCopy(copy)).toEqual([`${KEY(1)}: FAQ 2 질문에 양자리, 생명수 11, 일요일 가운데 하나가 있어야 한다`]);
  });

  it("둘째 질문에 수비학 값이 `생명수 n` 꼴이 아니라 숫자만 있으면 값 이름으로 세지 않는다", () => {
    const copy = patched(KEY(1), (c) => ({ ...c, faq: [c.faq[0], { question: "11 이면 모두 같은 유형인가요?", answer: "네." }] }));
    expect(validateTypePageCopy(copy)).toHaveLength(1);
  });

  it("네 체계 풀이가 다른 유형과 글자까지 같으면 나중 유형을 짚는다", () => {
    const first = full[KEY(1)] as TypePageCopy;
    const copy = patched(KEY(2), (c) => ({ ...c, systems: first.systems }));
    // 풀이가 1번째 유형 값 이름을 담으므로 2번째 유형의 값 이름 누락도 함께 나온다.
    expect(validateTypePageCopy(copy)).toContain(`${KEY(2)}: 네 체계 풀이가 ${KEY(1)} 와 같다`);
  });

  it("값 이름만 바꿔 다른 유형 풀이를 복사하면 같은 틀 복사로 짚는다", () => {
    // 1번째 유형 사주 값은 갑목 2번째는 을목이다. 다른 세 풀이는 그대로라 네 체계 풀이 전체는 다르다.
    const cloned = patched(KEY(2), (c) => ({
      ...c,
      systems: { ...c.systems, saju: (full[KEY(1)]?.systems.saju ?? "").replace("갑목", "을목") },
    }));
    expect(validateTypePageCopy(cloned)).toEqual([`${KEY(2)}: 사주 풀이가 ${KEY(1)} 와 값 이름만 다르다`]);
  });

  it("통계가 없는 유형은 통계가 없다고 짚는다", () => {
    const profiles = getTypeProfiles();
    expect(validateTypePageCopy(full, { ...profiles, types: without(profiles.types, KEY(4)) })).toEqual([`${KEY(4)}: 통계가 없다`]);
  });

  describe("끌림이 약한 값을 센 말로 쓴 문구", () => {
    /** `typeKey` 유형의 `system` 끌린 값 하나가 `lift` 만큼만 끌리는 통계다. 1번째 유형 사주 값은 갑목이다. */
    function withLift(typeKey: string, system: SystemId, lift: number): TypeProfilesFile {
      const profiles = getTypeProfiles();
      const profile = profiles.types[typeKey];
      if (profile === undefined) throw new Error(`합성 통계에 없는 유형: ${typeKey}`);
      const value = profile.leading[system][0] ?? "";
      const stats = [{ value, share: 0.1, lift }];
      return { ...profiles, types: { ...profiles.types, [typeKey]: { ...profile, systems: { ...profile.systems, [system]: stats } } } };
    }
    const strongSaju = patched(KEY(1), (c) => ({ ...c, systems: { ...c.systems, saju: `${KEY(1)} 쪽 하루를 갑목으로 읽어요. 갑목이 훨씬 자주 나와요.` } }));
    const strongFaq = patched(KEY(1), (c) => ({ ...c, faq: [{ ...c.faq[0], answer: "일간 갑목이 눈에 띄게 많이 나와요." }, c.faq[1]] }));

    it("끌림이 1.25 에 못 미치는 값의 풀이에 `훨씬` 이 있으면 그 풀이를 짚는다", () => {
      expect(validateTypePageCopy(strongSaju, withLift(KEY(1), "saju", 1.2499))).toEqual([
        `${KEY(1)}: 사주 풀이가 끌림 1.25 미만인 갑목 을(를) 센 말 "훨씬" 로 풀었다`,
      ]);
    });

    it("끌림이 정확히 1.25 이면 같은 풀이도 짚지 않는다", () => {
      expect(validateTypePageCopy(strongSaju, withLift(KEY(1), "saju", 1.25))).toEqual([]);
    });

    it("끌림이 약한 값을 말하는 FAQ 답에 `눈에 띄게` 가 있으면 그 답을 짚는다", () => {
      expect(validateTypePageCopy(strongFaq, withLift(KEY(1), "saju", 1.1))).toEqual([
        `${KEY(1)}: FAQ 1 답이 끌림 1.25 미만인 갑목 을(를) 센 말 "눈에 띄게" 로 말한다`,
      ]);
    });

    it("약한 값이 아닌 다른 값을 말하는 FAQ 답의 센 말은 짚지 않는다", () => {
      const otherFaq = patched(KEY(1), (c) => ({ ...c, faq: [c.faq[0], { ...c.faq[1], answer: "양자리가 눈에 띄게 많이 나와요." }] }));
      expect(validateTypePageCopy(otherFaq, withLift(KEY(1), "saju", 1.1))).toEqual([]);
    });

    it("약한 값을 말해도 센 말이 없으면 짚지 않는다", () => {
      expect(validateTypePageCopy(full, withLift(KEY(1), "saju", 1.1))).toEqual([]);
    });
  });
});

describe("typePageCopyViolations", () => {
  const noCheck = (): readonly string[] => [];

  it("check 를 넘기지 않으면 던진다", () => {
    expect(() => typePageCopyViolations(full)).toThrow();
  });

  it("유형마다 열 개 단위(풀이 4·질문 2·답 2·제목·설명)와 고정 문구 14개 단위에 check 를 돌린다", () => {
    const ids: string[] = [];
    typePageCopyViolations(full, (unit) => {
      ids.push(unit.id);
      return [];
    });
    expect(ids.filter((id) => id.startsWith(`${KEY(1)}#`))).toEqual(
      ["systems.saju", "systems.western", "systems.numerology", "systems.thai", "faq0.question", "faq0.answer", "faq1.question", "faq1.answer", "title", "description"].map(
        (field) => `${KEY(1)}#${field}`,
      ),
    );
    expect(ids).toHaveLength(TYPE_KEYS.length * 10 + 14);
  });

  it("위반은 유형 키와 칸과 규칙 이름과 걸린 낱말로 모은다", () => {
    const copy = patched(KEY(1), (c) => ({ ...c, systems: { ...c.systems, thai: "여기에 ◆ 가 있어요." } }));
    const violations = typePageCopyViolations(copy, (unit) => (unit.text.includes("◆") ? ["금지어: 체계"] : []));
    expect(violations).toEqual([{ typeKey: KEY(1), field: "systems.thai", rule: "금지어", detail: "체계" }]);
  });

  it("고정 문구에서는 `이 유형` 한 가지 사유만 건너뛰고 다른 사유는 typeKey null 로 낸다", () => {
    const check = (unit: { text: string }): readonly string[] => [
      ...(unit.text.includes("이 유형") ? ["AI 투 표현: 이 유형"] : []),
      ...(unit.text.includes("네 가지 풀이") ? ["금지어: 체계"] : []),
    ];
    const violations = typePageCopyViolations({}, check);
    expect(violations.filter((violation) => violation.detail === "이 유형")).toEqual([]);
    expect(violations.every((violation) => violation.typeKey === null && violation.rule === "금지어")).toBe(true);
    expect(violations.map((violation) => violation.field)).toContain("systemsHeading");
  });

  it("유형 문구에서는 `이 유형` 사유도 건너뛰지 않고 낸다", () => {
    const copy = patched(KEY(1), (c) => ({ ...c, systems: { ...c.systems, thai: "이 유형은 화요일로 풀어요." } }));
    const violations = typePageCopyViolations(copy, (unit) => (unit.text.includes("이 유형") && unit.id.startsWith(KEY(1)) ? ["AI 투 표현: 이 유형"] : []));
    expect(violations).toEqual([{ typeKey: KEY(1), field: "systems.thai", rule: "AI 투 표현", detail: "이 유형" }]);
  });

  it("검사가 위반을 내지 않으면 빈 목록이다", () => {
    expect(typePageCopyViolations(full, noCheck)).toEqual([]);
  });
});
