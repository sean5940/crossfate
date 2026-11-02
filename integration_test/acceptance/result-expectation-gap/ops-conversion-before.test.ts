// @vitest-environment node
/**
 * TC-result-expectation-gap-022: 화면 변경 배포 전 기간도 이 에픽 기록 없이 같은 수를 낸다.
 * 이 에픽 이관 바로 앞 번호까지만 적용한 `sqliteD1UpTo` 에 TC-020 과 같은 픽스처를 기간만 21일 앞으로 옮겨 넣는다.
 * 선행 단언은 TC-020 과 같다: 테스트 결제 기준값(`TEST_PAYMENT_MAX_AMOUNT.KRW`)이 999 이고 실판매가가 그보다 크다.
 * 픽스처 금액도 TC-020 과 같다(결제 확인 luck-deep 행은 실판매가, c05 테스트 결제는 100).
 */

import { expect, it, vi } from "vitest";

import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { computeConversion } from "@/server/metrics/conversion";
import { CONVERSION_READ_COLUMNS, createD1ConversionSource } from "@/server/metrics/conversion-source";
import { parsePeriod } from "@/server/metrics/period";
import { TEST_PAYMENT_MAX_AMOUNT } from "@/server/metrics/test-payment";
import { createD1ReactionStore } from "@/server/reactions/d1-reaction-store";

import {
  LUCK_DEEP_AMOUNT,
  PERIOD_FROM_BEFORE,
  PERIOD_TO_BEFORE,
  reactionMigrationNumber,
  seedConversionFixture,
} from "./ops-conversion-rows";

vi.setConfig({ testTimeout: 60_000 });

/** 21일 = 11월 2일에서 10월 12일까지의 간격이다. */
const SHIFT_DAYS = 21;

async function columnsOf(db: D1Database, table: string): Promise<string[]> {
  const info = await db.prepare("select name from pragma_table_info(?) order by cid").bind(table).run<{ name: string }>();
  return info.results.map((column) => column.name);
}

async function countConversion(db: D1Database) {
  const source = createD1ConversionSource(db);
  const conversion = computeConversion(
    await source.listPersonalResults(),
    await source.listLuckDeepPurchases(),
    parsePeriod(PERIOD_FROM_BEFORE, PERIOD_TO_BEFORE),
  );
  return { results: conversion.results, convertedResults: conversion.convertedResults, ratePercent: conversion.ratePercent };
}

it("TC-result-expectation-gap-022 화면 변경 배포 전 기간도 이 에픽 기록 없이 같은 수를 낸다", async () => {
  expect(TEST_PAYMENT_MAX_AMOUNT.KRW, "테스트 결제 기준값(원화)").toBe(999);
  expect(LUCK_DEEP_AMOUNT, "luck-deep 실판매가는 테스트 결제 기준값보다 크다").toBeGreaterThan(TEST_PAYMENT_MAX_AMOUNT.KRW ?? 999);

  const migration = reactionMigrationNumber();
  expect(migration, "이 에픽 이관 번호").not.toBeNull();
  const before = sqliteD1UpTo((migration ?? 1) - 1);
  await seedConversionFixture(before, SHIFT_DAYS);

  const reactionTable = await before.prepare("select name from sqlite_master where type = 'table' and name = 'result_reactions'").run<{ name: string }>();
  expect(reactionTable.results, "이 에픽 전 저장소에는 result_reactions 가 없다").toEqual([]);

  const resultColumns = await columnsOf(before, "readings");
  const purchaseColumns = await columnsOf(before, "purchases");
  // currency 는 칸이 없으면 빼고 본다.
  const missingResults = CONVERSION_READ_COLUMNS.results.filter((column) => !resultColumns.includes(column));
  const missingPurchases = CONVERSION_READ_COLUMNS.purchases.filter(
    (column) => !purchaseColumns.includes(column) && column !== "currency",
  );
  expect(missingResults, "결과 표에 없는 읽기 칸").toEqual([]);
  expect(missingPurchases, "구매 표에 없는 읽기 칸").toEqual([]);

  expect(await countConversion(before), "이 에픽 전 저장소의 전환 대조").toEqual({ results: 10, convertedResults: 2, ratePercent: 20 });

  // 대조: 이관을 모두 적용한 db 에 반응 기록 다섯 건을 더해도 같은 수가 나온다.
  const after = sqliteD1();
  await seedConversionFixture(after, SHIFT_DAYS);
  const reactions = createD1ReactionStore(after);
  for (const id of ["c01", "c02", "c03", "c04", "c05"]) {
    await reactions.saveReaction(id, "type32:a:0", "yes", new Date("2026-10-13T10:00:00+09:00"));
  }
  expect((await reactions.listReactionRows()).length, "대조 db 의 반응 기록 수").toBe(5);
  expect(await countConversion(after), "반응 기록이 있는 저장소의 전환 대조").toEqual({ results: 10, convertedResults: 2, ratePercent: 20 });
});
