// @vitest-environment node
/**
 * 표현 자료의 타입, 검사 함수, 언어별 뽑기 글을 보는 단위 시험이다(ADR-0074 2.7·6절).
 * 검사 함수는 일부러 망가뜨린 자료를 넣어 규칙마다 위반을 찾는지 본다.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, expectTypeOf, it } from "vitest";

import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_FORTUNE_ITEM_LABELS,
  OMIKUJI_SLIP_GRADES,
  OMIKUJI_SLIP_GRADE_LABELS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiSlipPool,
} from "../../omikuji/slips.ko";
import type { SlipOutcome } from "../../../server/omikuji/draw";
import { drawLocalizedSlip, localizeSlip } from "../../../server/omikuji/localized-draw";
import { seedOfRequestKey } from "../../../test-support/request-key-seed";
import { createSeededRandom } from "../../../test-support/seeded-random";
import { SANTONG_TEXT_ITEMS, collectExpressionSources, expressionPackViolations, packViolations } from "../check";
import { featureExpressions, omikujiExpressions } from "../index";
import {
  EXPRESSION_LOCALES,
  type ExpressionLocale,
  type ExpressionPoem,
  type FeatureExpression,
  type FeatureExpressionPack,
  type OmikujiExpressionPack,
} from "../types";

const DRAW_FIELD = /^\s*(?:readonly\s+)?["']?(?:weight|prob|probability|odds|order|rank|stick(?:No)?)["']?\??\s*:/m;

/** 자료를 복사해 고칠 수 있게 한 타입이다. */
type Mutable<T> = T extends string | number ? T : { -readonly [K in keyof T]: Mutable<T[K]> };

/** 사본을 망가뜨린 뒤 걸린 규칙을 `규칙 자리` 꼴로 낸다. */
function broken(
  locale: ExpressionLocale,
  breakIt: (omikuji: Mutable<OmikujiExpressionPack>, features: Mutable<FeatureExpressionPack>) => void,
): string[] {
  const omikuji = structuredClone(omikujiExpressions(locale)) as Mutable<OmikujiExpressionPack>;
  const features = structuredClone(featureExpressions(locale)) as Mutable<FeatureExpressionPack>;
  breakIt(omikuji, features);
  return packViolations(locale, omikuji as OmikujiExpressionPack, features as FeatureExpressionPack).map(
    ({ rule, path }) => `${rule} ${path}`,
  );
}

describe("표현 자료의 타입", () => {
  it("expression pack types carry no weight or order fields", () => {
    expectTypeOf<keyof OmikujiExpressionPack>().toEqualTypeOf<
      "locale" | "name" | "grades" | "items" | "lines" | "poemForm" | "poems"
    >();
    expectTypeOf<keyof OmikujiExpressionPack["grades"]["daikichi"]>().toEqualTypeOf<"name" | "description">();
    expectTypeOf<keyof ExpressionPoem>().toEqualTypeOf<"no" | "lines">();
    expectTypeOf<keyof FeatureExpression>().toEqualTypeOf<"name" | "intro">();

    expect(DRAW_FIELD.test("  weight: number;"), "검사기 대조").toBe(true);
    expect(DRAW_FIELD.test(readFileSync(resolve(import.meta.dirname, "../types.ts"), "utf8"))).toBe(false);
  });
});

