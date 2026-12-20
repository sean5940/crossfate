// @vitest-environment node
/**
 * 결과·궁합 페이지가 열기 전과 연 뒤에 무엇을 그리는지 두 세션에서 본다.
 * 세션 P 는 결제한 브라우저이고 세션 O 는 결제 기록이 없는 브라우저다(support/sessions.ts).
 * 접근 판정은 실제 구현을 쓴다. 대체하면 결제한 브라우저만 막는 구현이 있어도 세션 O 가 늘 통과해 두 세션 시험이 뜻을 잃는다.
 *
 * 페이지를 vitest 에서 렌더하려고 모듈 대체를 아래처럼 건다. 이유는 모두 페이지가 불러 가는 모듈이 요청 범위나 저장된 결과를 요구해서다.
 * - server-only: 루트에는 server-only 가 없어 apps/web 쪽 실제 경로로 건다. report-content 를 불러오는 데 필요하다.
 * - report-content-source: 리포트 원천을 가짜 리포트로 바꾼다.
 * - match-paid-items-source: 궁합 유료 항목 원천을 가짜 값으로 바꾼다. 궁합 페이지가 이 원천을 부를 수 있다.
 * - purchase-store: 시험마다 새 메모리 저장소를 돌려준다.
 * - next/headers: 현재 세션의 쿠키와 헤더를 준다. 소유 확인이 쿠키를 읽는다. 세션은 시험이 `useSession` 으로 고른다.
 * - next/navigation: 쿼리가 빈 `useSearchParams` 를 준다. 결제 폼이 라우터 맥락 없이 던진다.
 * - next/cache: 서버 액션의 `revalidatePath` 를 무동작으로 둔다.
 * - next/og: 이미지 대신 요소를 HTML 문자열로 만든 `Response` 를 준다.
 * - @/lib/db: `store()` 를 메모리 대역으로 바꾼다. 어떤 id 로 물어도 저장된 결과가 있는 것으로 답하고 구매 조회는 위 purchase-store 의 기록을 읽는다.
 *   서버 액션이 실제 파일 저장소에 구매를 쓰지 않게 하는 것이 첫째 이유다(이 파일의 페이지 렌더는 쓰기를 부르지 않는다).
 * next 모듈은 루트에서 풀리지 않아 `@/node_modules/next/…` 실제 경로로 건다.
 * 페이지 렌더는 클라이언트 컴포넌트가 읽는 문구 공급자를 직접 감싸 준다(page-env.ts).
 * 첫 페이지 렌더가 페이지 모듈 전체를 불러오느라 기본 5초를 넘기므로 파일 머리에서 시간 제한을 늘린다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { screenOf } from "@/components/open-step/ux-key";
import { getReportView } from "@/server/open-step/report-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { describeError, found, settle } from "./support/assert-helpers";
import { findAllByKey, findByKey, parseHtml, phrasesIn } from "./support/dom-reading";
import { FIXTURE_SUBJECTS, fixtureReport } from "./support/fixtures";
import { leakedFragments } from "./support/forbidden";
import { missingBody, renderPage, standardSubject, uxKeysIn, watchLoadReportSections } from "./support/page-env";
import { PAYER_ONLY_PATTERNS } from "./support/phrases";
import { openedPurchase, preOpenPurchase } from "./support/purchase-rows";
import { sameReportArea } from "./support/report-area";
import { resetSession } from "./support/sessions";
import { useStore } from "./support/store-holder";
import { renderBothSessions } from "./support/two-sessions";
import type { SessionPages } from "./support/two-sessions";
import { UXDR_0003 } from "./support/ux-copy";
import { expectMessagesMatchUxdr, expectNoticeMessagesMatchUxdr, expectUxKeysMatchRegistry, registryKey, UXDR_0002 } from "./support/ux-registry";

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

let sectionReads: Awaited<ReturnType<typeof watchLoadReportSections>>;

beforeEach(async () => {
  useStore(createMemoryPurchaseStore([]));
  sectionReads = await watchLoadReportSections();
});

afterEach(() => {
  sectionReads.restore();
});
afterEach(resetSession);

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const PRE_OPEN_ELEMENTS = [
  "report_area",
  "report_title",
  "toc_heading",
  "toc",
  "toc_item",
  "pre_open_notice",
  "anyone_opens_notice",
  "open_button",
] as const;
const BODY_ELEMENTS = ["section_title", "section_body"] as const;

/** 두 세션의 HTML 을 이름과 함께 차례로 돌려준다. */
function namedPages(pages: SessionPages): ReadonlyArray<readonly [string, string]> {
  return [
    ["세션 P", pages.p],
    ["세션 O", pages.o],
  ];
}

