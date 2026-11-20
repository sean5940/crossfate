// @vitest-environment node
/**
 * TC-epic-20261116-i2-004(integration): 운영 반응 집계가 세부형 코드·항목 키별 맞다·아니다 건수와 비율을 손으로 센 값과 같게 내고
 * 읽는 칸이 셋이며 아무것도 쓰지 않는다.
 *
 * 반응 행은 시험 안에 손으로 적는다. 기대값은 손으로 센 숫자 표(리터럴)다. 비율은 시험이 다시 계산하지 않는다.
 * 집계 칸 이름은 스텁(`subtype-tally.ts`)이 정한 `variant`·`items`·`unclassified` 를 따른다.
 * 스텁에서도 assertion 으로 실패하게, 아직 없는 동작(`--by-subtype`)을 부르는 호출은 던져도 결과 값으로 바꿔 견준다.
 */

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const FROM_TEXT = "2026-11-02T00:00:00+09:00";
const TO_TEXT = "2026-11-09T00:00:00+09:00";
const IN_PERIOD = new Date("2026-11-03T10:00:00+09:00");

interface Row {
  resultId: string;
  itemKey: string;
  value: "yes" | "no";
  reactedAt: Date;
}

const WRITE_SQL = /^\s*(insert|update|delete|replace|create|drop|alter|pragma\s+\w+\s*=)/i;

