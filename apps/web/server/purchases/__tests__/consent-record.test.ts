import { describe, expect, it, vi } from "vitest";

import { sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";
import { OPEN_STEP_PURCHASE_COLUMNS, type PremiumProduct } from "@/server/purchases/purchase-store";

import { payWithConsentChecked } from "./consent-record";

// 구매 저장소 모듈이 끌어오는 D1 바인딩 모듈은 `@opennextjs/cloudflare` 를 불러온다.
// 이 시험은 상수만 읽으므로 바인딩이 없는 쪽으로 대체해 그 모듈을 불러오지 않게 한다.
vi.mock("@/lib/db", () => ({ d1Binding: () => null }));

const PRODUCTS: PremiumProduct[] = ["luck-deep", "match-deep"];
const CHECKED_AT = new Date("2026-11-02T00:30:00.000Z");

// 0005 이관이 열어보기 칸 셋을 더하기 전의 표 모양(4번까지)과 모든 이관을 적용한 표 모양에서 같은 결제를 한 번씩 한다.
async function payOnBothDatabases(product: PremiumProduct) {
  const input = { product, subjectId: "subject-1", checkedAt: CHECKED_AT };
  return {
    upTo4: await payWithConsentChecked(sqliteD1UpTo(4), input),
    latest: await payWithConsentChecked(sqliteD1UpTo(5), input),
  };
}

describe("결제 확인 칸 체크 시각 기록", () => {
  // 0005 이관은 `purchases` 표에 칸을 더할 뿐 체크 시각이 남는 칸을 옮기지 않는다.
  // 도우미가 알려 주는 표와 칸은 실제 구매 행에 있는 칸이어야 하므로 행에서 그 칸 이름도 찾아본다.
  it.each(PRODUCTS)("%s 결제에서 체크 시각은 두 DB 모두 purchases 표의 consented_at 칸에 남는다", async (product) => {
    const { upTo4, latest } = await payOnBothDatabases(product);

    expect([upTo4, latest].map(({ table, column }) => ({ table, column }))).toEqual([
      { table: "purchases", column: "consented_at" },
      { table: "purchases", column: "consented_at" },
    ]);
    expect([upTo4, latest].map(({ row, column }) => column in row)).toEqual([true, true]);
  });

  // 서버가 확인 칸을 받은 시각은 서명한 결제창 값을 거쳐 구매 행에 ISO 문자열로 남는다.
  // 도우미가 알려 준 `value` 와 행의 `consented_at` 칸을 따로 단언해, `value` 를 다른 칸에서 읽는 경우와 행에 시각이 안 남는 경우를 각각 잡는다.
  it.each(PRODUCTS)("%s 결제에서 consented_at 칸 값은 두 DB 모두 체크한 시각의 ISO 문자열이다", async (product) => {
    const { upTo4, latest } = await payOnBothDatabases(product);

    const iso = CHECKED_AT.toISOString();
    expect([upTo4.value, latest.value]).toEqual([iso, iso]);
    expect([upTo4.row.consented_at, latest.row.consented_at]).toEqual([iso, iso]);
  });

  // 시험이 이 도우미로 두 표 모양을 견주려면 행에서 달라지는 것이 새 칸 셋뿐이어야 한다.
  // 모든 이관을 적용한 표에는 뒤 이관(0006·0007)의 칸도 있어 5번까지 적용한 표와 견준다.
  it.each(PRODUCTS)("%s 결제에서 두 DB 의 구매 행은 0005 이관이 더하는 칸 셋만 이름이 다르다", async (product) => {
    const input = { product, subjectId: "subject-1", checkedAt: CHECKED_AT };
    const upTo4 = await payWithConsentChecked(sqliteD1UpTo(4), input);
    const latest = await payWithConsentChecked(sqliteD1UpTo(5), input);

    const onlyIn = (row: Record<string, unknown>, other: Record<string, unknown>) =>
      Object.keys(row).filter((column) => !(column in other));
    expect({ onlyInLatest: onlyIn(latest.row, upTo4.row), onlyInUpTo4: onlyIn(upTo4.row, latest.row) }).toEqual({
      onlyInLatest: [...OPEN_STEP_PURCHASE_COLUMNS],
      onlyInUpTo4: [],
    });
  });
});
