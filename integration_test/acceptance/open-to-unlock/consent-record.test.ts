// @vitest-environment node
/**
 * 결제 확인 칸을 체크한 시각의 기록이 열어보기 단계 이관 전후에 같은 표·칸·값으로 남는지 본다.
 * 시험 도우미 `payWithConsentChecked` 로 이관을 모두 적용한 DB 와 열어보기 단계 배포 전 스키마(0004 까지)의 DB 에서 같은 결제를 돌린다.
 * 두 DB 의 칸 차이는 `purchases` 표의 열어보기 단계 칸 셋뿐이어야 한다. 문구 판을 담는 칸이 어느 표에 더해지면 실패한다.
 */

import { expect, it, vi } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "@/lib/__tests__/sqliteD1";
import { payWithConsentChecked } from "@/server/purchases/__tests__/consent-record";
import type { ConsentRecordProbe } from "@/server/purchases/__tests__/consent-record";
import { OPEN_STEP_PURCHASE_COLUMNS } from "@/server/purchases/purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { found, settle } from "./support/assert-helpers";
import { okValue } from "./support/refund-harness";
import { C } from "./support/times";

process.env.TZ = "UTC";

// 구매 저장소 모듈이 끌어오는 D1 바인딩 모듈은 `@opennextjs/cloudflare` 를 불러온다.
// 이 시험은 상수와 시험 대역 DB 만 쓰므로 바인딩이 없는 쪽으로 대체해 그 모듈을 불러오지 않게 한다.
vi.mock("@/lib/db", () => ({ d1Binding: () => null }));

const PRODUCTS: PremiumProduct[] = ["luck-deep", "match-deep"];
const SUBJECT_ID = "subject-1";
// 열어보기 단계 이관(0005)이 `purchases` 표 뒤에 이 순서로 붙이는 칸이다.
const OPEN_STEP_COLUMNS = ["opened_at", "refund_claimed_at", "refund_inquiry_at"];

const rowColumns = (probe: ConsentRecordProbe): string[] => Object.keys(probe.row).sort();

it("TC-open-to-unlock-058 결제 확인 칸 체크 시각 기록은 열어보기 이관 전후 같은 표·칸·값이고 문구 판 칸이 더해지지 않는다", async () => {
  expect([...OPEN_STEP_PURCHASE_COLUMNS], "열어보기 단계가 purchases 에 더하는 칸 상수").toEqual(OPEN_STEP_COLUMNS);

  for (const product of PRODUCTS) {
    const input = { product, subjectId: SUBJECT_ID, checkedAt: C };
    const latestDb = sqliteD1();
    const beforeDb = sqliteD1UpTo(4);
    const latest = okValue(await settle(() => payWithConsentChecked(latestDb, input)), `${product}: 이관을 모두 적용한 DB 의 체크 시각 기록`);
    const before = okValue(await settle(() => payWithConsentChecked(beforeDb, input)), `${product}: 0004 까지 적용한 DB 의 체크 시각 기록`);
    const latestTables = okValue(await settle(() => tableColumns(latestDb)), `${product}: 이관을 모두 적용한 DB 의 표 칸`);
    const beforeTables = okValue(await settle(() => tableColumns(beforeDb)), `${product}: 0004 까지 적용한 DB 의 표 칸`);

    expect({ table: latest.table, column: latest.column }, `${product}: 체크 시각이 남는 표와 칸`).toEqual({
      table: before.table,
      column: before.column,
    });
    // 값이 같더라도 둘 다 비어 있으면 아무것도 기록하지 않은 것이라서 null 이 아님을 먼저 단언한다.
    const latestValue = found(latest.value, `${product}: 이관을 모두 적용한 DB 의 체크 시각 값`);
    const beforeValue = found(before.value, `${product}: 0004 까지 적용한 DB 의 체크 시각 값`);
    expect(latestValue, `${product}: 체크 시각 값`).toStrictEqual(beforeValue);

    // 구매 행의 칸 이름 차이는 `purchases` 일 때만 열어보기 단계 칸 셋이다.
    const expectedRowColumns = latest.table === "purchases" ? [...rowColumns(before), ...OPEN_STEP_COLUMNS].sort() : rowColumns(before);
    expect(rowColumns(latest), `${product}: 체크 시각이 남은 행의 칸 이름`).toEqual(expectedRowColumns);

    expect(Object.keys(latestTables).sort(), `${product}: 표 이름`).toEqual(Object.keys(beforeTables).sort());
    const { purchases: latestPurchases, ...latestOthers } = latestTables;
    const { purchases: beforePurchases, ...beforeOthers } = beforeTables;
    const beforePurchaseColumns = found(beforePurchases, `${product}: 0004 까지 적용한 DB 의 purchases 칸`);
    expect(latestPurchases, `${product}: purchases 칸`).toEqual([...beforePurchaseColumns, ...OPEN_STEP_COLUMNS]);
    expect(latestOthers, `${product}: purchases 밖의 표 칸`).toEqual(beforeOthers);
  }
});
