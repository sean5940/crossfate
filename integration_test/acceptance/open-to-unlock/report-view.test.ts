// @vitest-environment node
/**
 * 리포트 영역에 무엇을 그릴지 정하는 서비스(getReportView)를 확인하는 파일이다.
 * 결제 확인 전·환불됨·구매 없음은 기존 화면 그대로(unchanged)이고 환불 처리 중인 구매는 열기 전 표시(pre_open)다.
 * 열기 전 목차와 연 뒤 섹션 제목은 개수·순서·문자열이 같고 열기 전 뷰에는 본문 문장이 없다.
 * 열기 전 목차는 결제 기록이 없는 브라우저(세션 O)가 받는 결과·궁합 페이지의 목차 항목과도 같다.
 * 두 상품(luck-deep·match-deep)을 모두 본다.
 *
 * 세션 O 의 페이지 렌더가 이 파일에 있어 접근 판정은 실제 구현을 쓰고 모듈 대체를 걸지 않는다.
 * 서비스 함수는 deps 로 저장소와 접근 판정을 직접 받으므로 대체는 페이지와 서버 모듈을 불러오기 위한 것이다.
 * 페이지 렌더에 걸 대체와 이유는 page-env.ts 머리 주석과 같다. 다만 `next/headers` 는 세션을 고르는 sessions.ts 의 것을 건다.
 */

import { afterEach, expect, it, vi } from "vitest";

import { screenOf } from "@/components/open-step/ux-key";
import { openReport } from "@/server/open-step/open-report";
import { loadReportSectionTitles } from "@/server/open-step/report-content";
import { getReportView } from "@/server/open-step/report-view";
import type { ReportView } from "@/server/open-step/report-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { describeError, found, settle } from "./support/assert-helpers";
import type { Settled } from "./support/assert-helpers";
import { findAllByKey, parseHtml } from "./support/dom-reading";
import { FIXTURE_SUBJECTS, MISSING_SUBJECT_ID, fixtureReport } from "./support/fixtures";
import { leakedFragments } from "./support/forbidden";
import { preOpenPurchase, refundClaimedPurchase, refundedPurchase, unconfirmedPurchase } from "./support/purchase-rows";
import { resetSession, SESSION_O } from "./support/sessions";
import { allowAllAccess } from "./support/stubs";
import { useStore } from "./support/store-holder";
import { C, plus } from "./support/times";
import { renderAs } from "./support/two-sessions";
import { expectUxKeysMatchRegistry, registryKey } from "./support/ux-registry";

process.env.TZ = "UTC";
vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러와 기본 5초를 넘긴다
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

afterEach(resetSession);

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const UNCHANGED: ReportView = { kind: "unchanged" };

/** 던지지 않았다고 먼저 단언하고 값을 꺼낸다. 던졌다면 던진 오류를 실패 메시지에 싣는다. */
function valueOf<T>(result: Settled<T>, what: string): T {
  expect(result.ok, `${what} 호출이 던지면 안 된다: ${result.ok ? "" : describeError(result.error)}`).toBe(true);
  return (result as { ok: true; value: T }).value;
}

/** 뷰 종류가 기대와 같다고 먼저 단언하고 그 종류의 뷰로 돌려준다. */
function expectKind<K extends ReportView["kind"]>(view: ReportView, kind: K, what: string): Extract<ReportView, { kind: K }> {
  expect(view.kind, `${what} 뷰 종류`).toBe(kind);
  return view as Extract<ReportView, { kind: K }>;
}

