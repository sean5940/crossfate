// @vitest-environment node
/**
 * 열람 시각이 없는 구매의 본문과 궁합 유료 항목이 보호 경로 목록의 어느 응답에도 없는지 두 세션에서 본다.
 * 세션 P 는 결제한 브라우저이고 세션 O 는 결제 기록이 없는 브라우저다(support/sessions.ts).
 * 접근 판정은 대체하지 않고 실제 구현을 쓴다. 대체하면 결제 기록이 없는 세션의 처리를 확인할 수 없다.
 *
 * 모듈 대체는 report-pages.test.ts 머리 주석과 같은 목록이다. 페이지·opengraph 는 렌더하고 서버 액션과 결제 복귀 경로와 route handler 는 직접 부른다.
 * 전역 `fetch` 는 외부 호스트 요청을 거부하도록 바꿔 끼운다. 결제 대행사와 운영 저장소에는 닿지 않는다.
 * 스텁 위에서는 원천 모듈을 안 불러 「본문 0건」 단언이 저절로 통과한다. 그래서 연 상태 대조군을 두 세션에서 경로를 돌기 전에 단언한다.
 * 궁합 유료 항목 이름표가 채워지기 전에는 금지 목록을 만들 수 없다. 이름표를 쓰는 시험은 대조군보다 앞서 `expectLabelsFilled` 에서 멈춘다.
 * 첫 페이지 렌더가 페이지 모듈 전체를 불러오느라 기본 5초를 넘기므로 파일 머리에서 시간 제한을 늘린다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getMatchPaidItemsLabels } from "@/components/open-step/messages";
import { OPEN_STEP_GUARDED_ROUTES } from "@/server/open-step/guarded-routes";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { stubFetchBlockExternal } from "./support/fetch-swap";
import { describeLeaks, isLeaking, kindsOf, openedPageControl, sweepGuarded } from "./support/guarded-invoker";
import type { GuardedWatch } from "./support/guarded-invoker";
import { expectLabelsFilled, paidForbidden, watchLoadMatchPaidItems } from "./support/paid-guard";
import { standardSubject, watchLoadReportSections } from "./support/page-env";
import { openedPurchase, preOpenPurchase } from "./support/purchase-rows";
import { SESSION_O, resetSession, sessionP } from "./support/sessions";
import { useStore } from "./support/store-holder";

process.env.TZ = "UTC";
vi.setConfig({ testTimeout: 60_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/match-paid-items")).matchPaidItemsSourceModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/sessions")).nextHeadersSessionModule);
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
let paidReads: Awaited<ReturnType<typeof watchLoadMatchPaidItems>>;

beforeEach(async () => {
  sectionReads = await watchLoadReportSections();
  paidReads = await watchLoadMatchPaidItems();
});

afterEach(() => {
  sectionReads.restore();
  paidReads.restore();
  vi.unstubAllGlobals();
});
afterEach(resetSession);

/** 상품마다 표준 subjectId 로 연 상태 구매를 넣고 결과·궁합 페이지에 본문이 두 세션 모두 보이는지 본다. */
async function openedControlFailures(): Promise<string[]> {
  useStore(createMemoryPurchaseStore(PRODUCTS.map((product) => openedPurchase(undefined, { product, subjectId: standardSubject(product) }))));
  return openedPageControl(PRODUCTS);
}

/** 상품마다 표준 subjectId 로 열기 전 구매를 넣고 목록 전체를 세션 P·O 에서 돈다. */
async function sweepPreOpen(watch: GuardedWatch) {
  useStore(createMemoryPurchaseStore(PRODUCTS.map((product) => preOpenPurchase({ product, subjectId: standardSubject(product) }))));
  stubFetchBlockExternal();
  return sweepGuarded(OPEN_STEP_GUARDED_ROUTES, PRODUCTS, [sessionP(), SESSION_O], watch);
}

describe("보호 경로 목록 렌더", () => {
  it("TC-open-to-unlock-016 열람 시각이 없는 구매의 본문은 보호 경로 목록의 어느 응답에도 없다", async () => {
    const labels = getMatchPaidItemsLabels("ko");
    expectLabelsFilled(labels);
    expect(await openedControlFailures(), "연 상태 구매 대조군(두 세션)").toEqual([]);

    const rows = await sweepPreOpen({ sectionReads: sectionReads.calls, paidReads: paidReads.calls, forbidden: paidForbidden(labels) });

    expect(describeLeaks(rows), "본문·궁합 유료 항목이 새거나 못 부른 경로").toEqual([]);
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

  // 새는 경로는 본문 문장과 loadReportSections 호출과 못 부른 경로만 센다. 궁합 유료 항목 이름표를 쓰지 않아 이름표가 비어 있어도 돈다.
  it("TC-open-to-unlock-040 보호 경로 렌더 테스트가 본문을 내보낸 경로 0개를 보고한다", async () => {
    const control = await openedControlFailures();
    const rows = await sweepPreOpen({ sectionReads: sectionReads.calls });
    const leaking = rows.filter(isLeaking);
    console.info(`새는 경로 수: ${leaking.length} / 전체 ${rows.length}`);

    expect(control, "연 상태 구매 대조군(두 세션)").toEqual([]);
    expect(rows.length, "돌린 경로 수").toBe(OPEN_STEP_GUARDED_ROUTES.length * PRODUCTS.length * 2);
    expect(leaking.length, describeLeaks(rows).join("; ")).toBe(0);
  });
});
