// @vitest-environment node
/**
 * 결제한 브라우저(세션 P)와 결제 기록이 없는 브라우저(세션 O)에서 열어보기를 눌렀을 때를 본다.
 * 누구나 열 수 있어야 해서 접근 판정은 대체하지 않고 실제 getReportAccess() 를 쓴다.
 * 결제한 브라우저에만 허용하는 판정이 남아 있으면 세션 O 의 요청이 403 을 받아 두 TC 가 실패한다.
 *
 * 이 파일의 모듈 대체는 report-pages.test.ts 와 두 곳이 다르다.
 * - report-access: 대체하지 않는다. 읽는 저장소는 @/lib/db 대체가 받는다.
 * - next/headers: 현재 세션의 쿠키를 낸다(support/sessions.ts). 페이지 렌더는 세션 P 로 한다.
 * route handler 와 접근 판정에는 쿠키를 cookie 헤더에 담은 Request 를 넘긴다.
 * 구매 저장소는 시험이 갈아 끼운 메모리 저장소다. 궁합 유료 항목 원천은 픽스처다.
 */

import { afterEach, expect, it, vi } from "vitest";

import { POST } from "@/app/api/open-step/open/route";
import type { OpenStepScreen } from "@/components/open-step/ux-key";
import { getReportAccess } from "@/server/open-step/report-access";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { found, settle, snap } from "./support/assert-helpers";
import { findAllByKey, findByKey, parseHtml } from "./support/dom-reading";
import { FIXTURE_SUBJECTS, fixtureReport } from "./support/fixtures";
import { fixtureMatchPaidItems } from "./support/match-paid-items";
import { renderPage } from "./support/page-env";
import { preOpenPurchase } from "./support/purchase-rows";
import { decisionOf, okValue, refundWorld } from "./support/refund-harness";
import { SESSION_O, requestOf, resetSession, sessionP, useSession } from "./support/sessions";
import type { BrowserSession } from "./support/sessions";
import { useStore } from "./support/store-holder";
import { C, HOUR_MS, plus } from "./support/times";
import { expectUxKeysMatchRegistry, registryKey } from "./support/ux-registry";

process.env.TZ = "UTC";
// 첫 페이지 렌더가 페이지 모듈 전체를 처음 불러와 기본 제한 시간 5초를 넘긴다.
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

afterEach(resetSession);

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const SCREEN_OF: Record<PremiumProduct, OpenStepScreen> = { "luck-deep": "01", "match-deep": "02" };

interface OpenBody {
  status?: unknown;
  sections?: unknown;
  paidItems?: unknown;
}

/** 열어보기 route 로 보내는 요청이다. 세션에 쿠키가 있으면 cookie 헤더에 담긴다. */
function openRequestOf(session: BrowserSession, product: PremiumProduct, subjectId: string): Request {
  return requestOf(session, "http://localhost/api/open-step/open", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ product, subjectId }),
  });
}

async function bodyOf(response: Response, what: string): Promise<OpenBody> {
  return okValue(await settle(() => response.json() as Promise<OpenBody>), `${what} 응답 본문 읽기`);
}

it("TC-open-to-unlock-010 두 세션에서 동시에 온 열어보기 요청 둘은 열람 시각 하나를 남긴다", async () => {
  for (const product of PRODUCTS) {
    const subjectId = FIXTURE_SUBJECTS[product][0];
    const expectedSections = found(fixtureReport(product, subjectId), `가짜 리포트 ${product}`).sections;
    const purchase = preOpenPurchase({ product, subjectId });
    const routeStore = createMemoryPurchaseStore([purchase]);
    useStore(routeStore);
    // 현재 세션은 쿠키 없는 O 로 두고 세션 P 는 요청의 cookie 헤더로만 만든다. 소유자 열쇠는 useSession 이 세운다.
    useSession(SESSION_O);

    const [settledFromP, settledFromO] = await Promise.all([
      settle(() => POST(openRequestOf(sessionP(), product, subjectId))),
      settle(() => POST(openRequestOf(SESSION_O, product, subjectId))),
    ]);
    const responseP = okValue(settledFromP, `${product} 세션 P 의 POST`);
    const responseO = okValue(settledFromO, `${product} 세션 O 의 POST`);
    const bodyP = await bodyOf(responseP, `${product} 세션 P`);
    const bodyO = await bodyOf(responseO, `${product} 세션 O`);

    // markOpened 두 번도 따로 동시에 부른다. 시계는 부를 때마다 1밀리초씩 늘어난다.
    const markPurchase = preOpenPurchase({ product, subjectId });
    const markStore = createMemoryPurchaseStore([markPurchase]);
    let tick = 0;
    const nextTick = () => new Date(plus(C, { hours: 2 }).getTime() + tick++);
    const [settledFirstMark, settledSecondMark] = await Promise.all([
      settle(() => markStore.markOpened(markPurchase.id, nextTick())),
      settle(() => markStore.markOpened(markPurchase.id, nextTick())),
    ]);
    const firstMark = okValue(settledFirstMark, `${product} 첫 번째 markOpened`);
    const secondMark = okValue(settledSecondMark, `${product} 두 번째 markOpened`);

    expect([responseP.status, responseO.status], `${product} 두 세션의 응답 상태`).toEqual([200, 200]);
    expect([bodyP.status, bodyO.status], `${product} 두 세션의 응답 status`).toEqual(["opened", "opened"]);
    expect(bodyP.sections, `${product} 세션 P 의 본문`).toEqual(expectedSections);
    expect(bodyO.sections, `${product} 세션 O 의 본문`).toEqual(expectedSections);
    expect([firstMark.result, secondMark.result].sort(), `${product} markOpened 두 결과`).toEqual(["already_opened", "opened"]);
    const openedAts = [firstMark, secondMark].map((mark) => ("openedAt" in mark ? mark.openedAt : null));
    expect(openedAts[0], `${product} markOpened 두 열람 시각`).toEqual(openedAts[1]);
    const firstRead = found(snap(routeStore, purchase.id).openedAt, `${product} 첫 번째 읽은 열람 시각`);
    const secondRead = found(snap(routeStore, purchase.id).openedAt, `${product} 두 번째 읽은 열람 시각`);
    expect(firstRead).toEqual(secondRead);
  }
});

