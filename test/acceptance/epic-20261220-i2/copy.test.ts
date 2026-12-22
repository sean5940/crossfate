// @vitest-environment node
/**
 * 문구 묶음 인수 시험(TC-003·004·007·012·013)이다. 화면을 띄우지 않고 내용 모듈만 본다.
 * 기대값은 `support/expected.ts` 의 글자 표다.
 */
import { createHash } from "node:crypto";

import { expect, it } from "vitest";

import { OMIKUJI_KO_VISIBLE_STRING_KEYS, stickFaceLabel, stickNumberLabel } from "@/components/omikuji/copy";
import {
  OMIKUJI_FORTUNE_ITEM_LABELS,
  OMIKUJI_SLIP_GRADES,
  OMIKUJI_SLIP_GRADE_LABELS,
  OMIKUJI_SLIP_GRADE_WEIGHTS,
  OMIKUJI_SLIP_POOL_KO,
  validateOmikujiSlips,
} from "@/content/omikuji/slips.ko";
import {
  GUSEOL_FORBIDDEN_TERMS,
  HEALTH_FORBIDDEN_TERMS_V2,
  MOVE_FORBIDDEN_PATTERNS,
  MOVE_FORBIDDEN_TERMS,
  OMIKUJI_EXTRA_ITEMS_V2,
  OMIKUJI_FORTUNE_ITEMS_V2,
  OMIKUJI_FORTUNE_ITEM_LABELS_V2,
  OMIKUJI_HIDDEN_TERMS,
  OMIKUJI_SLIP_GRADE_LABELS_V2,
  OMIKUJI_SLIP_POOL_KO_V2,
  validateOmikujiSlipsV2,
  type OmikujiSlipPoolV2,
} from "@/content/omikuji/slips-v2.ko";
import { slipItemUxKey } from "@/server/omikuji/slip-content";
import { resolveOmikujiKoString } from "@/test-support/omikuji-ko-strings";

import {
  EXTRA_ITEMS,
  GOSSIP_TERMS,
  GRADES,
  HEALTH_TERMS,
  HIDDEN_TERMS,
  HYUNG_GRADES,
  HYUNG_TERMS,
  ITEMS_V1,
  ITEMS_V2,
  JAPANESE_NUMBER_MARKS,
  MOVING_DATE,
  MOVING_TERMS,
  PRICE,
  stickLabel,
  termsIn,
  type Grade,
  type ItemV2,
} from "./support/expected";

/** 글 묶음에서 숨길 낱말이 든 자리다. */
function hiddenIn(values: ReadonlyMap<string, string>): string[] {
  return [...values].flatMap(([key, value]) => termsIn(value, HIDDEN_TERMS).map((term) => `${key}: ${term}`));
}

it("TC-epic-20261220-i2-003 ko 뽑기 문자열 묶음 전체에 숨길 낱말이 0개다", () => {
  const keys = [...OMIKUJI_KO_VISIBLE_STRING_KEYS];
  const values = new Map<string, string>();
  const missing: string[] = [];
  for (const key of keys) {
    const value = resolveOmikujiKoString(key);
    if (value === undefined || value === "") missing.push(key);
    else values.set(key, value);
  }

  expect([...OMIKUJI_HIDDEN_TERMS].sort()).toEqual([...HIDDEN_TERMS].sort());
  expect(keys.length, "화면에 보이는 문자열 키 목록이 비었다").toBeGreaterThan(0);
  expect(missing, "값이 없는 키").toEqual([]);
  expect(hiddenIn(values)).toEqual([]);

  // 양성 대조: 값 하나에 숨길 낱말을 넣으면 같은 검사가 그 자리를 찾는다.
  const first = keys[0] ?? "";
  for (const term of HIDDEN_TERMS) {
    const broken = new Map(values).set(first, `${values.get(first)} ${term}`);
    expect(hiddenIn(broken)).toEqual([`${first}: ${term}`]);
  }
});

it("TC-epic-20261220-i2-004 산가지 번호 표기가 1번부터 100번까지 「산가지 N번」 꼴이고 일본식 표기가 없다", () => {
  const numbers = Array.from({ length: 100 }, (_, i) => i + 1);
  const labels = numbers.map((n) => stickNumberLabel(n));
  const faces = numbers.map((n) => stickFaceLabel(n));

  expect(labels).toEqual(numbers.map(stickLabel));
  expect(faces).toEqual(numbers.map(String));
  expect([...labels, ...faces].filter((text) => JAPANESE_NUMBER_MARKS.test(text))).toEqual([]);
});