describe("세부형별 반응 집계", () => {
  it("TC-epic-20261116-i2-004 운영 반응 집계가 세부형 코드·항목 키별 맞다·아니다 건수와 비율을 손으로 센 값과 같게 내고 읽는 칸이 셋이며 아무것도 쓰지 않는다", async () => {
    const { SUBTYPE_SENTENCE_CODES, SUBTYPE_SYSTEM } = await import("@/server/result-view/subtypes");
    const { itemKeyOf } = await import("@/server/result-view/reaction-items");
    const { parsePeriod } = await import("@/server/metrics/period");
    const { tallyReactionsBySubtype } = await import("@/server/metrics/subtype-tally");
    const { formatReactionTally, tallyReactions } = await import("@/server/metrics/reaction-tally");
    const { formatKst } = await import("@/server/time");
    const { sqliteD1 } = await import("@/lib/__tests__/sqliteD1");
    const { createD1ReactionStore } = await import("@/server/reactions/d1-reaction-store");
    const { main } = await import("@/scripts/ops/reaction-tally");

    const c1 = SUBTYPE_SENTENCE_CODES[0]!;
    const c2 = SUBTYPE_SENTENCE_CODES[1]!;
    const key = (code: string, slot: number) => itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: code, slot });
    const period = parsePeriod(FROM_TEXT, TO_TEXT);

    // 행: 손으로 적는다.
    let seq = 0;
    const make = (itemKey: string, yes: number, no: number, reactedAt: Date = IN_PERIOD): Row[] => [
      ...Array.from({ length: yes }, () => ({ resultId: `tc4-res-${(seq += 1)}`, itemKey, value: "yes" as const, reactedAt })),
      ...Array.from({ length: no }, () => ({ resultId: `tc4-res-${(seq += 1)}`, itemKey, value: "no" as const, reactedAt })),
    ];
    const legacyKey = itemKeyOf({ system: "domain", verdict: "A_high", slot: 2 });
    const axisKey = itemKeyOf({ system: "axis", verdict: "A3_positive", slot: 1 });
    const timingKey = itemKeyOf({ system: "axis_e2", verdict: "soon", slot: 0 });
    const outsideKey = itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: "t99-9", slot: 0 });
    const rows: Row[] = [
      ...make(key(c1, 0), 3, 1),
      ...make(key(c1, 1), 1, 2),
      ...make(key(c2, 0), 2, 0),
      ...make(legacyKey, 2, 1),
      ...make(axisKey, 1, 1),
      ...make(timingKey, 1, 0),
      ...make(outsideKey, 1, 0),
      // 경계: from 은 센다. to 와 from 이전은 세지 않는다.
      ...make(key(c2, 1), 1, 0, new Date(FROM_TEXT)),
      ...make(key(c2, 1), 1, 0, new Date(TO_TEXT)),
      ...make(key(c2, 1), 0, 1, new Date("2026-11-01T23:59:59+09:00")),
    ];

    // 기대 표: 손으로 센 리터럴이다. 키 순서는 코드 단위 오름차순이다(axis < domain < subtype32 < axis_e2 는 아니다: 첫 글자 비교).
    const expected = {
      subtypes: [
        { variant: c1, yes: 4, no: 3, yesRatePercent: 57.14, items: [
          { itemKey: key(c1, 0), yes: 3, no: 1, yesRatePercent: 75 },
          { itemKey: key(c1, 1), yes: 1, no: 2, yesRatePercent: 33.33 },
        ] },
        { variant: c2, yes: 3, no: 0, yesRatePercent: 100, items: [
          { itemKey: key(c2, 0), yes: 2, no: 0, yesRatePercent: 100 },
          { itemKey: key(c2, 1), yes: 1, no: 0, yesRatePercent: 100 },
        ] },
      ],
      unclassified: { yes: 5, no: 2, yesRatePercent: 71.43, items: [
        { itemKey: axisKey, yes: 1, no: 1, yesRatePercent: 50 },
        { itemKey: timingKey, yes: 1, no: 0, yesRatePercent: 100 },
        { itemKey: legacyKey, yes: 2, no: 1, yesRatePercent: 66.67 },
        { itemKey: outsideKey, yes: 1, no: 0, yesRatePercent: 100 },
      ].sort((a, b) => (a.itemKey < b.itemKey ? -1 : a.itemKey > b.itemKey ? 1 : 0)) },
    };

    // 머리: 기대 표에 서로 다른 항목 키가 5개 이상이고 c1 안 항목이 둘 이상이며 yes·no 가 모두 0 이 아닌 줄이 있다.
    const allKeys = [...expected.subtypes.flatMap((group) => group.items), ...expected.unclassified.items].map((item) => item.itemKey);
    expect(new Set(allKeys).size, "머리: 기대 표의 서로 다른 항목 키 수").toBeGreaterThanOrEqual(5);
    expect(expected.subtypes[0]!.items.length, "머리: c1 안 항목 수").toBeGreaterThanOrEqual(2);
    expect(c1 < c2, "머리: c1 이 c2 보다 코드 오름차순으로 앞선다").toBe(true);
    expect(allKeys.some((itemKey) => [...expected.subtypes.flatMap((g) => g.items), ...expected.unclassified.items].some((item) => item.itemKey === itemKey && item.yes > 0 && item.no > 0)), "머리: yes·no 가 모두 0 이 아닌 줄").toBe(true);

    const problems: string[] = [];

    // 동작 1: 순수 집계. 행마다 읽은 속성 이름을 기록하는 Proxy 로 감싼 행을 넣는다.
    const read = new Set<string>();
    const proxied = rows.map((row) => new Proxy(row, { get: (target, prop, receiver) => (read.add(String(prop)), Reflect.get(target, prop, receiver)) }));
    const snapshot = structuredClone(rows);
    const result = tallyReactionsBySubtype(proxied, period);
    expect(result.subtypes, "subtypes 가 기대 표와 코드·항목 키·yes·no·yesRatePercent 가 같고 오름차순이다").toEqual(expected.subtypes);
    expect(result.unclassified, "unclassified 가 손으로 센 합·항목별 줄과 같다").toEqual(expected.unclassified);
    const empty = tallyReactionsBySubtype([], period);
    expect(empty.subtypes, "행이 없는 기간의 subtypes").toEqual([]);
    expect(empty.unclassified, "행이 없는 기간의 unclassified").toEqual({ yes: 0, no: 0, yesRatePercent: null, items: [] });
    const allowed = new Set(["itemKey", "value", "reactedAt"]);
    const extra = [...read].filter((name) => !allowed.has(name));
    expect(extra, "읽은 칸 가운데 {itemKey, value, reactedAt} 밖의 것").toEqual([]);
    expect(read.size, "읽은 칸이 하나도 없다면 행을 읽지 않은 것이다").toBeGreaterThan(0);
    expect(rows, "호출 앞뒤 행 배열이 깊은 비교로 같다").toEqual(snapshot);

    // 동작 2: 스크립트. 쓰기 SQL 이 없는지 읽기 전용 기록으로 본다.
    const db = sqliteD1();
    const store = createD1ReactionStore(db);
    for (const row of rows) await store.saveReaction(row.resultId, row.itemKey, row.value, row.reactedAt);
    const recorded: string[] = [];
    const recording = new Proxy(db, {
      get(target, prop, receiver) {
        const value = Reflect.get(target, prop, receiver) as unknown;
        if (prop === "prepare") return (sql: string) => (recorded.push(sql), (value as (s: string) => unknown).call(target, sql));
        if (prop === "exec") return (sql: string) => (recorded.push(sql), (value as (s: string) => unknown).call(target, sql));
        return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(target) : value;
      },
    });
    const run = async (extraArgs: string[]) => {
      try {
        return await main(["--from", FROM_TEXT, "--to", TO_TEXT, ...extraArgs, "--local"], { openDb: () => recording });
      } catch (error) {
        return { exitCode: -1, lines: [`던짐: ${error instanceof Error ? error.message : String(error)}`] };
      }
    };
    const bySubtype = await run(["--by-subtype"]);
    const plain = await run([]);

    expect(bySubtype.exitCode, `--by-subtype 종료 코드. 출력 ${bySubtype.lines.slice(0, 2).join(" | ")}`).toBe(0);
    expect(bySubtype.lines[0] ?? "", "첫 줄이 기간(formatKst)").toContain(formatKst(period.from));
    expect(bySubtype.lines[0] ?? "", "첫 줄이 기간(formatKst)").toContain(formatKst(period.to));
    const lastLine = bySubtype.lines.at(-1) ?? "";
    let parsed: { subtypes?: unknown; unclassified?: unknown } = {};
    try {
      parsed = JSON.parse(lastLine) as typeof parsed;
    } catch {
      problems.push(`끝 줄이 JSON 이 아니다: ${lastLine.slice(0, 80)}`);
    }
    expect(JSON.parse(JSON.stringify({ subtypes: parsed.subtypes, unclassified: parsed.unclassified })), "끝 JSON 의 subtypes·unclassified 가 기대 표와 같다").toEqual(JSON.parse(JSON.stringify({ subtypes: expected.subtypes, unclassified: expected.unclassified })));
    expect(recorded.filter((sql) => WRITE_SQL.test(sql)), "스크립트가 부른 쓰기 SQL").toEqual([]);

    // 출력에 결과 아이디·출생 입력 꼴이 없다. 기간 줄의 날짜·시각은 뺀 뒤에 본다.
    const periodTexts = [FROM_TEXT, TO_TEXT, formatKst(period.from), formatKst(period.to)];
    const outputText = bySubtype.lines.map((line) => periodTexts.reduce((rest, text) => rest.split(text).join(""), line)).join("\n");
    expect(rows.filter((row) => outputText.includes(row.resultId)).length, "출력에 든 결과 아이디 수").toBe(0);
    expect(outputText.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d{8}\b|\b\d{2}:\d{2}\b/g) ?? [], "출력에 든 생년월일·출생 시각 꼴").toEqual([]);

    expect(plain.exitCode, "--by-subtype 없이 돌린 종료 코드").toBe(0);
    expect(plain.lines, "--by-subtype 없이 돌린 출력이 기존 formatReactionTally 출력과 같다").toEqual(formatReactionTally(tallyReactions(rows, period)));
    expect(problems, "어긋난 코드·항목 키와 기대·실제 건수").toEqual([]);
  });
});
