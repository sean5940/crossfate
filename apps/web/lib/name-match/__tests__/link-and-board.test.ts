/** 빈 칸 주소와 판의 자리, 저장 그림에 놓는 글을 본다. */
import { matchNames, matchStrokes, nameStrokes } from "@crossfate/engines/name-match";
import { describe, expect, it } from "vitest";

import { nameMatchCopy } from "@/content/name-match";
import { NAME_MATCH_LOCALES } from "@/i18n/name-match-locales";

import { layBoard, screenBoardSize } from "../board";
import { withEul, withGwa } from "../josa";
import { blankUrl, readStrokes, SENT_ATTR, SENT_SCRIPT } from "../link";
import { namePicture, PICTURE_HEIGHT, PICTURE_WIDTH, type PictureContent } from "../picture";
import { bandOf, cellsOf, fill, jamoText, personOf } from "../words";

const PAGE = "https://crossfate.app/name-match";
const PAIRS = [["하늘", "윤"], ["토끼", "공주"], ["김하늘", "박도윤"], ["이몽룡", "성춘향"], ["남궁뾰쪽한별", "선우꽃님이랑"], ["이", "뾰쪽한별이랑"], ["뷁뷁뷁뷁뷁뷁", "이"]] as const;

describe("빈 칸 주소", () => {
  it("내 획수만 싣고 읽으면 같은 값이다", () => {
    const url = blankUrl(PAGE, nameStrokes("김하늘"));
    expect(url).toBe(`${PAGE}?utm_source=name_share&utm_medium=share#7.5.8`);
    for (const strokes of [[2], [22], [7, 5, 8], [2, 10, 19, 20, 21, 22]]) expect(readStrokes(new URL(blankUrl(PAGE, strokes)).hash)).toEqual(strokes);
  });

  it("벗어난 꼴은 보통 첫 화면을 연다", () => {
    for (const hash of ["", "#", "#0.5", "#1.5", "#23.4", "#07.5", "#a.b", "#5.", "#.5", "#2.3.4.5.6.7.8", "#1.2.3.4.5.6.7", "#cf-lr=ko", "#7.5.8&x"]) {
      expect(readStrokes(hash), hash).toBeNull();
    }
  });

  it("그리기 전에 도는 스크립트가 같은 꼴에만 표시를 단다", () => {
    for (const [hash, marked] of [["#7.5.8", true], ["", false], ["#23", false], ["#cf-lr=ko", false]] as const) {
      const set: string[] = [];
      const page = { currentScript: { parentElement: { setAttribute: (name: string) => set.push(name) } } };
      new Function("location", "document", SENT_SCRIPT)({ hash }, page);
      expect(set, hash).toEqual(marked ? [SENT_ATTR] : []);
    }
  });
});

describe("판의 자리", () => {
  const lay = (a: string, b: string) => {
    const cells = cellsOf(personOf(a), personOf(b));
    return layBoard(cells, matchStrokes(nameStrokes(a), nameStrokes(b)).rows.slice(1), screenBoardSize(cells.length));
  };

  it("첫 줄의 폭이 획수를 따르고 아랫줄은 위 칸의 가운데에서 시작한다", () => {
    const { rows } = lay("이몽룡", "성춘향");
    expect(rows[0]!.map(({ width }) => Math.round(width))).toEqual([38, 53, 62, 67, 72, 62]);
    for (const [at, piece] of rows[1]!.entries()) {
      const above = rows[0]![at]!;
      expect(piece.x).toBeCloseTo(above.x + above.width / 2, 0);
    }
  });

  it("어느 짝이든 조각이 판을 벗어나거나 서로 겹치지 않고 양옆에 글자리가 남는다", () => {
    for (const [a, b] of PAIRS.flatMap(([x, y]) => [[x, y], [y, x]] as const)) {
      const { rows, sides, width, height } = lay(a, b);
      for (const row of rows) {
        for (const [at, piece] of row.entries()) {
          expect(piece.width).toBeGreaterThan(0);
          expect(piece.x + piece.width).toBeLessThanOrEqual(width - 1.9);
          expect(piece.y + piece.height).toBeLessThanOrEqual(height);
          for (const value of [piece.x, piece.width]) expect(value).toBe(Math.round(value * 10) / 10);
          const next = row[at + 1];
          if (next) expect(next.x).toBeCloseTo(piece.x + piece.width, 5);
        }
      }
      for (const side of sides) expect(side.width, `${a} ${b}`).toBeGreaterThanOrEqual(68);
      for (const hero of rows.at(-1)!) expect(hero.width).toBe(72);
    }
  });

  it("아직 셀 수 없으면 두 칸이 남을 때까지 빈 줄을 놓는다", () => {
    const { rows } = layBoard([7, null, 5, null].map((strokes, at) => ({ side: at % 2 === 0 ? 0 : 1, strokes, letter: null }) as const), null, screenBoardSize(4));
    expect(rows.map((row) => row.map(({ value }) => value))).toEqual([[7, null, 5, null], [null, null, null], [null, null]]);
  });
});

