// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  OMIKUJI_FORTUNE_ITEMS_V2,
  OMIKUJI_FORTUNE_ITEM_LABELS_V2,
  OMIKUJI_SLIP_GRADE_LABELS_V2,
  OMIKUJI_SLIP_POOL_KO_V2,
  validateOmikujiSlipsV2,
  type OmikujiFortuneItemV2,
  type OmikujiSlipPoolV2,
} from "@/content/omikuji/slips-v2.ko";
import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_SLIP_GRADES,
  OMIKUJI_SLIP_GRADE_LABELS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiSlipGrade,
} from "@/content/omikuji/slips.ko";
import { findFormalEndings } from "@/lib/copy/haeyo";

import { drawSlipOutcomeV2 } from "../draw";
import type { SlipRecord } from "../draw-store";
import type { RandomSource } from "../random";
import { slipContent, SlipContentError, slipItemUxKey } from "../slip-content";

type MutablePool = {
  lines: Record<OmikujiSlipGrade, Record<OmikujiFortuneItemV2, string[]>>;
  poems: Record<OmikujiSlipGrade, { no: number; chojang: string; jungjang: string; jongjang: string }[]>;
};

/** 원본을 깊게 복사해 한 곳만 고친 풀이다. */
function changed(edit: (pool: MutablePool) => void): OmikujiSlipPoolV2 {
  const pool = structuredClone(OMIKUJI_SLIP_POOL_KO_V2) as unknown as MutablePool;
  edit(pool);
  return pool;
}

const ALL_LINES = OMIKUJI_SLIP_GRADES.flatMap((grade) =>
  OMIKUJI_FORTUNE_ITEMS_V2.flatMap((item) => OMIKUJI_SLIP_POOL_KO_V2.lines[grade][item].map((line) => ({ where: `${grade}.${item}`, line }))),
);

describe("문구 2판 검사", () => {
  it("한국어 2판 풀에는 위반이 없고 줄이 300개 이상이다", () => {
    expect(validateOmikujiSlipsV2(OMIKUJI_SLIP_POOL_KO_V2)).toEqual([]);
    expect(ALL_LINES.length).toBeGreaterThanOrEqual(300);
  });

  it.each<[string, string, (pool: MutablePool) => void]>([
    ["두 줄뿐인 칸", "kichi.wish", (p) => void (p.lines.kichi.wish = p.lines.kichi.wish.slice(0, 2))],
    ["같은 줄이 둘인 칸", "kichi.wish", (p) => void p.lines.kichi.wish.push(p.lines.kichi.wish[0] ?? "")],
    ["빈 줄", "kichi.wish", (p) => void p.lines.kichi.wish.push(" ")],
    ["숨길 낱말", "「신사」", (p) => void p.lines.kichi.wish.push("신사에 들러 보세요.")],
    ["구설 금지 낱말", "「소송」", (p) => void p.lines.kichi.gossip.push("소송 이야기를 꺼내 보세요.")],
    ["이사 날짜", "kichi.move", (p) => void p.lines.kichi.move.push("3월에 옮겨 보세요.")],
    ["이사 방위", "「동쪽」", (p) => void p.lines.kichi.move.push("동쪽 집을 둘러보세요.")],
    ["흉 금지 낱말", "「불길」", (p) => void p.lines.shokyo.wish.push("불길한 날이에요.")],
    ["흉 문구의 가격", "shokyo.wish", (p) => void p.lines.shokyo.wish.push("3,000 원을 준비해 보세요.")],
    ["건강 금지 낱말", "「진료」", (p) => void p.lines.kichi.health.push("진료를 받아 보세요.")],
    ["두 편뿐인 시조", "kichi", (p) => void p.poems.kichi.pop()],
    ["흉 시조의 금지 낱말", "「재앙」", (p) => p.poems.kyo.forEach((poem) => void (poem.jungjang = "재앙이 온다 하네"))],
    ["차례가 어긋난 시조 번호", "kichi#1", (p) => p.poems.kichi.forEach((poem) => void (poem.no += 1))],
  ])("%s 을 넣으면 걸린다", (_rule, mark, edit) => {
    expect(validateOmikujiSlipsV2(changed(edit)).join("\n")).toContain(mark);
  });

  it("흉이 아닌 등급에는 흉 금지 낱말을 적용하지 않고 구설 금지 낱말은 구설 칸에만 적용한다", () => {
    const pool = changed((p) => {
      p.lines.kichi.wish.push("큰일을 마치고 쉬어 보세요.");
      p.lines.kichi.study.push("재판 기록을 읽어 보세요.");
    });
    expect(validateOmikujiSlipsV2(pool)).toEqual([]);
  });

  it("모든 줄이 해요체로 끝나고 연결어미 뒤 쉼표가 없다", () => {
    expect(ALL_LINES.filter(({ line }) => !line.endsWith("요.") || findFormalEndings(line).length > 0 || line.includes(","))).toEqual([]);
  });

  it("1판 문구를 그대로 옮긴 줄이 없고 2판 안에서도 같은 줄이 되풀이되지 않는다", () => {
    const first = new Set(OMIKUJI_SLIP_GRADES.flatMap((grade) => OMIKUJI_FORTUNE_ITEMS.flatMap((item) => [...OMIKUJI_SLIP_POOL_KO.lines[grade][item]])));
    expect(ALL_LINES.filter(({ line }) => first.has(line))).toEqual([]);
    expect(new Set(ALL_LINES.map(({ line }) => line)).size).toBe(ALL_LINES.length);
  });
});

