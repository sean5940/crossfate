// @vitest-environment node
/**
 * TC-result-expectation-gap-019: 반응 집계가 기간 안(시작 포함·끝 제외) 행만 항목 키별로 세고 지운 반응을 세지 않는지 본다.
 * 저장은 `sqliteD1()` 위 D1 반응 저장소, 결과 Z 만들기·지우기는 기존 `saveReading`·`deleteReading` 이다.
 */

import { expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { d1Store } from "@/lib/db/d1";
import { parsePeriod } from "@/server/metrics/period";
import { formatReactionTally, tallyReactions } from "@/server/metrics/reaction-tally";
import { createD1ReactionStore } from "@/server/reactions/d1-reaction-store";
import { formatKst } from "@/server/time";

import { settle } from "../open-to-unlock/support/assert-helpers";

vi.setConfig({ testTimeout: 60_000 });

const S = "2026-11-02T00:00:00+09:00";
const E = "2026-11-09T00:00:00+09:00";
const K1 = "type32:a:0";
const K2 = "type32:a:1";
const K3 = "type32:a:2";

function at(raw: string): Date {
  return new Date(raw);
}

it("TC-result-expectation-gap-019 반응 집계 쿼리가 항목 키별 수와 비율을 정의대로 낸다", async () => {
  const db = sqliteD1();
  const store = createD1ReactionStore(db);

  // 기간 안: k1 맞다 3·아니다 1, k2 아니다 2. 결과 id 는 모두 다르다.
  await store.saveReaction("res-1", K1, "yes", at("2026-11-03T10:00:00+09:00"));
  await store.saveReaction("res-2", K1, "yes", at("2026-11-04T10:00:00+09:00"));
  await store.saveReaction("res-3", K1, "yes", at("2026-11-05T10:00:00+09:00"));
  await store.saveReaction("res-4", K1, "no", at("2026-11-06T10:00:00+09:00"));
  await store.saveReaction("res-5", K2, "no", at("2026-11-07T10:00:00+09:00"));
  await store.saveReaction("res-6", K2, "no", at("2026-11-08T10:00:00+09:00"));
  // 경계 밖: 시작 1초 전, 끝과 같은 순간.
  await store.saveReaction("res-7", K1, "yes", at("2026-11-01T23:59:59+09:00"));
  await store.saveReaction("res-8", K2, "yes", at(E));
  // 결과 Z 의 반응은 결과를 지우면 집계에서 빠진다.
  const zId = (await d1Store(db).saveReading({ date: "1990-05-15", gender: "female" }, "z")).id;
  await store.saveReaction(zId, K3, "yes", at("2026-11-04T12:00:00+09:00"));
  await d1Store(db).deleteReading(zId);

  const allRows = await store.listReactionRows();
  expect(allRows.length, "저장 뒤 지운 결과를 뺀 전체 행 수").toBe(8);

  const period = parsePeriod(S, E);
  const tally = tallyReactions(allRows, period);
  expect(tally.rows, "항목 키별 집계 줄").toEqual([
    { itemKey: K1, yes: 3, no: 1, yesRatePercent: 75 },
    { itemKey: K2, yes: 0, no: 2, yesRatePercent: 0 },
  ]);

  const lines = formatReactionTally(tally);
  expect(lines.length, "출력 줄 수").toBeGreaterThan(0);
  expect(lines[0], "첫 줄에 기간 시작").toContain(formatKst(period.from));
  expect(lines[0], "첫 줄에 기간 끝").toContain(formatKst(period.to));
  const last = lines[lines.length - 1] ?? "";
  const parsed = await settle(async () => JSON.parse(last) as unknown);
  expect(parsed.ok, "마지막 줄이 JSON").toBe(true);
  // JSON 한 줄이 집계 줄을 그대로 싣는지는 줄 배열 자체이거나 최상위 값 하나가 줄 배열인 경우로 본다.
  const carried = parsed.ok && (JSON.stringify(parsed.value) === JSON.stringify(tally.rows) ||
    Object.values((parsed.value ?? {}) as Record<string, unknown>).some((value) => JSON.stringify(value) === JSON.stringify(tally.rows)));
  expect(carried, "마지막 줄 JSON 의 줄 값이 rows 와 같다").toBe(true);

  const reversed = await settle(async () => parsePeriod(E, S));
  const empty = await settle(async () => parsePeriod(S, S));
  expect(reversed.ok, "parsePeriod(E, S) 는 던진다").toBe(false);
  expect(empty.ok, "parsePeriod(S, S) 는 던진다").toBe(false);
});
