// @vitest-environment node
/** 일본어 산통 글이 한국어와 같은 칸을 갖고 다른 언어 글자나 일본 뽑기 이름을 담지 않는지 본다. 공유 그림과 그 글꼴, 저장 그림의 줄 나눔도 함께 본다. */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { EXPRESSION_FOREIGN_DRAW_TERMS_JA, santongPackViolations } from "@/content/expressions/check";
import { OMIKUJI_EXPRESSIONS_JA } from "@/content/expressions/omikuji.ja";
import { OMIKUJI_SLIP_GRADES } from "@/content/omikuji/slips.ko";
import { OMIKUJI_GRADE_PREVIEW_SIZE, omikujiGradePreviewPath, omikujiInvitePreviewPath, omikujiPath, omikujiResultPath, omikujiSharePath } from "@/server/omikuji/paths";

import { omikujiCopy, omikujiForeignCopy } from "../copy-by-locale";
import { gradeFigureAlt } from "../grade-figure";
import { buildSlipShareImageSpec } from "../slip-image-spec";
import { lineBreakUnits } from "../slip-share-image";

/** 한자, 가나, 숫자, 부호만이다. 한글과 로마자가 있으면 걸린다. */
const JAPANESE = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u30fc\p{N}\p{P}\p{S}\s]*$/u;
const KOREA = "\u97d3\u56fd";
const SANTONG = "\u30b5\u30f3\u30c8\u30f3";
const JAPAN = "\u65e5\u672c";

/** 사이트 주소는 어느 언어에서나 로마자다. */
const withoutAddress = (text: string) => text.replace(/crossfate\.app\S*/g, "");
const webFile = (path: string) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));

/** 문구 묶음의 글을 자리와 함께 모은다. 함수 칸은 넣을 수 있는 값으로 불러 본다. */
function textsOf(value: unknown, path = ""): { path: string; text: string }[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (typeof value === "function") {
    const name = path.split(".").at(-1) ?? "";
    const gradeName = OMIKUJI_EXPRESSIONS_JA.grades.kichi.name.value;
    const args = /RoundLine/.test(name) ? ["2026-12-01", 2] : /Line|Date/.test(name) ? ["2026-12-01"] : /Title|escription|shareText/.test(name) ? [gradeName] : [2];
    return textsOf((value as (...input: unknown[]) => unknown)(...args), path);
  }
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => textsOf(child, path === "" ? key : `${path}.${key}`));
}

const SCREEN_TEXTS = [
  ...textsOf(omikujiCopy("ja")),
  ...textsOf(omikujiForeignCopy("ja"), "foreign"),
  ...OMIKUJI_SLIP_GRADES.map((grade) => ({ path: grade, text: gradeFigureAlt(grade, OMIKUJI_EXPRESSIONS_JA.grades[grade].name.value, "ja") })),
];

/** 글꼴 파일의 cmap 유니코드 표(꼴 4)에 든 글자 번호다. */
function coveredCodes(font: Buffer): Set<number> {
  const tables = Array.from({ length: font.readUInt16BE(4) }, (_, i) => 12 + i * 16);
  const entry = tables.find((at) => font.toString("latin1", at, at + 4) === "cmap");
  if (entry === undefined) throw new Error("cmap 표가 없다");
  const cmap = font.readUInt32BE(entry + 8);
  const subtables = Array.from({ length: font.readUInt16BE(cmap + 2) }, (_, i) => cmap + font.readUInt32BE(cmap + 4 + i * 8 + 4));
  const at = subtables.find((offset) => font.readUInt16BE(offset) === 4);
  if (at === undefined) throw new Error("cmap 꼴 4 표가 없다");
  const segments = font.readUInt16BE(at + 6) / 2;
  const codes = new Set<number>();
  for (let i = 0; i < segments; i += 1) {
    const end = font.readUInt16BE(at + 14 + i * 2);
    const start = font.readUInt16BE(at + 16 + segments * 2 + i * 2);
    for (let code = start; code <= end; code += 1) codes.add(code);
  }
  return codes;
}

describe("일본어 산통 문구", () => {
  it("한국어와 문구 칸이 같고 빈 글이나 채우지 못한 자리가 없다", () => {
    const pathsOf = (locale: "ko" | "ja") =>
      textsOf(omikujiCopy(locale)).map(({ path }) => path).filter((path) => !path.startsWith("foreign.")).sort();
    expect(pathsOf("ja")).toEqual(pathsOf("ko"));
    expect(pathsOf("ja").length).toBeGreaterThan(70);
    expect(SCREEN_TEXTS.filter(({ text }) => text.trim() === "" || /[{}]|undefined|NaN/.test(text))).toEqual([]);
  });

  it("화면과 쪽지 글에 한글과 영어가 섞이지 않는다", () => {
    const slips = textsOf(OMIKUJI_EXPRESSIONS_JA).filter(({ path }) => path !== "locale" && !path.includes(".sources."));
    expect([...SCREEN_TEXTS, ...slips].filter(({ text }) => !JAPANESE.test(withoutAddress(text)))).toEqual([]);
  });

  it("쪽지 글이 한국어의 줄 수·시 번호와 짝이 맞고 금지 낱말을 쓰지 않는다", () => {
    expect(santongPackViolations("ja")).toEqual([]);
  });

  it("일본 뽑기 이름을 쓰지 않는다. 일본이라는 말은 시각이 같다고 알리는 두 자리에만 있다", () => {
    const hits = SCREEN_TEXTS.filter(({ text }) => EXPRESSION_FOREIGN_DRAW_TERMS_JA.some((term) => text.toLowerCase().includes(term)));
    expect(hits.map(({ path }) => path)).toEqual(["draw.exhausted", "slipResult.nextDrawNote"]);
    for (const { text } of hits) {
      expect(text).toContain(`${KOREA}\u6642\u9593`);
      expect(text).toContain(`${JAPAN}\u6642\u9593`);
    }
  });

  it("소개마다 한국의 산통임을 밝힌다", () => {
    const { draw, shared } = omikujiCopy("ja");
    for (const text of [draw.documentTitle, draw.intro, draw.lead, shared.tryHint, shared.description("")]) {
      expect(text).toContain(KOREA);
      expect(text).toContain(SANTONG);
    }
  });

  it("남은 횟수와 날짜를 일본어 꼴로 쓴다", () => {
    const { draw, pastSlipLine, drawDate, pastRoundLine } = omikujiCopy("ja");
    expect(draw.remaining(3)).toMatch(/3\u56de$/);
    expect(pastSlipLine("2026-12-01")).toMatch(/^12\u67081\u65e5/);
    expect(drawDate("2027-01-31")).toMatch(/^2027\u5e741\u670831\u65e5/);
    expect(pastRoundLine("2026-11-26", 1)).toMatch(/^2026\u5e7411\u670826\u65e5.*1\u56de/);
  });
});

