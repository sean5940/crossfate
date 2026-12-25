// @vitest-environment node
/** 번체 중국어·태국어·베트남어 산통 글이 한국어와 같은 칸을 갖고 다른 언어 글자나 그 나라 사원의 점대 이름을 담지 않는지 본다. 공유 그림과 그 글꼴, 저장 그림의 줄 나눔도 함께 본다. */
import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { santongExpressions } from "@/content/expressions";
import { SANTONG_TEXT_RULES, santongPackViolations } from "@/content/expressions/check";
import { OMIKUJI_SLIP_GRADES } from "@/content/omikuji/slips.ko";
import { OMIKUJI_GRADE_PREVIEW_SIZE, omikujiGradePreviewPath, omikujiInvitePreviewPath, omikujiPath, omikujiResultPath, omikujiSharePath } from "@/server/omikuji/paths";

import { omikujiCopy, omikujiForeignCopy } from "../copy-by-locale";
import { gradeNameLines } from "../grade-name-lines";
import { buildSlipShareImageSpec } from "../slip-image-spec";
import { lineBreakUnits } from "../slip-share-image";
import { coveredCodes, screenTextsOf, textsOf, webFile, withoutAddress } from "./santong-texts";

const MARKS = "\\p{N}\\p{P}\\p{S}\\s";

const LOCALES = {
  "zh-hant": {
    script: new RegExp(`^[\\p{Script=Han}${MARKS}]*$`, "u"),
    korea: "\u97d3\u570b",
    santong: "\u7b97\u7b52",
    midnight: "\u53f0\u7063\u6642\u9593\u665a\u4e0a11\u9ede",
    pastSlip: "12\u67081\u65e5",
    drawDate: "2027\u5e741\u670831\u65e5",
    font: "noto-serif-tc-700-santong.ttf",
    /** 폭 360 화면의 시 한 줄에 드는 글자 수다. 위아래에 붙는 부호는 세지 않는다. */
    verse: 14,
    unit: 19,
  },
  th: {
    script: new RegExp(`^[\\p{Script=Thai}${MARKS}]*$`, "u"),
    korea: "เกาหลี",
    santong: "ซันทง",
    midnight: "สี่ทุ่มเวลาไทย",
    pastSlip: "1/12",
    drawDate: "31/1/2027",
    font: "noto-serif-thai-700-santong.ttf",
    verse: 28,
    unit: 24,
  },
  vi: {
    script: new RegExp(`^[\\p{Script=Latin}${MARKS}]*$`, "u"),
    korea: "Hàn Quốc",
    santong: "Santong",
    midnight: "22 giờ Việt Nam",
    pastSlip: "1/12",
    drawDate: "31/1/2027",
    font: "hahmlet-700-santong-vi.ttf",
    verse: 32,
    unit: 24,
  },
} as const;

const width = (text: string) => [...text.replace(/\p{M}/gu, "")].length;