describe("표현 자료 검사 함수", () => {
  it.each(EXPRESSION_LOCALES)("%s 자료에는 위반이 없다", (locale) => {
    expect(expressionPackViolations(locale)).toEqual([]);
  });

  it("한국어 칸의 줄이나 시가 자료보다 많으면 그 자리를 알린다", () => {
    const ko: OmikujiSlipPool = {
      ...OMIKUJI_SLIP_POOL_KO,
      lines: {
        ...OMIKUJI_SLIP_POOL_KO.lines,
        kichi: { ...OMIKUJI_SLIP_POOL_KO.lines.kichi, wish: Array.from({ length: 99 }, (_, at) => `줄 ${at}`) },
      },
      poems: {
        ...OMIKUJI_SLIP_POOL_KO.poems,
        kyo: [...OMIKUJI_SLIP_POOL_KO.poems.kyo, { no: 99, chojang: "초", jungjang: "중", jongjang: "종" }],
      },
    };
    expect(expressionPackViolations("en", ko).map(({ rule, path }) => `${rule} ${path}`)).toEqual([
      "line-count omikuji.lines.kichi.wish",
      "poem-count omikuji.poems.kyo",
    ]);
  });

  it("빠진 등급과 빈 칸, 모자란 줄, 출처 없는 이름을 알린다", () => {
    const found = broken("en", (omikuji) => {
      delete (omikuji.grades as Partial<typeof omikuji.grades>).kichi;
      omikuji.items.love.name.value = " ";
      omikuji.lines.daikichi.wish = ["One line only."];
      omikuji.name.sources = ["http://example.com"];
    });
    expect(found).toEqual(
      expect.arrayContaining([
        "missing omikuji.grades.kichi",
        "missing omikuji.items.love.name",
        "line-count omikuji.lines.daikichi.wish",
        "source omikuji.name",
      ]),
    );
    expect(found).toHaveLength(4);
  });

  it("남은 한글과 언어마다의 금지 표현을 알리고 낱말 속 글자는 넘긴다", () => {
    expect(
      broken("en", (omikuji, features) => {
        omikuji.lines.daikichi.wish[0] = "소원";
        omikuji.lines.kyo.travel[0] = "Beware of Disaster.";
        omikuji.lines.shokyo.business[0] = "Spend $5.";
        omikuji.lines.daikichi.health[0] = "Ask for a diagnosis.";
        omikuji.lines.daikyo.health[0] = "Keep a light diet and tidy your pillow.";
        features.iljin.intro += " 일진";
      }),
    ).toEqual([
      "hangul omikuji.lines.daikichi.wish.0",
      "forbidden-health omikuji.lines.daikichi.health.0",
      "forbidden-misfortune omikuji.lines.shokyo.business.0",
      "forbidden-misfortune omikuji.lines.kyo.travel.0",
      "hangul features.iljin.intro",
    ]);
    expect(
      broken("ja", (omikuji) => {
        // 차례로 「지금 당장」, 「100엔」, 「약」이다.
        omikuji.grades.kyo.description = "\u4eca\u3059\u3050";
        omikuji.poems.daikyo[0]!.lines[2] = "100\u5186";
        omikuji.lines.kichi.health[0] = "\u85ac";
      }),
    ).toEqual([
      "forbidden-misfortune omikuji.grades.kyo.description",
      "forbidden-health omikuji.lines.kichi.health.0",
      "forbidden-misfortune omikuji.poems.daikyo.0.lines.2",
    ]);
  });

  it("영어 자료에서 다른 나라 뽑기로 읽힐 말과 출처, 이사·구설에 쓰지 않는 말을 알린다", () => {
    expect(
      broken("en", (omikuji) => {
        omikuji.name.sources = ["https://en.wikipedia.org/wiki/O-mikuji"];
        omikuji.grades.kichi.description = "Draw it at a shrine.";
        const lines = omikuji.lines.kichi as Record<string, string[]>;
        lines.move![0] = "Sign the contract on Friday.";
        lines.gossip![1] = "See them in court.";
        delete lines.travel;
      }),
    ).toEqual([
      "foreign-draw omikuji.name",
      "foreign-draw omikuji.grades.kichi.description",
      "line-count omikuji.lines.kichi.travel",
      "forbidden-item omikuji.lines.kichi.move.0",
      "forbidden-item omikuji.lines.kichi.gossip.1",
    ]);
    expect(broken("en", (omikuji) => void delete (omikuji.items as Record<string, unknown>).move)).toEqual(["missing omikuji.items.move.name"]);
  });

  it("일본어 자료에서 일본 뽑기로 읽힐 말과 이사·구설에 쓰지 않는 말을 알린다", () => {
    expect(
      broken("ja", (omikuji) => {
        // 차례로 「신사」, 「북」, 「재판」이다.
        omikuji.grades.kichi.description = "\u795e\u793e";
        const lines = omikuji.lines.kichi as Record<string, string[]>;
        lines.move![0] = "\u5317";
        lines.gossip![1] = "\u88c1\u5224";
        omikuji.lines.kichi.wish[0] = "Omikuji";
      }),
    ).toEqual([
      "foreign-draw omikuji.grades.kichi.description",
      "foreign-draw omikuji.lines.kichi.wish.0",
      "forbidden-item omikuji.lines.kichi.move.0",
      "forbidden-item omikuji.lines.kichi.gossip.1",
    ]);
  });

  it("기능 소개의 길이와 나라 이름, 남의 풍습 이름을 알린다", () => {
    expect(
      broken("en", (_, features) => {
        features.tojeong.intro = "Korea.";
        features.manseryeok.intro = "A calendar that lists dates by sun and by moon, printed year after year.";
        features.taekil.name.value = "Rokuyo";
      }),
    ).toEqual(["intro-length features.tojeong.intro", "country features.manseryeok.intro", "foreign-custom features.taekil.name"]);
  });

  it("출처를 언어와 자리마다 모은다", () => {
    const entries = collectExpressionSources();
    const paths = new Set(entries.map(({ locale, path }) => `${locale} ${path}`));
    expect(paths.size).toBe(
      EXPRESSION_LOCALES.reduce((sum, locale) => sum + 1 + OMIKUJI_SLIP_GRADES.length + SANTONG_TEXT_ITEMS.length + 5, 0),
    );
    for (const path of ["en omikuji.name", "ja omikuji.grades.daikichi.name", "ja omikuji.items.wish.name", "en features.iljin.name"]) {
      expect(paths).toContain(path);
    }
    expect(entries.filter(({ url }) => !url.startsWith("https://"))).toEqual([]);
  });
});

