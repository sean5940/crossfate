// @vitest-environment node
/**
 * 결과·궁합 페이지가 열기 전과 연 뒤에 무엇을 그리는지 본다.
 *
 * 페이지를 vitest 에서 렌더하려고 모듈 대체를 아래처럼 건다. 이유는 모두 페이지가 불러 가는 모듈이 요청 범위나 저장된 결과를 요구해서다.
 * - server-only: 루트에는 server-only 가 없어 apps/web 쪽 실제 경로로 건다. report-content 를 불러오는 데 필요하다.
 * - report-content-source: 리포트 원천을 가짜 리포트로 바꾼다.
 * - report-access: 어떤 요청에도 볼 수 있다고 답한다.
 * - purchase-store: 시험마다 새 메모리 저장소를 돌려준다.
 * - next/headers: 쿠키와 헤더가 빈 요청 범위를 준다. 소유 확인이 쿠키를 읽는다.
 * - next/navigation: 쿼리가 빈 `useSearchParams` 를 준다. 결제 폼이 라우터 맥락 없이 던진다.
 * - next/cache: 서버 액션의 `revalidatePath` 를 무동작으로 둔다.
 * - next/og: 이미지 대신 요소를 HTML 문자열로 만든 `Response` 를 준다.
 * - @/lib/db: `store()` 를 메모리 대역으로 바꾼다. 어떤 id 로 물어도 저장된 결과가 있는 것으로 답하고 구매 조회는 위 purchase-store 의 기록을 읽는다.
 *   서버 액션이 실제 파일 저장소에 구매를 쓰지 않게 하는 것이 첫째 이유다(이 파일의 페이지 렌더는 쓰기를 부르지 않는다).
 * next 모듈은 루트에서 풀리지 않아 `@/node_modules/next/…` 실제 경로로 건다.
 * 페이지 렌더는 클라이언트 컴포넌트가 읽는 문구 공급자를 직접 감싸 준다(page-env.ts).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getReportView } from "@/server/open-step/report-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";
import { screenOf } from "@/components/open-step/ux-key";

import { describeError, found, settle } from "./support/assert-helpers";
import { FIXTURE_SUBJECTS, fixtureReport } from "./support/fixtures";
import { htmlToText, leakedFragments } from "./support/forbidden";
import { missingBody, renderPage, standardSubject, uxKeysIn, watchLoadReportSections } from "./support/page-env";
import { openedPurchase, preOpenPurchase } from "./support/purchase-rows";
import { useStore } from "./support/store-holder";
import { expectMessagesMatchUxdr, expectUxKeysMatchRegistry, registryKey, UXDR_0002 } from "./support/ux-registry";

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

let sectionReads: Awaited<ReturnType<typeof watchLoadReportSections>>;

beforeEach(async () => {
  useStore(createMemoryPurchaseStore([]));
  sectionReads = await watchLoadReportSections();
});

afterEach(() => {
  sectionReads.restore();
});

const PRE_OPEN_ELEMENTS = ["report_area", "report_title", "toc_heading", "toc", "toc_item", "pre_open_notice", "open_button"] as const;
const BODY_ELEMENTS = ["section_title", "section_body"] as const;

/** 열기 전 구매로 상품 페이지를 렌더한 뒤 목차·안내·버튼만 있고 본문이 없는지 본다. */
async function expectPreOpenPage(product: PremiumProduct): Promise<void> {
  const subjectId = standardSubject(product);
  const screen = screenOf(product);
  useStore(createMemoryPurchaseStore([preOpenPurchase({ product, subjectId })]));

  const view = await settle(() => getReportView(product, subjectId));
  expect(view.ok, "getReportView 가 던지지 않아야 한다").toBe(true);
  const viewValue = view.ok ? view.value : { kind: "unchanged" };
  expect(viewValue.kind).toBe("pre_open");
  expect(viewValue).not.toHaveProperty("sections");

  const page = await settle(() => renderPage(product, subjectId));
  expect(page.ok, page.ok ? "" : describeError(page.error)).toBe(true);
  const html = page.ok ? page.value : "";
  const keys = uxKeysIn(html);
  for (const element of PRE_OPEN_ELEMENTS) expect(keys, `${element} Key`).toContain(registryKey(screen, element));
  for (const element of BODY_ELEMENTS) expect(keys, `${element} Key`).not.toContain(registryKey(screen, element));
  expect(leakedFragments(html), "열기 전 HTML 에 있는 본문 문장").toEqual([]);
  expect(sectionReads.calls(), "loadReportSections 호출 수").toBe(0);
}

describe("열기 전 결과·궁합 페이지", () => {
  it("TC-open-to-unlock-001 luck-deep 열기 전 리포트 자리는 목차·안내·버튼만 담고 본문 문장이 없다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리와 UXDR-0002 2절 문구
    expectUxKeysMatchRegistry();

    await expectPreOpenPage("luck-deep");
  });

  it("TC-open-to-unlock-002 match-deep 열기 전 리포트 자리는 목차·안내·버튼만 담고 본문 문장이 없다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리와 UXDR-0002 2절 문구
    expectUxKeysMatchRegistry();
    expect(screenOf("match-deep")).toBe("02");
    expect(screenOf("luck-deep")).toBe("01");

    await expectPreOpenPage("match-deep");
  });
});

describe("연 뒤 결과·궁합 페이지", () => {
  it("TC-open-to-unlock-011 연 리포트를 다시 요청하면 버튼과 안내 문구 없이 본문이 보인다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리와 UXDR-0002 2절 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();

    for (const product of ["luck-deep", "match-deep"] as const) {
      const subjectId = standardSubject(product);
      const screen = screenOf(product);
      const sectionCount = found(fixtureReport(product, subjectId), `가짜 리포트 ${product}`).sections.length;
      useStore(createMemoryPurchaseStore([openedPurchase(undefined, { product, subjectId })]));

      const view = await settle(() => getReportView(product, subjectId));
      expect(view.ok, `${product} getReportView 가 던지지 않아야 한다`).toBe(true);
      expect(view.ok ? view.value.kind : "던짐", `${product} 뷰 종류`).toBe("opened");

      const page = await settle(() => renderPage(product, subjectId));
      expect(page.ok, page.ok ? "" : describeError(page.error)).toBe(true);
      const html = page.ok ? page.value : "";
      const keys = uxKeysIn(html);
      for (const element of BODY_ELEMENTS) {
        const count = keys.filter((key) => key === registryKey(screen, element)).length;
        expect(count, `${product} ${element} 요소 수`).toBe(sectionCount);
      }
      expect(missingBody(html, product, subjectId), `${product} 화면에 안 보이는 본문 문장`).toEqual([]);
      for (const element of ["toc", "pre_open_notice", "open_button"] as const) {
        expect(keys, `${product} ${element} Key`).not.toContain(registryKey(screen, element));
      }
      expect(html, `${product} 안내 문구`).not.toContain(UXDR_0002.notice);
      expect(htmlToText(html), `${product} 안내 문구 텍스트`).not.toContain(UXDR_0002.notice);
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
