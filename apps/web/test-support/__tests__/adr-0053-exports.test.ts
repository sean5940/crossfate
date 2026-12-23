/**
 * ADR-0053 6절이 정한 공개 이름이 모두 있는지 확인한다(선례 `adr-0049-exports.test.ts`).
 * 상태는 TASK-0a 가 정한 값이다. 「스텁」 은 뒤 task 가 몸체를 채울 심볼이고 「타입」 은 값이 없는 타입 이름이다.
 * 「기존」 은 B 에 이미 있던 심볼이고 「넓힘」 은 B 에 있던 심볼의 칸·절을 넓힌 것이다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";

import { isDividedType } from "../../../../packages/axes/src/subtypes";
import { typePageSentences } from "../../../../packages/narrate/src/subtypes/type-page-fixes";
import { sharedSentenceRuns } from "../../components/result-layout/shared-sentences";
import { PERSONALITY_SECTION_ID } from "../../server/result-view/assemble";
import { RESULT_SECTION_TYPE_PAGE_SECTION, followTypePageSentences } from "../../server/result-view/follow-type-page";
import type { ResultReading } from "../../server/result-view/result-reading-source";
import { WEALTH_SECTION_ID } from "../../server/result-view/subtypes";

// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다.
vi.mock("../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../packages/axes/src/subtypes.generated")>());
});

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

type Status = "실제" | "스텁" | "타입" | "기존" | "넓힘";

const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "apps/web/server/type-pages/ux-key.ts",
    [
      ["TYPE_PAGE_UX_ELEMENTS", "기존"],
      ["typePageUxKey", "기존"],
    ],
  ],
  [
    "apps/web/test-support/subtype-regression.ts",
    [
      ["PINNED_NODE_VERSION", "기존"],
      ["diffTypePageMeta", "기존"],
      ["SubtypeRegressionBase", "넓힘"],
      ["diffTypePageFixes", "넓힘"],
      ["diffTypePageUxKeys", "실제"],
    ],
  ],
  [
    "packages/narrate/src/subtypes/type-page-fixes.ts",
    [
      ["typePageSentences", "넓힘"],
      ["applyTypePageSentences", "넓힘"],
      ["typePageFixTargets", "넓힘"],
      ["typePageOverlaps", "넓힘"],
      ["TypePageFixes", "넓힘"],
      ["TypePageFixTarget", "넓힘"],
      ["TypePageSection", "타입"],
      ["TYPE_PAGE_SECTIONS", "실제"],
      ["typePageBaseSentences", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/follow-type-page.ts",
    [
      ["ResultSectionId", "타입"],
      ["RESULT_SECTION_TYPE_PAGE_SECTION", "실제"],
      ["followTypePageSentences", "실제"],
    ],
  ],
  [
    "apps/web/components/result-layout/shared-sentences.tsx",
    [
      ["SHARED_SENTENCES_UX_KEY", "실제"],
      ["SentenceRun", "타입"],
      ["sharedSentenceRuns", "실제"],
    ],
  ],
  [
    "apps/web/test-support/share-image-baseline.ts",
    [
      ["shareImageEnvMatches", "실제"],
      ["currentShareImageEnv", "실제"],
      ["readShareImageBaseline", "실제"],
      ["dumpShareImageBaseline", "실제"],
      ["serializeShareImageBaseline", "실제"],
      ["SHARE_IMAGE_BASELINE_PATH", "실제"],
    ],
  ],
  [
    "apps/web/test-support/acceptance-baseline.ts",
    [
      ["newAcceptanceFailures", "실제"],
      ["changedAcceptanceTests", "실제"],
      ["readAcceptanceDiffList", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0053 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(`${REPO_ROOT}${file}`, "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("한 파일 안에서 표의 이름이 서로 겹치지 않는다", () => {
    const repeated = EXPORT_TABLE.flatMap(([file, names]) =>
      names
        .filter(([name], index) => names.findIndex(([other]) => other === name) !== index)
        .map(([name]) => `${file}:${name}`),
    );
    expect(repeated).toEqual([]);
  });
});

describe("ADR-0053 대응표와 따름·묶음", () => {
  it("RESULT_SECTION_TYPE_PAGE_SECTION 의 구획 id 다섯이 결과 구획 id 와 같다", () => {
    // 영역 구획 id 는 `result-reading.ts` 의 비공개 표 값이라 글자 그대로 적었다.
    const resultSectionIds = [PERSONALITY_SECTION_ID, "domain_c", "domain_d", WEALTH_SECTION_ID, "domain_e"];

    expect(Object.keys(RESULT_SECTION_TYPE_PAGE_SECTION).sort()).toEqual([...resultSectionIds].sort());
    expect(RESULT_SECTION_TYPE_PAGE_SECTION).toEqual({
      [PERSONALITY_SECTION_ID]: "personality",
      domain_c: "love",
      domain_d: "career",
      [WEALTH_SECTION_ID]: "wealth",
      domain_e: "flow",
    });
  });

  it("followTypePageSentences 는 나눌 수 있는 대유형 읽기를 그대로 돌려준다", () => {
    const divided = TYPE_KEYS.find(isDividedType)!;
    const reading = { locale: "ko", sections: [], personality: { features: [], others: [] } } as unknown as ResultReading;

    expect(followTypePageSentences(reading, divided)).toBe(reading);
  });

  it("followTypePageSentences 는 나눌 수 없는 대유형의 유형 단위 문장 글을 유형 페이지 문장으로 바꾼다", () => {
    const undivided = TYPE_KEYS.find((typeKey) => !isDividedType(typeKey))!;
    const source = { system: "domain", verdict: "C_positive", slot: 1 };
    const reading = {
      locale: "ko",
      personality: { features: [], others: [] },
      sections: [{ id: "domain_c", kind: "sentences", title: "애정", sentences: [{ text: "옛 글", source }] }],
    } as unknown as ResultReading;

    const followed = followTypePageSentences(reading, undivided);
    const section = followed.sections[0] as { sentences: readonly { text: string; source: unknown }[] };

    expect(section.sentences).toEqual([{ text: typePageSentences(undivided, "love", "ko")[1], source }]);
  });

  it("sharedSentenceRuns 는 나눌 수 있는 대유형이면 빈 목록이고 나눌 수 없는 대유형이면 유형 단위 문장 구간을 낸다", () => {
    const sentences = [{ source: { system: "domain", verdict: "C_positive", slot: 0 } }];

    expect(sharedSentenceRuns(sentences, false)).toEqual([]);
    expect(sharedSentenceRuns(sentences, true)).toEqual([{ start: 0, end: 1 }]);
  });
});