describe("일본어 산통 주소와 그림", () => {
  it("주소 앞에 /ja 가 붙는다", () => {
    expect([omikujiPath("ja"), omikujiResultPath("2026-12-01", 2, "ja"), omikujiSharePath("abc", "ja")]).toEqual([
      "/ja/santong",
      "/ja/santong/result/2026-12-01/2",
      "/ja/santong/s/abc",
    ]);
  });

  it("등급마다 일본어 그림과 초대 그림이 1200x630 PNG 로 있다", () => {
    for (const path of [omikujiInvitePreviewPath("ja"), ...OMIKUJI_SLIP_GRADES.map((grade) => omikujiGradePreviewPath(grade, "ja"))]) {
      const file = webFile(`public${path}`);
      expect(existsSync(file), path).toBe(true);
      const png = readFileSync(file);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([OMIKUJI_GRADE_PREVIEW_SIZE.width, OMIKUJI_GRADE_PREVIEW_SIZE.height]);
    }
  });

  it("공유 그림에 쓰는 글자가 카드 글꼴에 모두 있다", () => {
    const covered = coveredCodes(readFileSync(webFile("scripts/omikuji-grade-preview/noto-serif-jp-700-santong.ttf")));
    const { heading, brand, invite, cta } = omikujiForeignCopy("ja").image;
    const names = OMIKUJI_SLIP_GRADES.map((grade) => OMIKUJI_EXPRESSIONS_JA.grades[grade].name.value);
    expect([...new Set([heading, brand, cta, ...invite, ...names].join(""))].filter((char) => !covered.has(char.codePointAt(0)!))).toEqual([]);
  });

  it("저장 이미지에 쓰는 글이 모두 일본어다", () => {
    const { grades, poems, items, lines } = OMIKUJI_EXPRESSIONS_JA;
    const spec = buildSlipShareImageSpec(
      {
        grade: "daikichi",
        gradeName: grades.daikichi.name.value,
        gradeHanja: "",
        poem: poems.daikichi[0]!.lines,
        items: [{ item: "wish", label: items.wish.name.value, line: lines.daikichi.wish[0]!, uxKey: "wish" }],
      },
      omikujiCopy("ja").slipFrame,
      "ja",
    );
    const { heading, brand } = omikujiForeignCopy("ja").image;
    expect(spec.slip).toMatchObject({ heading, brand, address: "crossfate.app/ja/santong", locale: "ja" });
    const shown = [spec.gradeName, ...spec.sijo, spec.readingSummary, spec.footer.replace(" crossfate.app", ""), spec.slip?.itemLabel ?? "", spec.slip?.itemLine ?? "", heading, brand];
    expect(shown.filter((text) => text === "" || !JAPANESE.test(text))).toEqual([]);
  });

  it("시 한 줄은 폭 360 화면에서 한 줄에 드는 열네 글자 안이다", () => {
    const long = Object.values(OMIKUJI_EXPRESSIONS_JA.poems).flat().flatMap((poem) => [...poem.lines]).filter((line) => [...line].length > 14);
    expect(long).toEqual([]);
  });

  it("저장 이미지의 줄을 낱말에서 끊고 닫는 부호를 줄 머리에 두지 않는다", () => {
    expect(lineBreakUnits("Say it aloud.", "en")).toEqual(["Say ", "it ", "aloud."]);
    for (const line of Object.values(OMIKUJI_EXPRESSIONS_JA.lines).flatMap((byItem) => Object.values(byItem).flat())) {
      const units = lineBreakUnits(line, "ja");
      expect(units.join("")).toBe(line);
      // 저장 이미지의 한 줄에는 38px 글자가 19자까지 든다. 조각이 그보다 길면 낱말 가운데에서 끊긴다.
      expect(Math.max(...units.map((unit) => unit.length)), line).toBeLessThanOrEqual(19);
      expect(units.filter((unit) => /^[\u3001\u3002\u30fc\u300d\uff09]/.test(unit) || /[\u300c\uff08]$/.test(unit))).toEqual([]);
    }
    expect(lineBreakUnits("\u9858\u3044\u306f\u305d\u306e\u307e\u307e\u306b\u3001\u65e5\u53d6\u308a\u3060\u3051\u5909\u3048\u307e\u3057\u3087\u3046\u3002", "ja").at(-1), "말끝은 앞말에 붙는다").toMatch(/^\u5909\u3048/);
  });
});
