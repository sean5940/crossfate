import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { REGRESSION_REFERENCE_TIME } from "@/test-support/judgment-regression";
import { subtypeKindFixtures, type SubtypeKindFixture } from "@/test-support/subtype-sample";

import { typePageBaseSentences, type TypePageSection } from "../../../../../packages/narrate/src/subtypes/type-page-fixes";
import { RESULT_SECTION_TYPE_PAGE_SECTION } from "../follow-type-page";
import { buildResultReading } from "../result-reading";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { typeSentenceIndexOf } from "../subtypes";

// 한국어 새 문장 기록을 시험이 칸을 넣고 비울 수 있는 객체로 바꾼다.
const fixesKo = vi.hoisted(() => ({}) as Record<string, Record<string, Record<number, string>>>);

vi.mock("../../../../../packages/narrate/src/subtypes/type-page-fixes-ko", () => ({ TYPE_PAGE_FIXES_KO: fixesKo }));
// 영어 기록은 다른 task 가 채운다. 채워진 뒤에도 「기록이 없으면 그대로」 경우를 보도록 빈 기록으로 둔다.
vi.mock("../../../../../packages/narrate/src/subtypes/type-page-fixes-en", () => ({ TYPE_PAGE_FIXES_EN: {} }));
// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다.
vi.mock("../../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../../../test-support/undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../../packages/axes/src/subtypes.generated")>());
});
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const NEW_TEXT = "새로 쓴 성격 문장";

let undivided: readonly SubtypeKindFixture[] = [];
let subtypeTrait: SubtypeKindFixture;

beforeAll(async () => {
  const fixtures = await subtypeKindFixtures();
  undivided = fixtures.filter((fixture) => fixture.kind === "undivided");
  subtypeTrait = fixtures.find((fixture) => fixture.kind === "subtype-trait")!;
});

afterEach(() => {
  for (const typeKey of Object.keys(fixesKo)) delete fixesKo[typeKey];
});

const personalityOf = (reading: ResultReading): readonly ReadingSentence[] => [
  ...reading.personality.features,
  ...reading.personality.others,
];

/** 성격 문장 가운데 영역 A 유형 단위 판정(`A_positive`·`A_negative`)이 낸 첫 문장의 순번이다. */
function typeJudgmentPosition(sentences: readonly ReadingSentence[]): number {
  const position = sentences.findIndex(
    (sentence) => sentence.source.system === "domain" && /^A_(positive|negative)$/.test(sentence.source.verdict),
  );
  expect(position).toBeGreaterThanOrEqual(0);
  return position;
}

describe("type page reads typePageSentences", () => {
  it("나눌 수 없는 대유형의 성격 판정 자리에 새로 쓴 문장이 있으면 결과의 그 문장 글만 바뀌고 출처와 개수는 그대로다", async () => {
    expect(undivided.length).toBeGreaterThan(0);
    for (const fixture of undivided) {
      const before = await buildResultReading(fixture.input, "ko", REGRESSION_REFERENCE_TIME);
      const sentences = personalityOf(before);
      const position = typeJudgmentPosition(sentences);
      fixesKo[before.typeKey] = { personality: { [sentences[position]!.source.slot]: NEW_TEXT } };

      const after = personalityOf(await buildResultReading(fixture.input, "ko", REGRESSION_REFERENCE_TIME));

      expect(after.map((sentence) => sentence.source)).toEqual(sentences.map((sentence) => sentence.source));
      const expected = sentences.map((sentence) => sentence.text);
      expected[position] = NEW_TEXT;
      expect(after.map((sentence) => sentence.text)).toEqual(expected);
      delete fixesKo[before.typeKey];
    }
  });

  it("나눌 수 있는 대유형의 성격 판정 자리에 새로 쓴 문장이 있어도 세부형 문장이 든 결과는 바뀌지 않는다", async () => {
    const before = await buildResultReading(subtypeTrait.input, "ko", REGRESSION_REFERENCE_TIME);
    fixesKo[before.typeKey] = { personality: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((slot) => [slot, NEW_TEXT])) };

    expect(await buildResultReading(subtypeTrait.input, "ko", REGRESSION_REFERENCE_TIME)).toEqual(before);
  });

  it("세부형 문장을 끈 나눌 수 없는 대유형 읽기는 새로 쓴 문장이 있어도 바뀌지 않는다", async () => {
    const fixture = undivided[0]!;
    const options = { subtypeSentences: false };
    const before = await buildResultReading(fixture.input, "ko", REGRESSION_REFERENCE_TIME, options);
    fixesKo[before.typeKey] = { personality: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((slot) => [slot, NEW_TEXT])) };

    expect(await buildResultReading(fixture.input, "ko", REGRESSION_REFERENCE_TIME, options)).toEqual(before);
  });

  // 문장 쪽은 영역 평균 부호로, 유형 글자는 가르는 값으로 정한다. 둘이 갈린 결과는 유형 단위 문장만 유형 글자 쪽 원천 글로 바뀐다.
  it.each(["ko", "en"] as const)("새로 쓴 문장 기록이 없으면 나눌 수 없는 대유형 %s 결과는 유형 단위 문장이 유형 글자 쪽 원천 글이고 나머지는 세부형 문장을 끈 읽기와 같다", async (locale) => {
    expect(undivided.length).toBeGreaterThan(0);
    for (const fixture of undivided) {
      const plain = await buildResultReading(fixture.input, locale, REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
      const toBase = (sentences: readonly ReadingSentence[], section: TypePageSection): ReadingSentence[] => {
        const base = typePageBaseSentences(plain.typeKey, section, locale);
        return sentences.map((sentence) => {
          const index = typeSentenceIndexOf(sentence.source, section);
          return index === null ? sentence : { ...sentence, text: base[index]! };
        });
      };

      expect(await buildResultReading(fixture.input, locale, REGRESSION_REFERENCE_TIME), fixture.id).toEqual({
        ...plain,
        personality: {
          features: toBase(plain.personality.features, "personality"),
          others: toBase(plain.personality.others, "personality"),
        },
        sections: plain.sections.map((section) => {
          const pageSection = RESULT_SECTION_TYPE_PAGE_SECTION[section.id];
          return section.kind === "sentences" && pageSection !== undefined
            ? { ...section, sentences: toBase(section.sentences, pageSection) }
            : section;
        }),
      });
    }
  });
});