/** 두 세션 렌더가 던지지 않았다고 먼저 단언하고 HTML 둘을 꺼낸다. */
async function renderBoth(product: PremiumProduct, subjectId: string): Promise<SessionPages> {
  const pages = await settle(() => renderBothSessions(product, subjectId));
  expect(pages.ok, pages.ok ? "" : `${product} ${describeError(pages.error)}`).toBe(true);
  return pages.ok ? pages.value : { p: "", o: "" };
}

/** 열기 전 구매로 상품 페이지를 두 세션에서 렌더한 뒤 목차·안내·고지·버튼만 있고 본문이 없는지 본다. */
async function expectPreOpenPages(product: PremiumProduct): Promise<void> {
  const subjectId = standardSubject(product);
  const screen = screenOf(product);
  useStore(createMemoryPurchaseStore([preOpenPurchase({ product, subjectId })]));

  const view = await settle(() => getReportView(product, subjectId));
  expect(view.ok, view.ok ? "" : `getReportView 가 던지지 않아야 한다: ${describeError(view.error)}`).toBe(true);
  const viewValue = view.ok ? view.value : { kind: "unchanged" };
  expect(viewValue.kind).toBe("pre_open");
  expect(viewValue).not.toHaveProperty("sections");
  expect(viewValue).not.toHaveProperty("paidItems");

  const pages = await renderBoth(product, subjectId);
  for (const [name, html] of namedPages(pages)) {
    const keys = uxKeysIn(html);
    for (const element of PRE_OPEN_ELEMENTS) expect(keys, `${name} ${element} Key`).toContain(registryKey(screen, element));
    for (const element of BODY_ELEMENTS) expect(keys, `${name} ${element} Key`).not.toContain(registryKey(screen, element));
    expect(leakedFragments(html), `${name} HTML 에 있는 본문 문장`).toEqual([]);
  }
  expect(sectionReads.calls(), "loadReportSections 호출 수").toBe(0);
  expect(sameReportArea(pages.p, pages.o, screen), "두 세션의 report_area HTML").toBe(true);
}

describe("열기 전 결과·궁합 페이지", () => {
  it("TC-open-to-unlock-001 luck-deep 열기 전 결과 페이지는 두 세션 모두 목차·안내·고지·버튼만 담고 본문 문장이 없다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003 문구
    expectUxKeysMatchRegistry();
    expectNoticeMessagesMatchUxdr();

    await expectPreOpenPages("luck-deep");
  });

  it("TC-open-to-unlock-002 match-deep 열기 전 궁합 페이지는 두 세션 모두 목차·안내·고지·버튼만 담고 본문 문장이 없다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003 문구
    expectUxKeysMatchRegistry();
    expectNoticeMessagesMatchUxdr();
    expect(screenOf("match-deep")).toBe("02");
    expect(screenOf("luck-deep")).toBe("01");

    await expectPreOpenPages("match-deep");
  });
});

describe("연 뒤 결과·궁합 페이지", () => {
  it("TC-open-to-unlock-011 연 리포트를 두 세션에서 다시 요청하면 버튼·안내·고지 없이 본문이 보인다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();
    expectNoticeMessagesMatchUxdr();

    for (const product of PRODUCTS) {
      const subjectId = standardSubject(product);
      const screen = screenOf(product);
      const sectionCount = found(fixtureReport(product, subjectId), `가짜 리포트 ${product}`).sections.length;
      useStore(createMemoryPurchaseStore([openedPurchase(undefined, { product, subjectId })]));

      const view = await settle(() => getReportView(product, subjectId));
      expect(view.ok, `${product} getReportView 가 던지지 않아야 한다`).toBe(true);
      expect(view.ok ? view.value.kind : "던짐", `${product} 뷰 종류`).toBe("opened");

      const pages = await renderBoth(product, subjectId);
      for (const [name, html] of namedPages(pages)) {
        const keys = uxKeysIn(html);
        for (const element of BODY_ELEMENTS) {
          const count = keys.filter((key) => key === registryKey(screen, element)).length;
          expect(count, `${product} ${name} ${element} 요소 수`).toBe(sectionCount);
        }
        expect(missingBody(html, product, subjectId), `${product} ${name} 화면에 안 보이는 본문 문장`).toEqual([]);
        for (const element of ["toc", "pre_open_notice", "anyone_opens_notice", "open_button"] as const) {
          expect(keys, `${product} ${name} ${element} Key`).not.toContain(registryKey(screen, element));
        }
        expect(phrasesIn(html, [UXDR_0002.notice, UXDR_0003.anyoneOpensNotice]), `${product} ${name} 안내 문구와 고지 문구`).toEqual([]);
      }
      expect(sameReportArea(pages.p, pages.o, screen), `${product} 두 세션의 report_area HTML`).toBe(true);
    }
  });
});