describe("drawSlipOutcomeV2", () => {
  /** 정한 값을 차례로 내고 몇 번 불렸는지 센다. */
  function listed(values: readonly number[]): { random: RandomSource; used: () => number } {
    let at = 0;
    return { random: () => values[at++] ?? 0, used: () => at };
  }

  it("등급·막대·시조·그림·1판 항목 여덟·이사·구설 차례로 난수를 쓴다", () => {
    const source = listed([0, 16, 1, 1, 0, 1, 2, 0, 1, 2, 0, 1, 2, 1]);

    const outcome = drawSlipOutcomeV2(source.random);

    expect(outcome).toEqual({
      grade: "daikichi",
      stickNo: 17,
      poemNo: 2,
      artNo: 2,
      itemLines: [1, 2, 3, 1, 2, 3, 1, 2],
      copyEdition: 2,
      extraItemLines: [3, 2],
    });
    expect(source.used()).toBe(14);
  });

  it("줄 번호를 1판이 아니라 넘긴 2판 풀의 칸 길이로 고른다", () => {
    const pool = changed((p) => {
      p.lines.daikichi.move.push("더한 줄 하나예요.", "더한 줄 둘이에요.");
    });
    const outcome = drawSlipOutcomeV2(listed([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0]).random, pool);
    expect(outcome.extraItemLines).toEqual([5, 1]);
  });
});

const row = (overrides: Partial<SlipRecord> = {}): SlipRecord => ({
  drawId: "draw-1",
  requestKey: "request-1",
  drawToken: "c".repeat(32),
  kstDay: "2026-12-21",
  drawIndex: 1,
  issuedAt: "2026-12-21T01:00:00.000Z",
  grade: "hankichi",
  stickNo: 17,
  poemNo: 2,
  artNo: 1,
  itemLines: [1, 2, 3, 1, 2, 3, 1, 2],
  ...overrides,
});
const V2 = { copyEdition: 2 as const, extraItemLines: [3, 1] };

describe("판별 쪽지 보기", () => {
  it("2판 행은 열 항목을 2판 차례로 내고 저장한 1판 차례 번호를 항목 이름으로 찾는다", () => {
    const view = slipContent(row(V2));
    const lines = OMIKUJI_SLIP_POOL_KO_V2.lines.hankichi;

    expect([view.edition, view.gradeName, view.gradeHanja, view.stickLine]).toEqual([
      2,
      OMIKUJI_SLIP_GRADE_LABELS_V2.hankichi.ko,
      OMIKUJI_SLIP_GRADE_LABELS_V2.hankichi.hanja,
      "산가지 17번",
    ]);
    // 저장 차례는 wish·waiting·lost·travel·business·study·love·health 다.
    expect(view.items.map(({ item, line }) => [item, line])).toEqual([
      ["wish", lines.wish[0]],
      ["business", lines.business[1]],
      ["love", lines.love[0]],
      ["waiting", lines.waiting[1]],
      ["study", lines.study[2]],
      ["travel", lines.travel[0]],
      ["move", lines.move[2]],
      ["lost", lines.lost[2]],
      ["gossip", lines.gossip[0]],
      ["health", lines.health[1]],
    ]);
    expect(view.items.map(({ label }) => label)).toEqual(OMIKUJI_FORTUNE_ITEMS_V2.map((item) => OMIKUJI_FORTUNE_ITEM_LABELS_V2[item]));
    expect(view.items.map(({ item, uxKey }) => uxKey === slipItemUxKey(item))).toEqual(Array(10).fill(true));
  });

  it("판 칸이 없는 행은 1판 이름과 항목 여덟을 처음 글로 낸다", () => {
    const view = slipContent(row());
    const poem = OMIKUJI_SLIP_POOL_KO.poems.hankichi[1];

    expect([view.edition, view.gradeName, view.gradeHanja]).toEqual([
      1,
      OMIKUJI_SLIP_GRADE_LABELS.hankichi.ko,
      OMIKUJI_SLIP_GRADE_LABELS.hankichi.hanja,
    ]);
    expect(view.poem).toEqual([poem?.chojang, poem?.jungjang, poem?.jongjang]);
    expect(view.items.map(({ item }) => item)).toEqual([...OMIKUJI_FORTUNE_ITEMS]);
    expect(view.items[1]?.line).toBe(OMIKUJI_SLIP_POOL_KO.lines.hankichi.waiting[1]);
  });

  it.each<[string, Partial<SlipRecord>]>([
    ["1판 시조 번호", { poemNo: 99 }],
    ["그림 번호", { artNo: 99 }],
    ["1판 줄 번호", { itemLines: [1, 2, 3, 1, 2, 3, 1, 99] }],
    ["1판 줄 개수", { itemLines: [1, 2, 3] }],
    ["2판 시조 번호", { ...V2, poemNo: 0 }],
    ["2판 더한 줄 번호", { ...V2, extraItemLines: [99, 1] }],
    ["2판 더한 줄 개수", { ...V2, extraItemLines: [1] }],
    ["2판인데 더한 칸 없음", { copyEdition: 2 }],
  ])("%s 이 풀 밖이면 SlipContentError 를 던진다", (_name, overrides) => {
    expect(() => slipContent(row(overrides))).toThrow(SlipContentError);
  });

  it("이사·구설 줄만 이번 증분 표지를 쓰고 나머지 여덟은 앞 증분 표지를 쓴다", () => {
    expect([slipItemUxKey("move"), slipItemUxKey("gossip"), slipItemUxKey("wish")]).toEqual([
      "ux.epic_20261220_i2.02.item_move",
      "ux.epic_20261220_i2.02.item_gossip",
      "ux.epic_20261220.02.item_wish",
    ]);
  });
});