describe("저장 그림", () => {
  const content = (a: string, b: string): PictureContent => {
    const { rows } = matchStrokes(nameStrokes(a), nameStrokes(b));
    return { title: `${a} × ${b}`, cells: cellsOf(personOf(a), personOf(b)), rows, left: [`${a} 먼저`], right: [`${b} 먼저`, "29%"], line: "공책 귀퉁이를 접어 두게 돼요.", sum: "7과 8을 더하면 15, 끝자리 5를 적어요.", play: "재미로 하는 놀이예요", address: "crossfate.app/name-match" };
  };

  it("세 칸부터 열두 칸까지 모든 것이 그림 안에 있고 판이 아래 글을 덮지 않는다", () => {
    for (const [a, b] of PAIRS) {
      const { cloths, texts } = namePicture(content(a, b));
      for (const { x, y, width, height } of cloths) {
        expect(x).toBeGreaterThanOrEqual(60);
        expect(x + width).toBeLessThanOrEqual(PICTURE_WIDTH - 60);
        expect(y).toBeGreaterThanOrEqual(240);
        expect(y + height).toBeLessThanOrEqual(1035);
      }
      for (const { y, size } of texts) {
        expect(y).toBeLessThan(PICTURE_HEIGHT);
        expect(size).toBeGreaterThanOrEqual(18);
      }
    }
  });

  it("이름을 가리면 글자와 제목이 사라지고 획수만 남는다", () => {
    const shown = content("김하늘", "박도윤");
    const { texts } = namePicture({ ...shown, title: null, cells: shown.cells.map((cell) => ({ ...cell, letter: null })), left: ["먼저 쓴 이름"], right: ["나중 쓴 이름", "29%"] });
    const all = texts.map(({ text }) => text).join(" ");
    expect(all).not.toMatch(/김|하늘|박|도윤/);
    expect(texts.slice(0, 6).map(({ text }) => text)).toEqual(["7", "8", "5", "5", "8", "6"]);
  });
});

describe("글", () => {
  it("숫자 뒤의 조사가 읽는 소리를 따른다", () => {
    expect([7, 8, 2, 5, 10, 20, 14].map(withGwa)).toEqual(["7과", "8과", "2와", "5와", "10과", "20과", "14와"]);
    expect([0, 1, 3, 4, 6, 9].map(withEul)).toEqual(["0을", "1을", "3을", "4를", "6을", "9를"]);
  });

  it("낱자마다의 획수를 적는다", () => {
    expect(jamoText("김")).toBe("ㄱ2 ㅣ1 ㅁ4");
    expect(fill("{name} 먼저 {percent}%", { name: "김하늘", percent: 76 })).toBe("김하늘 먼저 76%");
  });

  it.each(NAME_MATCH_LOCALES)("%s: 0부터 100까지 문장이 하나씩 있고 놀림받는 장면이 없다", (locale) => {
    const { lines } = nameMatchCopy(locale).result;
    expect(new Set(lines).size).toBe(11);
    for (let percent = 0; percent <= 100; percent += 1) expect(lines[bandOf(percent)]).toBeTruthy();
    expect(lines.join(" ")).not.toMatch(/웃었|소문|놀릴|반에서|모자라|천생연분/);
  });

  it("한국어 글에 적은 점수가 셈과 같다", () => {
    const text = JSON.stringify(nameMatchCopy("ko"));
    const of = (a: string, b: string, way?: "line" | "brush") => matchNames(a, b, way ?? "line");
    expect(text).toContain(`이몽룡과 성춘향은 ${of("이몽룡", "성춘향")}%예요. 방자와는 ${of("이몽룡", "방자")}%가 나와요.`);
    const four = [of("이몽룡", "성춘향"), of("성춘향", "이몽룡"), of("이몽룡", "성춘향", "brush"), of("성춘향", "이몽룡", "brush")].sort((a, b) => a - b);
    expect(text).toContain(`${four.join("%, ")}%가 나와요`);
    expect(text).toContain(`선으로 세면 이몽룡은 방자와 ${of("이몽룡", "방자")}%, 성춘향과 ${of("이몽룡", "성춘향")}%예요. 붓으로 세면 성춘향과 ${of("이몽룡", "성춘향", "brush")}%, 방자와 ${of("이몽룡", "방자", "brush")}%예요.`);
    expect(text).toContain(`하늘과 하늘은 ${of("하늘", "하늘")}%예요`);
    expect(of("토끼", "공주")).toBe(100);
    expect(nameStrokes("이몽룡").flatMap((stroke, at) => [stroke, nameStrokes("성춘향")[at]]).join("·")).toBe("2·5·7·8·9·7");
  });
});