it("TC-open-to-unlock-003 결제 확인 전·환불됨·구매 없음은 열기 전 표시가 아니다", async () => {
  const seed = PRODUCTS.flatMap((product) => {
    const [unconfirmedId, refundedId, refundingId] = FIXTURE_SUBJECTS[product];
    return [
      unconfirmedPurchase({ product, subjectId: unconfirmedId }),
      refundedPurchase(plus(C, { hours: 1 }), { product, subjectId: refundedId }),
      refundClaimedPurchase(plus(C, { hours: 1 }), { product, subjectId: refundingId }),
    ];
  });
  const store = createMemoryPurchaseStore(seed);
  const viewOf = async (product: PremiumProduct, subjectId: string, what: string) =>
    valueOf(await settle(() => getReportView(product, subjectId, { store })), `${product} ${what}`);

  const observed = [];
  for (const product of PRODUCTS) {
    const [unconfirmedId, refundedId, refundingId] = FIXTURE_SUBJECTS[product];
    observed.push({
      product,
      refunding: await viewOf(product, refundingId, "환불 처리 중"),
      unconfirmed: await viewOf(product, unconfirmedId, "결제 확인 전"),
      refunded: await viewOf(product, refundedId, "환불됨"),
      missing: await viewOf(product, MISSING_SUBJECT_ID, "구매 없음"),
    });
  }

  // 환불 처리 중인 구매가 열기 전 표시로 나오는지부터 본다.
  // 구매 상태를 읽지 않고 늘 unchanged 만 돌려주는 구현도 아래 세 단언은 통과하기 때문이다.
  for (const { product, refunding } of observed) expectKind(refunding, "pre_open", `${product} 환불 처리 중`);
  for (const { product, unconfirmed, refunded, missing } of observed) {
    expect(unconfirmed, `${product} 결제 확인 전`).toEqual(UNCHANGED);
    expect(refunded, `${product} 환불됨`).toEqual(UNCHANGED);
    expect(missing, `${product} 구매 없음`).toEqual(UNCHANGED);
  }
});

it("TC-open-to-unlock-004 열기 전 목차와 연 뒤 섹션 제목은 개수·순서·문자열이 같다", async () => {
  // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
  expectUxKeysMatchRegistry();

  const clock = { now: () => plus(C, { hours: 2 }) };
  const request = new Request("http://localhost/api/open-step/open", { method: "POST" });

  const observed = [];
  for (const product of PRODUCTS) {
    const subjectId = FIXTURE_SUBJECTS[product][0];
    const store = createMemoryPurchaseStore([preOpenPurchase({ product, subjectId })]);
    useStore(store);
    const before = valueOf(await settle(() => getReportView(product, subjectId, { store })), `${product} 열기 전 getReportView`);
    const titles = valueOf(await settle(() => loadReportSectionTitles(product, subjectId)), `${product} 섹션 제목 읽기`);
    // 연 뒤에는 목차가 사라지므로 열어보기 전에 세션 O 로 페이지를 렌더해 둔다.
    const pageO = valueOf(await settle(() => renderAs(SESSION_O, product, subjectId)), `${product} 세션 O 페이지 렌더`);
    const opened = valueOf(
      await settle(() => openReport({ product, subjectId }, request, { store, clock, access: allowAllAccess })),
      `${product} 열어보기`,
    );
    const after = valueOf(await settle(() => getReportView(product, subjectId, { store })), `${product} 연 뒤 getReportView`);
    observed.push({ product, subjectId, before, titles, pageO, opened, after });
  }

  for (const { product, subjectId, before, titles, pageO, opened, after } of observed) {
    const preOpen = expectKind(before, "pre_open", `${product} 열기 전`);
    expect(opened.status, `${product} 열어보기 결과`).toBe("opened");
    const openedTitles = expectKind(after, "opened", `${product} 연 뒤`).sections.map((section) => section.title);
    // 세 배열이 모두 비어 있어도 서로 같으므로 픽스처 제목과도 견준다.
    const fixtureTitles = found(fixtureReport(product, subjectId), `${product} 픽스처 리포트`).sections.map((section) => section.title);
    expect(preOpen.toc, `${product} 목차와 섹션 제목 읽기`).toStrictEqual(titles);
    expect(titles, `${product} 섹션 제목 읽기와 연 뒤 섹션 제목`).toStrictEqual(openedTitles);
    expect(openedTitles, `${product} 연 뒤 섹션 제목과 픽스처 제목`).toStrictEqual(fixtureTitles);
    expect(leakedFragments(JSON.stringify(before)), `${product} 열기 전 뷰에 든 본문 문장`).toEqual([]);

    const { document, close } = parseHtml(pageO);
    const renderedToc = findAllByKey(document, registryKey(screenOf(product), "toc_item")).map((item) => item.textContent);
    close();
    expect(renderedToc, `${product} 세션 O 페이지의 목차 항목과 열기 전 목차`).toStrictEqual(preOpen.toc);
    expect(leakedFragments(pageO), `${product} 세션 O 페이지에 든 본문 문장`).toEqual([]);
  }
});
