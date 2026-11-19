// @vitest-environment node
/**
 * TC-epic-20261116-003(integration): 어떤 두 세부형도, 세부형과 나눌 수 없는 대유형의 공용 문장도
 * 성격·재물 문장을 정규화 뒤 나눠 갖지 않는다.
 *
 * 픽스처 F·기준 파일은 읽지 않는다. 머리 단언은 (가) 정규화 함수, (다) 나눌 수 없는 대유형 공용 문장, (나) 세부형 문장 목록 순서로 부른다.
 * 이 순서면 (나)가 비어 실패해도 (가)·(다)가 먼저 통과한 것을 같은 출력에서 볼 수 있다.
 */

import { describe, expect, it, vi } from "vitest";

import { LOCALES, loadAxes, loadNarrate } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const SECTIONS = ["personality", "wealth"] as const;

describe("세부형 문장 겹침", () => {
  it("TC-epic-20261116-003 어떤 두 세부형도, 세부형과 나눌 수 없는 대유형의 공용 문장도 성격·재물 문장을 정규화 뒤 나눠 갖지 않는다", async () => {
    const { SUBTYPE_SENTENCE_CODES } = await import("@/server/result-view/subtypes");
    const { TYPE_KEYS, SUBTYPES_PER_TYPE, isDividedType } = await loadAxes();
    const { normalizeSentenceForOverlap, sharedTypeSentences, subtypeSentenceOverlaps, subtypeSentences } = await loadNarrate();

    // 머리 단언 (가)
    expect(normalizeSentenceForOverlap(" 돈이, 모여요. ", "ko"), "머리 (가): 한국어 구두점·공백 정규화").toBe(normalizeSentenceForOverlap("돈이 모여요", "ko"));
    expect(normalizeSentenceForOverlap(" Money comes. ", "en"), "머리 (가): 영어 소문자·구두점 정규화").toBe(normalizeSentenceForOverlap("money comes", "en"));
    expect(normalizeSentenceForOverlap("돈이 모여요", "ko"), "머리 (가): 다른 문장은 다른 값").not.toBe(normalizeSentenceForOverlap("돈이 흩어져요", "ko"));

    // 머리 단언 (다)
    const dividedTypes = TYPE_KEYS.filter((typeKey) => isDividedType(typeKey));
    const undividedTypes = TYPE_KEYS.filter((typeKey) => !isDividedType(typeKey));
    for (const typeKey of undividedTypes) {
      for (const locale of LOCALES) {
        expect(sharedTypeSentences(typeKey, "personality", locale).length, `머리 (다): 나눌 수 없는 대유형 ${typeKey} 의 ${locale} 성격 공용 문장 수`).toBeGreaterThan(0);
      }
    }

    // 머리 단언 (나)
    expect(SUBTYPE_SENTENCE_CODES.length, "머리 (나): SUBTYPE_SENTENCE_CODES 가 비어 있지 않다").toBeGreaterThan(0);
    const emptyLists: string[] = [];
    for (const typeKey of dividedTypes) {
      for (let n = 1; n <= SUBTYPES_PER_TYPE; n += 1) {
        for (const locale of LOCALES) {
          for (const section of SECTIONS) {
            const sentences = subtypeSentences(typeKey, n as 1 | 2, section, locale);
            if (sentences.length === 0 || sentences.some((sentence) => sentence === "")) emptyLists.push(`${typeKey}-${n}/${locale}/${section}(${sentences.length}문장)`);
          }
        }
      }
    }
    expect(emptyLists, `머리 (나): 세부형 문장 목록이 비었거나 빈 문장이 든 칸 ${emptyLists.length}개. 앞 다섯: ${emptyLists.slice(0, 5).join(", ")}`).toEqual([]);

    // 동작
    const overlapsFound: string[] = [];
    for (const locale of LOCALES) {
      for (const section of SECTIONS) {
        const owners = new Map<string, Set<string>>(); // 정규화 값 -> 세부형 집합
        for (const typeKey of dividedTypes) {
          for (let n = 1; n <= SUBTYPES_PER_TYPE; n += 1) {
            for (const sentence of subtypeSentences(typeKey, n as 1 | 2, section, locale)) {
              const key = normalizeSentenceForOverlap(sentence, locale);
              const set = owners.get(key) ?? new Set<string>();
              set.add(`${typeKey}-${n}`);
              owners.set(key, set);
            }
          }
        }
        const shared = new Map<string, string>(); // 정규화 값 -> 나눌 수 없는 유형 키
        for (const typeKey of undividedTypes) {
          for (const sentence of sharedTypeSentences(typeKey, section, locale)) shared.set(normalizeSentenceForOverlap(sentence, locale), typeKey);
        }
        for (const [key, set] of owners) {
          if (set.size >= 2) overlapsFound.push(`${locale}/${section} 세부형끼리 겹침 "${key}": ${[...set].join(", ")}`);
          const sharedOwner = shared.get(key);
          if (sharedOwner !== undefined) overlapsFound.push(`${locale}/${section} 세부형과 공용 문장 겹침 "${key}": ${[...set].join(", ")} 와 ${sharedOwner}`);
        }
      }
    }
    const reported = subtypeSentenceOverlaps();

    // 관측 결과
    expect(overlapsFound, "정규화 값을 둘 이상의 세부형이나 나눌 수 없는 대유형 공용 문장이 나눠 가진 경우").toEqual([]);
    expect(
      reported.map((overlap) => `${overlap.locale}/${overlap.section}/${overlap.against} "${overlap.text}" ${overlap.a.typeKey}-${overlap.a.n} 와 ${overlap.b.typeKey}-${overlap.b.n ?? "공용"}`),
      "subtypeSentenceOverlaps() 가 낸 겹침",
    ).toEqual([]);
  });
});
