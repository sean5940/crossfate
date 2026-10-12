// @vitest-environment node
/**
 * 열람 시각이 없는 구매의 본문이 보호 경로 목록의 어느 응답에도 없는지 본다.
 *
 * 모듈 대체는 report-pages.test.ts 머리 주석과 같은 목록이다. 페이지·opengraph 는 렌더하고 서버 액션과 결제 복귀 경로와 route handler 는 직접 부른다.
 * 전역 `fetch` 는 외부 호스트 요청을 거부하도록 바꿔 끼운다. 결제 대행사와 운영 저장소에는 닿지 않는다.
 * 스텁 위에서는 원천 모듈을 안 불러 「본문 0건」 단언이 저절로 통과한다. 그래서 연 상태 대조군을 맨 앞에서 단언한다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OPEN_STEP_GUARDED_ROUTES } from "@/server/open-step/guarded-routes";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { stubFetchBlockExternal } from "./support/fetch-swap";
import { describeLeaks, isLeaking, kindsOf, openedPageControl, sweepGuarded } from "./support/guarded-invoker";
import { standardSubject, watchLoadReportSections } from "./support/page-env";
import { openedPurchase, preOpenPurchase } from "./support/purchase-rows";
import { useStore } from "./support/store-holder";

process.env.TZ = "UTC";
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("./support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("./support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("./support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/page-env")).libDbModule,
}));

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

let sectionReads: Awaited<ReturnType<typeof watchLoadReportSections>>;

beforeEach(async () => {
  sectionReads = await watchLoadReportSections();
});

afterEach(() => {
  sectionReads.restore();
  vi.unstubAllGlobals();
});

/** 상품마다 표준 subjectId 로 연 상태 구매를 넣고 결과·궁합 페이지에 본문이 모두 보이는지 본다. */
async function openedControlFailures(): Promise<string[]> {
  useStore(createMemoryPurchaseStore(PRODUCTS.map((product) => openedPurchase(undefined, { product, subjectId: standardSubject(product) }))));
  return openedPageControl(PRODUCTS);
}

/** 상품마다 표준 subjectId 로 열기 전 구매를 넣고 목록 전체를 돈다. */
async function sweepPreOpen() {
  useStore(createMemoryPurchaseStore(PRODUCTS.map((product) => preOpenPurchase({ product, subjectId: standardSubject(product) }))));
  stubFetchBlockExternal();
  return sweepGuarded(OPEN_STEP_GUARDED_ROUTES, PRODUCTS, sectionReads.calls);
}

describe("보호 경로 목록 렌더", () => {
  it("TC-open-to-unlock-016 열람 시각이 없는 구매의 본문은 보호 경로 목록의 어느 응답에도 없다", async () => {
    expect(await openedControlFailures(), "연 상태 구매 대조군").toEqual([]);

    const rows = await sweepPreOpen();

    expect(describeLeaks(rows), "본문이 새거나 못 부른 경로").toEqual([]);
    const kinds = kindsOf(OPEN_STEP_GUARDED_ROUTES);
    expect(kinds.page, "page 경로").toHaveLength(2);
    expect(kinds.opengraph, "opengraph 경로").toHaveLength(2);
    expect([...kinds.server_action].sort(), "server_action 경로").toEqual(["confirm-payment", "unlock-report"]);
    expect(kinds.payment_return, "payment_return 경로").toEqual(["payment-return"]);
    expect(kinds.route_handler.length, "route_handler 경로 수").toBeGreaterThanOrEqual(1);
    for (const row of rows.filter((candidate) => candidate.kind === "payment_return")) {
      expect([303, 404], `${row.name} ${row.product} 응답 상태`).toContain(row.status);
      expect(row.text, `${row.name} ${row.product} 응답 본문`).toBe("");
    }
  });

  it("TC-open-to-unlock-040 보호 경로 렌더 테스트가 본문을 내보낸 경로 0개를 보고한다", async () => {
    const control = await openedControlFailures();
    const rows = await sweepPreOpen();
    const leaking = rows.filter(isLeaking);
    console.info(`새는 경로 수: ${leaking.length} / 전체 ${rows.length}`);

    expect(control, "연 상태 구매 대조군").toEqual([]);
    expect(rows.length, "돌린 경로 수").toBe(OPEN_STEP_GUARDED_ROUTES.length * PRODUCTS.length);
    expect(leaking.length, describeLeaks(rows).join("; ")).toBe(0);
  });
});
