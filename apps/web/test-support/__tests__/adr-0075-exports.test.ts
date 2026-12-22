/**
 * ADR-0075 6절이 정한 새 공개 이름이 모두 있는지 확인한다(`adr-0069-exports.test.ts` 를 본떴다).
 * 스텁의 빈 값은 단언하지 않는다. 문구·발급·보기 동작은 뒤 구현의 시험과 인수 시험이 본다.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, expectTypeOf, it } from "vitest";

import { stickFaceLabel } from "../../components/omikuji/copy";
import {
  OMIKUJI_COPY_EDITION_CURRENT,
  OMIKUJI_EXTRA_ITEMS_V2,
  OMIKUJI_FORTUNE_ITEMS_V2,
  OMIKUJI_HIDDEN_TERMS,
  OMIKUJI_SLIP_POOL_KO_V2,
  validateOmikujiSlipsV2,
  type OmikujiCopyEdition,
  type OmikujiFortuneItemV2,
  type OmikujiSlipPoolV2,
} from "../../content/omikuji/slips-v2.ko";
import { OMIKUJI_FORTUNE_ITEMS, OMIKUJI_SLIP_GRADES, type OmikujiArt } from "../../content/omikuji/slips.ko";
import { drawSlipOutcomeV2, type SlipOutcome, type SlipOutcomeV2 } from "../../server/omikuji/draw";
import { OMIKUJI_SLIP_COLUMNS, type IssueSlipInput, type SlipRecord } from "../../server/omikuji/draw-store";
import type { RandomSource } from "../../server/omikuji/random";
import { slipContent, slipItemUxKey, type SlipContentView, type SlipItemView } from "../../server/omikuji/slip-content";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

/** ADR-0075 6절 새 심볼이다. 경로는 실제 배치를 따른다. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "apps/web/content/omikuji/slips-v2.ko.ts",
    [
      "OmikujiCopyEdition",
      "OMIKUJI_COPY_EDITION_CURRENT",
      "OMIKUJI_FORTUNE_ITEMS_V2",
      "OmikujiFortuneItemV2",
      "OMIKUJI_EXTRA_ITEMS_V2",
      "OMIKUJI_FORTUNE_ITEM_LABELS_V2",
      "OMIKUJI_SLIP_GRADE_LABELS_V2",
      "OmikujiSlipPoolV2",
      "OMIKUJI_SLIP_POOL_KO_V2",
      "OMIKUJI_HIDDEN_TERMS",
      "GUSEOL_FORBIDDEN_TERMS",
      "MOVE_FORBIDDEN_TERMS",
      "MOVE_FORBIDDEN_PATTERNS",
      "HEALTH_FORBIDDEN_TERMS_V2",
      "validateOmikujiSlipsV2",
    ],
  ],
  ["apps/web/server/omikuji/draw.ts", ["SlipOutcomeV2", "drawSlipOutcomeV2"]],
  [
    "apps/web/server/omikuji/slip-content.ts",
    ["SlipItemView", "SlipContentView", "SlipContentError", "slipContent", "slipItemUxKey"],
  ],
  ["apps/web/components/omikuji/copy.ts", ["stickFaceLabel", "OMIKUJI_KO_VISIBLE_STRING_KEYS"]],
];

function hasExportLine(source: string, name: string): boolean {
  return new RegExp(`^export (?:type|interface|const|class|function) ${name}\\b`, "m").test(source);
}

describe("ADR-0075 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(join(REPO_ROOT, file), "utf8");

    expect(names.filter((name) => !hasExportLine(source, name))).toEqual([]);
  });

  it("시그니처가 6절과 같다", () => {
    expectTypeOf<OmikujiCopyEdition>().toEqualTypeOf<1 | 2>();
    expectTypeOf(OMIKUJI_COPY_EDITION_CURRENT).toEqualTypeOf<2>();
    expectTypeOf(validateOmikujiSlipsV2).toEqualTypeOf<(pool: OmikujiSlipPoolV2) => string[]>();
    expectTypeOf<SlipOutcomeV2>().toMatchTypeOf<SlipOutcome>();
    expectTypeOf<SlipOutcomeV2["copyEdition"]>().toEqualTypeOf<2>();
    expectTypeOf<SlipOutcomeV2["extraItemLines"]>().toEqualTypeOf<readonly number[]>();
    expectTypeOf(drawSlipOutcomeV2).parameters.toEqualTypeOf<[random: RandomSource, pool?: OmikujiSlipPoolV2]>();
    expectTypeOf(drawSlipOutcomeV2).returns.toEqualTypeOf<SlipOutcomeV2>();
    expectTypeOf<IssueSlipInput["outcome"]>().toEqualTypeOf<SlipOutcome | SlipOutcomeV2>();
    expectTypeOf<SlipRecord["copyEdition"]>().toEqualTypeOf<2 | undefined>();
    expectTypeOf<SlipRecord["extraItemLines"]>().toEqualTypeOf<readonly number[] | undefined>();
    expectTypeOf<SlipItemView>().toEqualTypeOf<{ item: OmikujiFortuneItemV2; label: string; line: string; uxKey: string }>();
    expectTypeOf<SlipContentView>().toEqualTypeOf<{
      edition: OmikujiCopyEdition;
      gradeName: string;
      gradeHanja: string;
      stickLine: string;
      poem: readonly [string, string, string];
      art: OmikujiArt;
      items: readonly SlipItemView[];
    }>();
    expectTypeOf(slipContent).toEqualTypeOf<(record: SlipRecord) => SlipContentView>();
    expectTypeOf(slipItemUxKey).toEqualTypeOf<(item: OmikujiFortuneItemV2) => string>();
    expectTypeOf(stickFaceLabel).toEqualTypeOf<(stickNo: number) => string>();
  });
});

describe("ADR-0075 상수의 값", () => {
  it("새로 발급하는 문구 판은 2 다", () => {
    expect(OMIKUJI_COPY_EDITION_CURRENT).toBe(2);
  });

  it("2판 항목 열 개의 차례와 더한 항목 둘이 6절 그대로다", () => {
    expect(OMIKUJI_FORTUNE_ITEMS_V2).toEqual([
      "wish",
      "business",
      "love",
      "waiting",
      "study",
      "travel",
      "move",
      "lost",
      "gossip",
      "health",
    ]);
    expect(OMIKUJI_EXTRA_ITEMS_V2).toEqual(["move", "gossip"]);
  });

  it("2판 항목은 1판 항목 여덟에 더한 항목 둘을 합친 집합이다", () => {
    expect([...OMIKUJI_FORTUNE_ITEMS_V2].sort()).toEqual([...OMIKUJI_FORTUNE_ITEMS, ...OMIKUJI_EXTRA_ITEMS_V2].sort());
  });

  it("숨길 낱말 넷이 6절 그대로다", () => {
    // 셋째 낱말은 한자라 코드 점으로 견준다.
    expect(OMIKUJI_HIDDEN_TERMS).toEqual(["오미쿠지", "おみくじ", String.fromCodePoint(0x5fa1, 0x795e, 0x7c64), "신사"]);
  });

  it("2판 문구 풀은 등급마다 항목 열 칸과 시조 칸이 있다", () => {
    for (const grade of OMIKUJI_SLIP_GRADES) {
      expect(Object.keys(OMIKUJI_SLIP_POOL_KO_V2.lines[grade]).sort()).toEqual([...OMIKUJI_FORTUNE_ITEMS_V2].sort());
      expect(Array.isArray(OMIKUJI_SLIP_POOL_KO_V2.poems[grade])).toBe(true);
    }
  });

  it("쪽지 칸은 열셋이고 끝 둘이 문구 판과 더한 항목 번호다", () => {
    expect(OMIKUJI_SLIP_COLUMNS).toHaveLength(13);
    expect(OMIKUJI_SLIP_COLUMNS.slice(-2)).toEqual(["copy_edition", "extra_item_lines"]);
  });
});