describe("열기 전 누구나 열기 고지", () => {
  it("TC-open-to-unlock-046 열기 전 결과·궁합 페이지는 두 세션 모두 누구나 열기 고지를 버튼 바로 앞에 둔다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003 문구
    expectUxKeysMatchRegistry();
    expectNoticeMessagesMatchUxdr();

    const observed = [];
    for (const product of PRODUCTS) {
      const subjectId = standardSubject(product);
      useStore(createMemoryPurchaseStore([preOpenPurchase({ product, subjectId })]));
      observed.push({ product, screen: screenOf(product), pages: await renderBoth(product, subjectId) });
    }

    for (const { product, screen, pages } of observed) {
      for (const [name, html] of namedPages(pages)) {
        const { document, close } = parseHtml(html);
        try {
          const notices = findAllByKey(document, registryKey(screen, "anyone_opens_notice"));
          expect(notices.length, `${product} ${name} 누구나 열기 고지 요소 수`).toBe(1);
          const notice = found(notices[0], `${product} ${name} 누구나 열기 고지 요소`);
          const area = found(findByKey(document, registryKey(screen, "report_area")), `${product} ${name} report_area`);
          expect(area.contains(notice), `${product} ${name} 고지가 report_area 안에 있는지`).toBe(true);
          expect(notice.textContent, `${product} ${name} 고지 문구`).toBe(UXDR_0003.anyoneOpensNotice);
          expect(notice.nextElementSibling?.getAttribute("data-ux-key") ?? null, `${product} ${name} 고지 바로 뒤 요소`).toBe(
            registryKey(screen, "open_button"),
          );
        } finally {
          close();
        }
        expect(phrasesIn(html, PAYER_ONLY_PATTERNS), `${product} ${name} 결제한 사람만 열 수 있다는 표현`).toEqual([]);
      }
      expect(sameReportArea(pages.p, pages.o, screen), `${product} 두 세션의 report_area HTML`).toBe(true);
    }
  });
});

describe("열기 전 구매 여섯 건 렌더", () => {
  const targets = (Object.keys(FIXTURE_SUBJECTS) as PremiumProduct[]).flatMap((product) =>
    FIXTURE_SUBJECTS[product].map((subjectId) => ({ product, subjectId })),
  );

  /** 구매를 저장소에 넣고 여섯 건을 차례로 렌더한다. 던진 렌더는 `ok: false` 로 남는다. */
  async function renderAll(purchases: PurchaseRecord[]) {
    useStore(createMemoryPurchaseStore(purchases));
    const rendered = [];
    for (const target of targets) rendered.push({ ...target, page: await settle(() => renderPage(target.product, target.subjectId)) });
    return rendered;
  }

  it("TC-open-to-unlock-041 열기 전 구매 픽스처를 결과·궁합 페이지로 렌더한 본문 노출이 0건이다", async () => {
    const preOpen = await renderAll(targets.map((target) => preOpenPurchase(target)));
    const opened = await renderAll(targets.map((target) => openedPurchase(undefined, target)));

    const exposed = preOpen.reduce((sum, { page }) => sum + (page.ok ? leakedFragments(page.value).length : 0), 0);
    console.info(`본문 노출 건수: ${exposed} / 렌더 ${preOpen.length}`);

    for (const { product, subjectId, page } of opened) {
      expect(page.ok, page.ok ? "" : describeError(page.error)).toBe(true);
      expect(missingBody(page.ok ? page.value : "", product, subjectId), `${product} ${subjectId} 연 상태에서 안 보이는 본문 문장`).toEqual([]);
    }
    for (const { page } of preOpen) expect(page.ok, page.ok ? "" : describeError(page.error)).toBe(true);
    expect(preOpen.length).toBe(6);
    expect(exposed).toBe(0);
  });
});