describe.each(["zh-hant", "th", "vi"] as const)("%s 산통", (locale) => {
  const expected = LOCALES[locale];
  const pack = santongExpressions(locale);
  const copy = omikujiCopy(locale);
  const foreign = omikujiForeignCopy(locale);
  const gradeName = pack.grades.kichi.name.value;
  const screenTexts = screenTextsOf(locale);

  it("한국어와 문구 칸이 같고 빈 글이나 채우지 못한 자리가 없다", () => {
    const pathsOf = (of: "ko" | typeof locale) =>
      textsOf(omikujiCopy(of), gradeName).map(({ path }) => path).filter((path) => !path.startsWith("foreign.")).sort();
    expect(pathsOf(locale)).toEqual(pathsOf("ko"));
    expect(screenTexts.filter(({ text }) => text.trim() === "" || /[{}]|undefined|NaN/.test(text))).toEqual([]);
  });

  it("화면과 쪽지 글에 다른 언어 글자가 섞이지 않는다", () => {
    const slips = textsOf(pack, gradeName).filter(({ path }) => path !== "locale" && !path.includes(".sources."));
    // 한국어 읽는 법은 `lang` 을 달아 로마자로 적기도 한다. 서비스 이름은 로마자다.
    const checked = [...screenTexts, ...slips].filter(({ path }) => !/gradeReading|readingLang/.test(path));
    expect(checked.filter(({ text }) => !expected.script.test(withoutAddress(text).replace(/CROSSFATE/g, "")))).toEqual([]);
  });

  it("쪽지 글이 한국어의 줄 수·시 번호와 짝이 맞고 금지 낱말을 쓰지 않는다", () => {
    expect(santongPackViolations(locale)).toEqual([]);
  });

  it("그 나라 사원의 점대 이름과 일본 뽑기 이름을 쓰지 않는다", () => {
    const { foreignDraw } = SANTONG_TEXT_RULES[locale];
    expect(screenTexts.filter(({ text }) => foreignDraw.some((pattern) => pattern.test(text)))).toEqual([]);
  });

  it("소개마다 한국의 산통임을 밝힌다", () => {
    const { draw, shared } = copy;
    for (const text of [draw.documentTitle, draw.intro, draw.lead, shared.tryHint, shared.description(gradeName)]) {
      expect(text).toContain(expected.korea);
      expect(text).toContain(expected.santong);
    }
  });

  it("다시 차는 때를 한국 시간과 그 나라 시간으로 적고 날짜를 그 언어 꼴로 쓴다", () => {
    for (const text of [copy.draw.exhausted, copy.slipResult.nextDrawNote]) {
      expect(text).toContain(expected.korea);
      expect(text).toContain(expected.midnight);
    }
    expect(copy.draw.remaining(3)).toContain("3");
    expect(copy.pastSlipLine("2026-12-01")).toContain(expected.pastSlip);
    expect(copy.drawDate("2027-01-31")).toContain(expected.drawDate);
  });

  it("주소 앞에 언어가 붙는다", () => {
    expect([omikujiPath(locale), omikujiResultPath("2026-12-01", 2, locale), omikujiSharePath("abc", locale)]).toEqual([
      `/${locale}/santong`,
      `/${locale}/santong/result/2026-12-01/2`,
      `/${locale}/santong/s/abc`,
    ]);
  });

  it("등급마다 그 언어 그림과 초대 그림이 1200x630 PNG 로 있다", () => {
    for (const path of [omikujiInvitePreviewPath(locale), ...OMIKUJI_SLIP_GRADES.map((grade) => omikujiGradePreviewPath(grade, locale))]) {
      const file = webFile(`public${path}`);
      expect(path).toContain(`/${locale}-v2/`);
      expect(existsSync(file), path).toBe(true);
      const png = readFileSync(file);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([OMIKUJI_GRADE_PREVIEW_SIZE.width, OMIKUJI_GRADE_PREVIEW_SIZE.height]);
    }
  });

  it("공유 그림에 쓰는 글자가 카드 글꼴에 모두 있다", () => {
    const covered = coveredCodes(readFileSync(webFile(`scripts/omikuji-grade-preview/${expected.font}`)));
    const { heading, brand, invite, cta } = foreign.image;
    const names = OMIKUJI_SLIP_GRADES.map((grade) => pack.grades[grade].name.value);
    expect([...new Set([heading, brand, cta, ...invite, ...names].join(""))].filter((char) => !covered.has(char.codePointAt(0)!))).toEqual([]);
  });

  it("저장 그림에 쓰는 글이 모두 그 언어다", () => {
    const { grades, poems, items, lines } = pack;
    const spec = buildSlipShareImageSpec(
      {
        grade: "daikichi",
        gradeName: grades.daikichi.name.value,
        gradeHanja: "",
        poem: poems.daikichi[0]!.lines,
        items: [{ item: "wish", label: items.wish.name.value, line: lines.daikichi.wish[0]!, uxKey: "wish" }],
      },
      copy.slipFrame,
      locale,
    );
    const { heading, brand } = foreign.image;
    expect(spec.slip).toMatchObject({ heading, brand, address: `crossfate.app/${locale}/santong`, locale });
    const shown = [spec.gradeName, ...spec.sijo, spec.readingSummary, withoutAddress(spec.footer), spec.slip?.itemLabel ?? "", spec.slip?.itemLine ?? "", heading];
    expect(shown.filter((text) => text === "" || !expected.script.test(text.replace(/CROSSFATE/g, "")))).toEqual([]);
  });

  it("시 한 줄이 폭 360 화면의 한 줄에 든다", () => {
    const long = Object.values(pack.poems).flat().flatMap((poem) => [...poem.lines]).filter((line) => width(line) > expected.verse);
    expect(long).toEqual([]);
  });

  it("저장 그림의 줄을 낱말에서 끊고 닫는 부호와 붙는 부호를 줄 머리에 두지 않는다", () => {
    for (const line of Object.values(pack.lines).flatMap((byItem) => Object.values(byItem).flat())) {
      const units = lineBreakUnits(line, locale);
      expect(units.join("")).toBe(line);
      expect(Math.max(...units.map(width)), line).toBeLessThanOrEqual(expected.unit);
      expect(units.filter((unit) => /^[\p{M}\p{Pe}\p{Pf}\u3001\u3002\uff0c\u0e46,.]/u.test(unit)), line).toEqual([]);
    }
  });
});

describe("등급 이름의 줄 나눔", () => {
  it("베트남어는 두 음절씩, 다른 언어는 낱말마다 한 줄이다", () => {
    expect(gradeNameLines("Trước hung sau cát", "vi")).toEqual(["Trước hung", "sau cát"]);
    expect(gradeNameLines("Hung", "vi")).toEqual(["Hung"]);
    expect(gradeNameLines("Great fortune", "en")).toEqual(["Great", "fortune"]);
  });
});