it("TC-open-to-unlock-045 결제 기록이 없는 세션에서 누른 열어보기도 열람 시각을 남기고 그 뒤 환불은 열람함으로 거절된다", async () => {
  // V5 먼저 대조: uxkey: 레지스트리 Key. 이 TC 는 Key 만 쓰고 UXDR-0002·0003·0004 문구는 쓰지 않는다
  expectUxKeysMatchRegistry();

  for (const product of PRODUCTS) {
    const subjectId = FIXTURE_SUBJECTS[product][0];
    const report = found(fixtureReport(product, subjectId), `가짜 리포트 ${product}`);
    const expectedPaidItems = product === "match-deep" ? found(fixtureMatchPaidItems(subjectId), "궁합 유료 항목 픽스처") : null;
    const screen = SCREEN_OF[product];

    // 결제 확인을 요청 두 시간 전으로 둬서 열람 시각이 문의 접수 시각보다 뒤에 온다.
    const t0 = Date.now();
    const confirmedAt = new Date(t0 - 2 * HOUR_MS);
    const purchase = preOpenPurchase({ product, subjectId, paymentConfirmedAt: confirmedAt });
    const world = refundWorld(purchase);
    useStore(world.store);

    useSession(SESSION_O);
    const posted = okValue(await settle(() => POST(openRequestOf(SESSION_O, product, subjectId))), `${product} 세션 O 의 POST`);
    const t1 = Date.now();
    const body = await bodyOf(posted, `${product} 세션 O`);
    const canView = okValue(
      await settle(() => getReportAccess().canView(product, subjectId, openRequestOf(SESSION_O, product, subjectId))),
      `${product} 세션 O 의 canView`,
    );
    useSession(sessionP());
    const html = okValue(await settle(() => renderPage(product, subjectId)), `${product} 세션 P 의 페이지 렌더`);
    const refund = okValue(await world.run(plus(confirmedAt, { hours: 1 }), plus(new Date(t1), { hours: 1 })), `${product} runRefund`);

    expect(posted.status, `${product} 세션 O 의 POST 상태`).toBe(200);
    expect(body.status, `${product} 세션 O 의 응답 status`).toBe("opened");
    expect(body.sections, `${product} 세션 O 가 받은 본문`).toEqual(report.sections);
    expect(body.paidItems, `${product} 세션 O 가 받은 궁합 유료 항목`).toEqual(expectedPaidItems);
    const openedAt = found(snap(world.store, purchase.id).openedAt, `${product} 열람 시각`);
    expect(openedAt.getTime(), `${product} 열람 시각은 요청 시작 이후`).toBeGreaterThanOrEqual(t0);
    expect(openedAt.getTime(), `${product} 열람 시각은 응답 이전`).toBeLessThanOrEqual(t1);
    expect(canView, `${product} 세션 O 의 canView`).toBe(true);

    const dom = parseHtml(html);
    const shown = {
      sectionBodies: findAllByKey(dom.document, registryKey(screen, "section_body")).length,
      openButton: findByKey(dom.document, registryKey(screen, "open_button")) !== null,
      preOpenNotice: findByKey(dom.document, registryKey(screen, "pre_open_notice")) !== null,
      anyoneOpensNotice: findByKey(dom.document, registryKey(screen, "anyone_opens_notice")) !== null,
    };
    dom.close();
    expect(shown, `${product} 세션 P 의 페이지`).toEqual({
      sectionBodies: report.sections.length,
      openButton: false,
      preOpenNotice: false,
      anyoneOpensNotice: false,
    });

    expect(refund.outcome, `${product} 환불 결과`).toBe("rejected");
    expect(decisionOf(refund), `${product} 환불 거절 근거`).toMatchObject({ kind: "reject", reason: "opened", openedAt });
    expect(world.calls, `${product} 결제 취소 요청`).toHaveLength(0);
  }
});