it("TC-epic-20261220-i2-007 등급 이벤트 값·확률은 그대로이고 2판 등급 이름·항목 차례가 PRD 표와 같다", () => {
  expect([...OMIKUJI_SLIP_GRADES]).toEqual(GRADES.map((row) => row.grade));
  expect(OMIKUJI_SLIP_GRADE_WEIGHTS).toEqual(Object.fromEntries(GRADES.map((row) => [row.grade, row.weight])));
  expect(Object.values(OMIKUJI_SLIP_GRADE_WEIGHTS).reduce((sum, weight) => sum + weight, 0)).toBe(10000);

  expect([...OMIKUJI_FORTUNE_ITEMS_V2]).toEqual(ITEMS_V2.map((row) => row.item));
  expect([...OMIKUJI_EXTRA_ITEMS_V2]).toEqual([...EXTRA_ITEMS]);

  expect(OMIKUJI_SLIP_GRADE_LABELS_V2).toEqual(Object.fromEntries(GRADES.map((row) => [row.grade, row.v2])));
  expect(OMIKUJI_FORTUNE_ITEM_LABELS_V2).toEqual(Object.fromEntries(ITEMS_V2.map((row) => [row.item, row.label])));
  expect(ITEMS_V2.map((row) => slipItemUxKey(row.item))).toEqual(ITEMS_V2.map((row) => row.key));
});

/** 한 칸의 줄만 바꾼 풀 사본이다. */
function withCell(grade: Grade, item: ItemV2, change: (lines: readonly string[]) => readonly string[]): OmikujiSlipPoolV2 {
  const pool = structuredClone(OMIKUJI_SLIP_POOL_KO_V2) as OmikujiSlipPoolV2;
  pool.lines[grade][item] = change(pool.lines[grade][item]);
  return pool;
}

/** 한 칸의 첫 줄 끝에 낱말을 붙인 풀 사본이다. */
function withWord(grade: Grade, item: ItemV2, word: string): OmikujiSlipPoolV2 {
  return withCell(grade, item, (lines) => [`${lines[0] ?? ""} ${word}`, ...lines.slice(1)]);
}

