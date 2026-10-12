// @vitest-environment node
/**
 * 리포트 영역에 무엇을 그릴지 정하는 서비스(getReportView)를 확인하는 파일이다.
 * 결제 확인 전·환불됨·구매 없음은 기존 화면 그대로(unchanged)이고 환불 처리 중인 구매는 열기 전 표시(pre_open)다.
 * 열기 전 목차와 연 뒤 섹션 제목은 개수·순서·문자열이 같고 열기 전 뷰에는 본문 문장이 없다.
 * 두 상품(luck-deep·match-deep)을 모두 본다.
 */

import { expect, it, vi } from "vitest";

import { openReport } from "@/server/open-step/open-report";
import { loadReportSectionTitles } from "@/server/open-step/report-content";
import { getReportView } from "@/server/open-step/report-view";
import type { ReportView } from "@/server/open-step/report-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { describeError, found, settle } from "./support/assert-helpers";
import type { Settled } from "./support/assert-helpers";
import { FIXTURE_SUBJECTS, MISSING_SUBJECT_ID, fixtureReport } from "./support/fixtures";
import { leakedFragments } from "./support/forbidden";
import { preOpenPurchase, refundClaimedPurchase, refundedPurchase, unconfirmedPurchase } from "./support/purchase-rows";
import { allowAllAccess } from "./support/stubs";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";
// server-only 를 비우고 리포트 원천을 가짜로 바꾼다. 접근 판정은 언제나 허용한다.
// 구매 저장소는 이 파일이 deps 로 직접 넘기므로 모듈 대체는 서버 모듈을 불러오기 위한 것이다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("./support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);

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
  const clock = { now: () => plus(C, { hours: 2 }) };
  const request = new Request("http://localhost/api/open-step/open", { method: "POST" });

  const observed = [];
  for (const product of PRODUCTS) {
    const subjectId = FIXTURE_SUBJECTS[product][0];
    const store = createMemoryPurchaseStore([preOpenPurchase({ product, subjectId })]);
    const before = valueOf(await settle(() => getReportView(product, subjectId, { store })), `${product} 열기 전 getReportView`);
    const titles = valueOf(await settle(() => loadReportSectionTitles(product, subjectId)), `${product} 섹션 제목 읽기`);
    const opened = valueOf(
      await settle(() => openReport({ product, subjectId }, request, { store, clock, access: allowAllAccess })),
      `${product} 열어보기`,
    );
    const after = valueOf(await settle(() => getReportView(product, subjectId, { store })), `${product} 연 뒤 getReportView`);
    observed.push({ product, subjectId, before, titles, opened, after });
  }

  for (const { product, subjectId, before, titles, opened, after } of observed) {
    const preOpen = expectKind(before, "pre_open", `${product} 열기 전`);
    expect(opened.status, `${product} 열어보기 결과`).toBe("opened");
    const openedTitles = expectKind(after, "opened", `${product} 연 뒤`).sections.map((section) => section.title);
    // 세 배열이 모두 비어 있어도 서로 같으므로 픽스처 제목과도 견준다.
    const fixtureTitles = found(fixtureReport(product, subjectId), `${product} 픽스처 리포트`).sections.map((section) => section.title);
    expect(preOpen.toc, `${product} 목차와 섹션 제목 읽기`).toStrictEqual(titles);
    expect(titles, `${product} 섹션 제목 읽기와 연 뒤 섹션 제목`).toStrictEqual(openedTitles);
    expect(openedTitles, `${product} 연 뒤 섹션 제목과 픽스처 제목`).toStrictEqual(fixtureTitles);
    expect(leakedFragments(JSON.stringify(before)), `${product} 열기 전 뷰에 든 본문 문장`).toEqual([]);
  }
});
