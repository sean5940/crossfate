// @vitest-environment node
/** 영어 산통 문구가 한국어 문구와 같은 칸을 갖고 한국어나 다른 나라 뽑기 이름을 담지 않는지 본다. 공유 그림 파일도 함께 본다. */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { EXPRESSION_FOREIGN_DRAW_TERMS_EN, HANGUL_PATTERN } from "@/content/expressions/check";
import { OMIKUJI_EXPRESSIONS_EN } from "@/content/expressions/omikuji.en";
import { OMIKUJI_SLIP_GRADES } from "@/content/omikuji/slips.ko";
import {
  OMIKUJI_GRADE_PREVIEW_SIZE,
  OMIKUJI_INVITE_PREVIEW_PATH_EN,
  OMIKUJI_LOCALES,
  isOmikujiLocale,
  omikujiGradePreviewPath,
  omikujiPath,
  omikujiResultPath,
  omikujiSharePath,
} from "@/server/omikuji/paths";

import { omikujiCopy } from "../copy-by-locale";
import * as english from "../copy.en";
import { gradeFigureAlt } from "../grade-figure";
import { buildSlipShareImageSpec } from "../share-image";

/** 문구 묶음의 글을 자리와 함께 모은다. 함수 칸은 넣을 수 있는 값으로 불러 본다. */
function textsOf(value: unknown, path = ""): { path: string; text: string }[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (typeof value === "function") {
    const name = path.split(".").at(-1) ?? "";
    const args = /pastRoundLine|RoundLine/.test(name) ? ["2026-12-01", 2] : /Line|Date/.test(name) ? ["2026-12-01"] : /Title|escription|shareText/.test(name) ? ["Great fortune"] : [2];
    return textsOf((value as (...input: unknown[]) => unknown)(...args), path);
  }
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => textsOf(child, path === "" ? key : `${path}.${key}`));
}

describe("영어 산통 문구", () => {
  it("두 언어의 문구 칸이 같고 영어 글은 비지 않는다", () => {
    const ko = textsOf(omikujiCopy("ko"));
    const en = textsOf(omikujiCopy("en"));
    expect(en.map(({ path }) => path).sort()).toEqual(ko.map(({ path }) => path).sort());
    expect(en.length).toBeGreaterThan(70);
    expect(en.filter(({ text }) => text.trim() === "")).toEqual([]);
  });

  it("영어 글에 한글과 다른 나라 뽑기 이름이 없다", () => {
    const texts = [
      ...textsOf(english),
      ...OMIKUJI_SLIP_GRADES.map((grade) => ({ path: grade, text: gradeFigureAlt(grade, OMIKUJI_EXPRESSIONS_EN.grades[grade].name.value, "en") })),
    ];
    const foreign = new RegExp(`\\b(${EXPRESSION_FOREIGN_DRAW_TERMS_EN.join("|")})\\b`, "i");
    expect(texts.filter(({ text }) => HANGUL_PATTERN.test(text) || foreign.test(text))).toEqual([]);
  });

  it("소개와 화면 제목이 산통과 한국의 운세 막대임을 밝힌다", () => {
    const { draw, shared } = omikujiCopy("en");
    expect(`${draw.documentTitle} ${draw.intro}`).toMatch(/Santong.*Korean/);
    expect(draw.lead).toMatch(/santong/);
    expect(shared.tryHint).toMatch(/Korean box of fortune sticks/);
    expect(draw.entertainmentNote).toMatch(/For fun only/);
    expect(draw.exhausted).toMatch(/Korea time/);
  });

  it("남은 횟수와 날짜를 영어 꼴로 쓴다", () => {
    const { draw, pastSlipLine, drawDate, pastRoundLine } = omikujiCopy("en");
    expect([draw.remaining(3), draw.remaining(1), draw.remaining(0)]).toEqual(["3 draws left today", "1 draw left today", "0 draws left today"]);
    expect(pastSlipLine("2026-12-01")).toBe("Drawn on December 1");
    expect(drawDate("2027-01-31")).toBe("Drawn on January 31, 2027");
    expect(pastRoundLine("2026-11-26", 1)).toBe("First draw on November 26, 2026");
  });
});

describe("영어 산통 주소와 공유 그림", () => {
  it("언어를 주지 않으면 한국어 주소이고 영어는 앞에 /en 이 붙는다", () => {
    expect([omikujiPath(), omikujiResultPath("2026-12-01", 2), omikujiSharePath("abc")]).toEqual(["/santong", "/santong/result/2026-12-01/2", "/santong/s/abc"]);
    expect([omikujiPath("en"), omikujiResultPath("2026-12-01", 2, "en"), omikujiSharePath("abc", "en")]).toEqual([
      "/en/santong",
      "/en/santong/result/2026-12-01/2",
      "/en/santong/s/abc",
    ]);
    expect(["ko", "en", "ja", "zh-hant", "th", "vi"].filter(isOmikujiLocale)).toEqual([...OMIKUJI_LOCALES]);
  });

  it("등급마다 영어 그림과 초대 그림이 1200x630 PNG 로 있다", () => {
    const paths = [OMIKUJI_INVITE_PREVIEW_PATH_EN, ...OMIKUJI_SLIP_GRADES.map((grade) => omikujiGradePreviewPath(grade, "en"))];
    for (const path of paths) {
      const file = fileURLToPath(new URL(`../../../public${path}`, import.meta.url));
      expect(existsSync(file), path).toBe(true);
      const png = readFileSync(file);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([OMIKUJI_GRADE_PREVIEW_SIZE.width, OMIKUJI_GRADE_PREVIEW_SIZE.height]);
    }
  });

  it("저장 이미지에 쓰는 글이 모두 영어다", () => {
    const { grades, poems, items, lines } = OMIKUJI_EXPRESSIONS_EN;
    const spec = buildSlipShareImageSpec(
      {
        grade: "daikichi",
        gradeName: grades.daikichi.name.value,
        gradeHanja: "",
        poem: poems.daikichi[0]!.lines,
        items: [{ item: "wish", label: items.wish.name.value, line: lines.daikichi.wish[0]!, uxKey: "wish" }],
        english: { gradeKo: "대길", gradeRoman: "daegil", description: grades.daikichi.description },
      },
      omikujiCopy("en").slipFrame,
    );
    expect(spec.gradeName).toBe("Great fortune");
    expect(spec.slip).toMatchObject({ heading: "Korean fortune sticks", address: "crossfate.app/en/santong", brand: "Crossfate" });
    expect(textsOf(spec).filter(({ text }) => HANGUL_PATTERN.test(text))).toEqual([]);
  });
});
