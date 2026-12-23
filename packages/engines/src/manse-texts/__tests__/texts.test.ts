// @vitest-environment node
import { describe, expect, it } from "vitest";

import { TEN_GOD_LABEL_KO } from "../../iljin/daily";
import { STEMS, stemElement, stemPolarity } from "../../saju/ganzhi";
import { tenGod } from "../../saju/tenGods";
import { TAEKIL_RULES, type TaekilPurpose } from "../../taekil/pick";
import {
  DAILY_TEXTS,
  MANSE_RULES_TEXT,
  MANSE_RULE_LINES,
  TAEKIL_REASON_TEMPLATES,
  TAEKIL_RULES_TEXT,
  listAllTextTemplates,
  taekilRuleLines,
} from "../index";

const CELLS = STEMS.flatMap((dayMaster) =>
  STEMS.map((stem) => ({
    dayMaster,
    stem,
    text: DAILY_TEXTS[dayMaster][stem],
    label:
      TEN_GOD_LABEL_KO[
        tenGod(stemElement(dayMaster), stemPolarity(dayMaster), stemElement(stem), stemPolarity(stem))
      ],
  })),
);
const PURPOSES = Object.keys(TAEKIL_RULES) as TaekilPurpose[];

describe("하루 글", () => {
  // 글을 옆 칸에 잘못 넣으면 화면의 십신 이름과 글이 서로 다른 말을 한다.
  it("100칸마다 그 조합의 십신 이름만 담는다", () => {
    expect(CELLS).toHaveLength(100);
    const labels = Object.values(TEN_GOD_LABEL_KO);
    const wrong = CELLS.filter(
      ({ text, label }) => labels.filter((name) => text.includes(name)).join() !== label,
    );
    expect(wrong).toEqual([]);
  });

  it("같은 글을 두 칸에 쓰지 않는다", () => {
    expect(new Set(CELLS.map(({ text }) => text)).size).toBe(100);
  });
});

describe("택일 글", () => {
  it("까닭 글은 목적마다 고르는 십신에 빠짐없이 있고 그 이름을 담는다", () => {
    for (const purpose of PURPOSES) {
      const templates = TAEKIL_REASON_TEMPLATES[purpose];
      expect(Object.keys(templates).sort(), purpose).toEqual([...TAEKIL_RULES[purpose].favored].sort());
      for (const [name, { sonFree, plain }] of Object.entries(templates)) {
        expect(sonFree, `${purpose} ${name}`).toContain(name);
        expect(sonFree, `${purpose} ${name}`).toContain("손 없는 날");
        expect(plain, `${purpose} ${name}`).toContain(name);
        expect(plain, `${purpose} ${name}`).not.toContain("손 없는 날");
      }
    }
  });

  // 규칙 글이 실제 고르는 표와 어긋나면 틀린 안내가 나간다.
  it("규칙 글은 목적마다 고르는 십신을 표와 같은 차례로 적는다", () => {
    const written = [...TAEKIL_RULES_TEXT.matchAll(/(이사|혼인|개업|계약)[은는] ([가-힣·]+)/g)].map(
      ([, name, gods]) => [name, gods?.replace(/의$/, "")],
    );
    const names = { move: "이사", marriage: "혼인", opening: "개업", contract: "계약" };
    expect(written).toEqual(PURPOSES.map((purpose) => [names[purpose], TAEKIL_RULES[purpose].favored.join("·")]));
  });
});

describe("화면이 한 줄씩 그리는 규칙", () => {
  it("만세력은 서머타임·경도·야자시 세 줄이고 이으면 규칙 글이 된다", () => {
    expect(MANSE_RULE_LINES.map(({ key }) => key)).toEqual(["dst", "longitude", "midnight"]);
    expect(MANSE_RULE_LINES.map(({ text }) => text).join(" ")).toBe(MANSE_RULES_TEXT);
    const [dst, longitude, midnight] = MANSE_RULE_LINES.map(({ text }) => text);
    expect(dst).toContain("서머타임");
    expect(longitude).toContain("경도");
    expect(midnight).toContain("야자시");
  });

  it.each(PURPOSES)("택일 %s 의 세 줄이 모두 규칙 글에 있고 제 목적의 십신을 적는다", (purpose) => {
    const lines = taekilRuleLines(purpose);
    expect(lines.map(({ key }) => key)).toEqual(["son", "purpose", "scope"]);
    for (const { text } of lines) expect(TAEKIL_RULES_TEXT).toContain(text);
    expect(lines[1]?.text).toContain(TAEKIL_RULES[purpose].favored.join("·"));
  });
});

describe("글 전체 목록", () => {
  it("연결어미 뒤에 쉼표를 찍지 않는다", () => {
    const all = listAllTextTemplates();
    expect(all).toHaveLength(100 + 26 + 3);
    expect(all.filter((text) => /(다가|는데|지만|면서|어서|아서|니까|고), /.test(text))).toEqual([]);
  });
});