describe("언어별 뽑기 글", () => {
  const outcome: SlipOutcome = { grade: "kyo", stickNo: 42, poemNo: 2, artNo: 1, itemLines: [1, 2, 3, 1, 2, 3, 1, 2] };

  it("한국어는 쪽지 자료의 글을 내고 설명과 시 꼴은 비운다", () => {
    const view = localizeSlip(outcome, "ko");
    const poem = OMIKUJI_SLIP_POOL_KO.poems.kyo.find(({ no }) => no === 2);
    expect(view).toEqual({
      locale: "ko",
      drawName: "오미쿠지",
      gradeName: OMIKUJI_SLIP_GRADE_LABELS.kyo.ko,
      gradeDescription: null,
      items: OMIKUJI_FORTUNE_ITEMS.map((item, at) => ({
        item,
        name: OMIKUJI_FORTUNE_ITEM_LABELS[item],
        line: OMIKUJI_SLIP_POOL_KO.lines.kyo[item][(outcome.itemLines[at] ?? 0) - 1],
      })),
      poemForm: null,
      poem: [poem?.chojang, poem?.jungjang, poem?.jongjang],
    });
  });

  it.each(EXPRESSION_LOCALES)("%s 는 같은 번호의 그 언어 글을 낸다", (locale) => {
    const pack = omikujiExpressions(locale);
    expect(localizeSlip(outcome, locale)).toEqual({
      locale,
      drawName: pack.name.value,
      gradeName: pack.grades.kyo.name.value,
      gradeDescription: pack.grades.kyo.description,
      items: OMIKUJI_FORTUNE_ITEMS.map((item, at) => ({
        item,
        name: pack.items[item].name.value,
        line: pack.lines.kyo[item][(outcome.itemLines[at] ?? 0) - 1],
      })),
      poemForm: pack.poemForm,
      poem: pack.poems.kyo.find(({ no }) => no === 2)?.lines,
    });
  });

  it("자료에 없는 줄이나 시 번호는 빈 글 대신 오류를 낸다", () => {
    expect(() => localizeSlip({ ...outcome, poemNo: 99 }, "en")).toThrow(RangeError);
    expect(() => localizeSlip({ ...outcome, itemLines: [0, 1, 1, 1, 1, 1, 1, 1] }, "ja")).toThrow(RangeError);
  });

  it("넘겨받은 한국어 풀에서 뽑으면 글도 그 풀에서 고른다", () => {
    const pool: OmikujiSlipPool = {
      ...OMIKUJI_SLIP_POOL_KO,
      lines: Object.fromEntries(
        OMIKUJI_SLIP_GRADES.map((grade) => [grade, Object.fromEntries(OMIKUJI_FORTUNE_ITEMS.map((item) => [item, [`${grade} ${item}`]]))]),
      ) as unknown as OmikujiSlipPool["lines"],
    };
    const { outcome: drawn, view } = drawLocalizedSlip({ requestKey: "pool", locale: "ko", random: createSeededRandom(1), pool });
    expect(view.items.map(({ line }) => line)).toEqual(OMIKUJI_FORTUNE_ITEMS.map((item) => `${drawn.grade} ${item}`));
  });

  it("같은 요청 키는 언어가 달라도 뽑은 결과 전체가 같다", () => {
    const draw = (locale: "ko" | ExpressionLocale) =>
      drawLocalizedSlip({ requestKey: "same", locale, random: createSeededRandom(seedOfRequestKey("same")) }).outcome;
    expect(draw("en")).toEqual(draw("ko"));
    expect(draw("ja")).toEqual(draw("ko"));
  });
});
