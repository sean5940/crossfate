import { describe, expect, it } from "vitest";

import { BRANCHES, findSinsal, SINSAL_IDS, STEMS, type Pillar, type SinsalPillars } from "@crossfate/engines/sinsal";

import { CARD_ID, CARD_SLUGS } from "../cards";
import { cardLine, isHeld, verdictNote, verdictWords, wayLines } from "../explain";
import { letterLine, litRows, ruleTableOf, signRow, TRIAD_NAMES } from "../rule-table";
import { josa } from "../words";

const ganji = (index: number): Pillar => ({ stem: STEMS[index % 10]!, branch: BRANCHES[index % 12]! });
const pillarsOf = (year: number, month: number, day: number, hour: number | null): SinsalPillars => ({
  year: ganji(year),
  month: ganji(month),
  day: ganji(day),
  hour: hour === null ? null : ganji(hour),
});
/** 육십갑자를 서로 다른 걸음으로 돌아 글자 조합을 고루 훑는다. */
const charts = Array.from({ length: 1200 }, (_, i) => pillarsOf(i % 60, (i * 7 + 3) % 60, (i * 11 + Math.floor(i / 60)) % 60, i % 9 === 0 ? null : (i * 13 + 5) % 60));

/** 받침과 어긋난 조사와 빈 값을 찾는다. */
const BROKEN = /undefined|null|NaN|\s{2,}|[갑을병정경신임인진술](?:를|는|가|와|라 |예요)|[무기계자묘사오미유해](?:을 |은 |이 |과 |이라 |이에요)/;

describe("결과를 말로 옮긴다", () => {
  it("모든 조합에서 조사가 맞고 빈 값이 없다", () => {
    for (const pillars of charts) {
      const { results } = findSinsal(pillars);
      for (const slug of CARD_SLUGS) {
        const result = results[CARD_ID[slug]];
        for (const { name, text } of wayLines(result, pillars)) {
          expect(name).not.toMatch(/undefined|null/);
          expect(text, `${slug}: ${text}`).not.toMatch(BROKEN);
        }
        expect(`${verdictWords(result)} ${verdictNote(result) ?? ""}`).not.toMatch(/undefined|null/);
      }
      for (const id of SINSAL_IDS) expect(cardLine(results[id], pillars), id).toMatch(/^[^,].*[가-힣]$/);
    }
  });

  it("갈리는 답은 있음과 없음을 나란히 보이고 크게 말하는 답과 어긋나지 않는다", () => {
    for (const pillars of charts) {
      const { results } = findSinsal(pillars);
      for (const slug of CARD_SLUGS) {
        const result = results[CARD_ID[slug]];
        const found = wayLines(result, pillars).map((line) => line.found);
        if (result.verdict === "split") expect(new Set(found).size, slug).toBe(2);
        if (result.verdict === "yes") expect(found[0], slug).toBe(true);
        if (result.verdict === "no") expect(found[0], slug).toBe(false);
      }
    }
  });

  it("든 패가 하나도 없는 사람도 답을 받는다", () => {
    expect(charts.some((pillars) => CARD_SLUGS.every((slug) => !isHeld(findSinsal(pillars).results[CARD_ID[slug]])))).toBe(true);
  });

  it("받침을 보고 조사를 고른다", () => {
    expect(josa("도화살", "이")).toBe("도화살이");
    expect(josa("해", "과")).toBe("해와");
    expect(josa("경진", "이에요")).toBe("경진이에요");
    expect(josa("자", "이라")).toBe("자라");
  });
});

describe("규칙 표", () => {
  it.each(CARD_SLUGS)("%s: 칸 수가 머리와 같고 줄 이름이 겹치지 않는다", (slug) => {
    const table = ruleTableOf(slug, "이름");
    expect(new Set(table.rows.map(({ key }) => key)).size).toBe(table.rows.length);
    for (const { cells } of table.rows) {
      expect(cells).toHaveLength(table.head.length);
      expect(cells.join()).not.toContain("undefined");
    }
  });

  it("도화와 역마와 화개와 반안의 네 글자가 옛 표와 같다", () => {
    expect(TRIAD_NAMES).toEqual(["원숭이·쥐·용", "호랑이·말·개", "뱀·닭·소", "돼지·토끼·양"]);
    expect(signRow("dohwa")).toEqual(["유", "묘", "오", "자"]);
    expect(signRow("yeokma")).toEqual(["인", "지지 신", "해", "사"]);
    expect(signRow("hwagae")).toEqual(["진", "술", "축", "미"]);
    expect(signRow("banan")).toEqual(["축", "미", "술", "진"]);
  });

  it("서른두 이름 모두 찾는 글자가 적힌다", () => {
    for (const id of SINSAL_IDS) {
      const line = signRow(id).length > 0 ? signRow(id).join() : letterLine(id);
      expect(line.length, id).toBeGreaterThan(3);
      expect(line).not.toContain("undefined");
    }
  });

  it("내 줄은 표에 있는 줄만 켜고 있다고 답한 사람에게는 꼭 켜진다", () => {
    for (const pillars of charts.slice(0, 300)) {
      const { results } = findSinsal(pillars);
      for (const slug of CARD_SLUGS) {
        const keys = new Set(ruleTableOf(slug, "이름").rows.map(({ key }) => key));
        const lit = [...litRows(slug, pillars).keys()].filter((key) => keys.has(key));
        if (isHeld(results[CARD_ID[slug]])) expect(lit.length, slug).toBeGreaterThan(0);
      }
    }
  });
});
