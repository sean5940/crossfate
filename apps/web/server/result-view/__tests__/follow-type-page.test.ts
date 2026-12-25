/**
 * 나눌 수 없는 대유형 결과가 유형 페이지 다섯 절 문장을 따르는지 본다(ADR-0053 2.2).
 * 유형 페이지 문장에 표지를 붙여 바뀐 글이 정말 유형 페이지에서 왔는지 가린다. 새 문장 기록이 비어 있어도 거짓 통과하지 않는다.
 */
import { computeAxes, type TypeKey } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";

import { isDividedType } from "../../../../../packages/axes/src/subtypes";
// 표지를 붙이지 않은 유형 페이지 문장이다. 모듈 대체는 `@crossfate/narrate` 이름에만 걸려 이 경로는 실제 모듈이다.
import { typePageSentences as pageSentences } from "../../../../../packages/narrate/src/subtypes/type-page-fixes";
import { REGRESSION_REFERENCE_TIME } from "../../../test-support/judgment-regression";
import { subtypeFixtureInputs } from "../../../test-support/subtype-sample";
import { RESULT_SECTION_TYPE_PAGE_SECTION, followTypePageSentences } from "../follow-type-page";
import { buildResultReading } from "../result-reading";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { typeSentenceIndexOf } from "../subtypes";

const MARK = " [유형 페이지]";

vi.mock("@crossfate/narrate", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@crossfate/narrate")>();
  return {
    ...actual,
    typePageSentences: (...args: Parameters<typeof actual.typePageSentences>) =>
      actual.typePageSentences(...args).map((text) => `${text}${MARK}`),
  };
});

// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다.
vi.mock("../../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../../../test-support/undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../../packages/axes/src/subtypes.generated")>());
});

vi.setConfig({ testTimeout: 60_000 });

const LOCALES = ["ko", "en"] as const;

/** 대응표 구획 id 마다 그 구획 문장 목록이다. 성격은 특징 뒤에 나머지를 잇는다. */
function followedLists(reading: ResultReading): Map<string, readonly ReadingSentence[]> {
  const lists = new Map<string, readonly ReadingSentence[]>();
  for (const sectionId of Object.keys(RESULT_SECTION_TYPE_PAGE_SECTION)) {
    if (sectionId === "personality_features") {
      lists.set(sectionId, [...reading.personality.features, ...reading.personality.others]);
      continue;
    }
    const section = reading.sections.find((item) => item.id === sectionId);
    lists.set(sectionId, section?.kind === "sentences" ? section.sentences : []);
  }
  return lists;
}

const fixturesOf = (divided: boolean) =>
  subtypeFixtureInputs().filter((fixture) => isDividedType(computeAxes(fixture.input).typeKey) === divided);

describe("undivided results follow type page sentences", () => {
  it.each(LOCALES)("%s: 대응표 구획의 유형 단위 문장만 유형 페이지 같은 절 같은 순번 글이고 출처·순서·개수는 그대로다", async (locale) => {
    const fixtures = fixturesOf(false);
    expect(fixtures.length, "나눌 수 없는 대유형 픽스처 수").toBeGreaterThan(0);
    const followedSections = new Set<string>();
    // 유형 페이지 새 문장(`TYPE_PAGE_FIXES`)이 들어가 원천 글과 달라진 문장 수다.
    let rewritten = 0;

    for (const fixture of fixtures) {
      const typeKey: TypeKey = computeAxes(fixture.input).typeKey;
      const before = followedLists(await buildResultReading(fixture.input, locale, REGRESSION_REFERENCE_TIME, { subtypeSentences: false }));
      const after = followedLists(await buildResultReading(fixture.input, locale, REGRESSION_REFERENCE_TIME));

      for (const [sectionId, list] of before) {
        const section = RESULT_SECTION_TYPE_PAGE_SECTION[sectionId]!;
        const followed = after.get(sectionId)!;
        expect(followed.map((sentence) => sentence.source), `${fixture.id} ${sectionId} 출처`).toEqual(list.map((sentence) => sentence.source));
        list.forEach((sentence, index) => {
          const text = followed[index]!.text;
          if (typeSentenceIndexOf(sentence.source, section) === null) {
            expect(text, `${fixture.id} ${sectionId}#${index} 유형 단위가 아닌 문장`).toBe(sentence.text);
          } else {
            followedSections.add(sectionId);
            const page = pageSentences(typeKey, section, locale)[sentence.source.slot];
            expect(text, `${fixture.id} ${sectionId}#${index} 유형 단위 문장`).toBe(`${page}${MARK}`);
            if (page !== sentence.text) rewritten += 1;
          }
        });
      }
    }
    // 다섯 구획 모두에서 바뀐 문장이 있어야 한다. 하나라도 없으면 그 구획 따름을 보지 못한 것이다.
    expect([...followedSections].sort()).toEqual(Object.keys(RESULT_SECTION_TYPE_PAGE_SECTION).sort());
    // 한국어는 새 문장이 있어 원천과 다른 글이 결과에 들어와야 한다. 영어 새 문장은 아직 없다.
    if (locale === "ko") expect(rewritten, "원천과 달라진 공용 문장 수").toBeGreaterThan(0);
  });

  it("이미 따른 읽기에 다시 불러도 같은 값이다", async () => {
    const fixture = fixturesOf(false)[0]!;
    const reading = await buildResultReading(fixture.input, "ko", REGRESSION_REFERENCE_TIME);

    expect(followTypePageSentences(reading, reading.typeKey).sections).toEqual(reading.sections);
  });

  it("나눌 수 있는 대유형 결과와 문장 자료가 없는 로캘 결과는 받은 읽기를 그대로 돌려준다", async () => {
    const divided = fixturesOf(true)[0]!;
    const reading = await buildResultReading(divided.input, "ko", REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
    expect(followTypePageSentences(reading, reading.typeKey)).toBe(reading);

    const undivided = fixturesOf(false)[0]!;
    const other = { ...(await buildResultReading(undivided.input, "ko", REGRESSION_REFERENCE_TIME)), locale: "id" } as unknown as ResultReading;
    expect(followTypePageSentences(other, other.typeKey)).toBe(other);
  });
});