it("TC-epic-20261220-i2-012 2판 문구 판이 100칸마다 3줄 이상이고 구설·이사·흉·건강 기준표와 숨길 낱말 규칙을 지킨다", () => {
  const pool = OMIKUJI_SLIP_POOL_KO_V2;
  const cells = GRADES.flatMap(({ grade }) =>
    ITEMS_V2.map(({ item }) => ({ grade, item, lines: pool.lines[grade]?.[item] ?? [] })),
  );
  const poems = GRADES.map(({ grade }) => ({ grade, poems: pool.poems[grade] ?? [] }));
  const nameOf = (cell: { grade: string; item: string }) => `${cell.grade}.${cell.item}`;

  // 칸 수와 줄 수
  expect(cells).toHaveLength(100);
  expect(cells.filter((cell) => cell.lines.length < 3).map(nameOf), "3줄이 안 되는 칸").toEqual([]);
  expect(cells.filter((cell) => new Set(cell.lines).size !== cell.lines.length).map(nameOf), "같은 줄이 든 칸").toEqual([]);
  expect(cells.filter((cell) => cell.lines.some((line) => line.trim() === "")).map(nameOf), "빈 줄이 든 칸").toEqual([]);
  expect(poems.filter((row) => row.poems.length < 3).map((row) => row.grade), "시조가 3편이 안 되는 등급").toEqual([]);
  const poemLines = poems.flatMap(({ grade, poems: list }) =>
    list.flatMap((poem) => [poem.chojang, poem.jungjang, poem.jongjang].map((line) => ({ grade, where: `${grade} 시조 ${poem.no}`, line }))),
  );
  expect(poemLines.filter(({ line }) => typeof line !== "string" || line.trim() === ""), "빈 시조 줄").toEqual([]);

  // 금지 낱말
  const allLines = [
    ...cells.flatMap((cell) => cell.lines.map((line) => ({ grade: cell.grade, item: cell.item as string, where: nameOf(cell), line }))),
    ...poemLines.map((row) => ({ ...row, item: "poem" })),
  ];
  const violations = (rows: typeof allLines, terms: readonly string[], pattern?: RegExp) =>
    rows
      .filter(({ line }) => termsIn(line, terms).length > 0 || pattern?.test(line) === true)
      .map(({ where, line }) => `${where}: ${line}`);
  expect(violations(allLines, HIDDEN_TERMS), "숨길 낱말").toEqual([]);
  expect(violations(allLines.filter((row) => row.item === "gossip"), GOSSIP_TERMS), "구설 금지").toEqual([]);
  expect(violations(allLines.filter((row) => row.item === "move"), MOVING_TERMS, MOVING_DATE), "이사 금지").toEqual([]);
  expect(violations(allLines.filter((row) => HYUNG_GRADES.includes(row.grade)), HYUNG_TERMS, PRICE), "흉 금지").toEqual([]);
  expect(violations(allLines.filter((row) => row.item === "health"), HEALTH_TERMS), "건강 금지").toEqual([]);

  // 구현이 쓰는 금지표가 기대 낱말을 모두 담는다
  expect(GUSEOL_FORBIDDEN_TERMS).toEqual(expect.arrayContaining([...GOSSIP_TERMS]));
  expect(MOVE_FORBIDDEN_TERMS).toEqual(expect.arrayContaining([...MOVING_TERMS]));
  expect(HEALTH_FORBIDDEN_TERMS_V2).toEqual(expect.arrayContaining([...HEALTH_TERMS]));
  const caught = (text: string) => MOVE_FORBIDDEN_PATTERNS.some((pattern) => text.search(pattern) >= 0);
  expect(["3월", "15일", "한 달", "하루"].map(caught)).toEqual([true, true, false, false]);

  // 검사 함수: 원본은 깨끗하고 규칙마다 하나씩 깨뜨린 사본은 걸린다
  expect(validateOmikujiSlipsV2(pool)).toEqual([]);
  const broken: Record<string, OmikujiSlipPoolV2> = {
    "한 칸이 2줄": withCell("kichi", "wish", (lines) => lines.slice(0, 2)),
    "한 칸에 같은 줄 둘": withCell("kichi", "wish", (lines) => [lines[0] ?? "", lines[0] ?? "", ...lines.slice(1)]),
    "숨길 낱말": withWord("kichi", "wish", "신사"),
    "구설 금지": withWord("kichi", "gossip", "소송"),
    "이사 날짜": withWord("kichi", "move", "3월"),
    "흉 금지": withWord("shokyo", "wish", "불길"),
    "건강 금지": withWord("kichi", "health", "진료"),
  };
  const missed = Object.entries(broken)
    .filter(([, copy]) => validateOmikujiSlipsV2(copy).length === 0)
    .map(([rule]) => rule);
  expect(missed, "검사 함수가 놓친 규칙").toEqual([]);
});

/** 객체 키를 정렬한 JSON 이다. 배열 차례는 뜻이 있어 그대로 둔다. */
function sortedJson(value: unknown): string {
  return JSON.stringify(value, (_, inner: unknown) =>
    typeof inner === "object" && inner !== null && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => (a < b ? -1 : 1)))
      : inner,
  );
}

/** 이 증분 시작 커밋의 1판 지문이다. 1판은 이미 발급한 쪽지가 읽으므로 이 값을 바꾸지 않는다. */
const EDITION_1_SHA256 = "65ab7c8c6e6f768ce1cd1d1829f196e7820a4e7bdeee870e4dd94ccc5c3e39fb";

it("TC-epic-20261220-i2-013 1판 문구 판이 배포 전과 같고 1판 검사가 그대로 통과한다", () => {
  // 그림 대체 글은 고쳐도 되는 값이라 지문에 넣지 않는다.
  const fingerprint = createHash("sha256")
    .update(
      sortedJson({
        grades: OMIKUJI_SLIP_GRADE_LABELS,
        items: OMIKUJI_FORTUNE_ITEM_LABELS,
        lines: OMIKUJI_SLIP_POOL_KO.lines,
        poems: OMIKUJI_SLIP_POOL_KO.poems,
      }),
    )
    .digest("hex");

  expect(fingerprint).toBe(EDITION_1_SHA256);
  expect([
    OMIKUJI_SLIP_GRADE_LABELS.hankichi.ko,
    OMIKUJI_SLIP_GRADE_LABELS.suekichi.ko,
    OMIKUJI_SLIP_GRADE_LABELS.sueshokichi.ko,
  ]).toEqual(["반길", "말길", "말소길"]);
  expect(OMIKUJI_FORTUNE_ITEM_LABELS).toEqual(Object.fromEntries(ITEMS_V1.map((row) => [row.item, row.label])));
  expect(validateOmikujiSlips(OMIKUJI_SLIP_POOL_KO)).toEqual([]);
});
