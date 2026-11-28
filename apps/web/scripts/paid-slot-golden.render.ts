// @vitest-environment node
/**
 * 유료 안내 자리 골든을 렌더해 파일로 쓰는 vitest 러너다(ADR-0054 2.5). 직접 부르지 않는다.
 * `dump-paid-slot-golden.ts` 가 vitest 를 불러 이 파일 하나만 돌린다. 이름이 `*.test.ts` 가 아니라 단위 시험 게이트에는 들지 않는다.
 *
 * 렌더 길은 인수 시험의 결과 페이지 렌더 도움(`integration_test/acceptance/result-expectation-gap/page-render.ts`)이다.
 * 기준 커밋 B 에도 같은 도움이 있어 B 의 worktree 에서 그대로 돈다. 모듈 대체 머리는 그 도움의 안내와 TC-035 시험을 따른다.
 * 결과는 픽스처 대표 결과 `R_MAIN` 이고 만든 사람 문맥으로 렌더한다. 입력이 고정이라 다시 뽑아도 바이트까지 같다.
 * 구매 상태 셋(사지 않음·결제 확인 열기 전·연 구매) x ko·en 을 렌더하고 `01.paid_slot` 요소가 있는 경우만 파일로 쓴다.
 *
 * 인수 시험 도움은 tsc·eslint 범위 밖이라 경로를 글자로 이어 동적으로 불러온다. 글자 그대로 적으면 apps/web 타입 검사가 그 파일까지 따라간다.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, afterEach, expect, it, vi } from "vitest";

type Loaded = Record<string, (...args: never[]) => unknown> & Record<string, unknown>;

/** `integration_test/acceptance/` 아래 모듈을 이 파일 기준 상대 경로로 불러온다. */
function acceptance(rel: string): Promise<Loaded> {
  return import(/* @vite-ignore */ ["..", "..", "..", "integration_test", "acceptance", rel].join("/")) as Promise<Loaded>;
}

vi.setConfig({ testTimeout: 300_000 });
vi.mock("@/i18n/config", async (importOriginal) =>
  ((await acceptance("result-expectation-gap/support/english-context")).englishConfigModule as (original: unknown) => object)(await importOriginal()),
);
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await acceptance("result-expectation-gap/support/reading-fixture")).readingSourceModule as object);
vi.mock("@/server/result-view/request-cookie", async () => (await acceptance("result-expectation-gap/support/browser-context")).requestCookieModule as object);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) =>
  ((await acceptance("result-expectation-gap/support/store-swap")).reactionStoreModule as (original: unknown) => object)(await importOriginal()),
);
vi.mock("@/server/purchases/purchase-store", async () => (await acceptance("result-expectation-gap/support/store-swap")).holderPurchaseStoreModule as object);
vi.mock("@/server/open-step/report-content-source", async () => (await acceptance("result-expectation-gap/report-source-ids")).reportContentSourceModule as object);
vi.mock("@/node_modules/next/headers.js", async () => (await acceptance("open-to-unlock/support/sessions")).nextHeadersSessionModule as object);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...((await acceptance("open-to-unlock/support/page-env")).navigationHooks as object),
}));
vi.mock("@/node_modules/next/cache.js", async () => (await acceptance("open-to-unlock/support/page-env")).nextCacheModule as object);
vi.mock("@/node_modules/next/og.js", async () => (await acceptance("open-to-unlock/support/page-env")).nextOgModule as object);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...((await acceptance("result-expectation-gap/page-render")).pageLibDbModule as object),
}));

afterEach(async () => {
  ((await acceptance("result-expectation-gap/page-render")).resetRenderContext as () => void)();
});
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const PAID_SLOT_KEY = "ux.result_expectation_gap.01.paid_slot";
const STATES = [
  { state: "guide_card", purchase: "none" },
  { state: "pre_open", purchase: "before-open" },
  { state: "opened", purchase: "opened" },
] as const;
const LOCALES = ["ko", "en"] as const;

it("유료 안내 자리 골든을 렌더해 쓴다", async () => {
  const outDir = process.env.PAID_SLOT_GOLDEN_OUT ?? "";
  const sourceCommit = process.env.PAID_SLOT_GOLDEN_SOURCE ?? "";
  expect(outDir, "PAID_SLOT_GOLDEN_OUT").not.toBe("");
  expect(sourceCommit, "PAID_SLOT_GOLDEN_SOURCE").toMatch(/^[0-9a-f]{40}$/);

  const render = await acceptance("result-expectation-gap/page-render");
  const swap = await acceptance("result-expectation-gap/support/store-swap");
  const browserContext = await acceptance("result-expectation-gap/support/browser-context");
  const reading = await acceptance("result-expectation-gap/support/html-reading");
  // 옛 TC-008 처럼 대표 결과 R_MAIN 을 렌더한다. 고정 id(`golden-result`)에는 읽기 원천이 없어 페이지가 404 다.
  // 고른 id 는 골든 머리 주석에 적어 견주는 시험이 같은 결과를 렌더하게 한다.
  const heads = await acceptance("result-expectation-gap/head-checks");
  const { R_MAIN } = (await (heads.loadRepresentatives as () => Promise<{ R_MAIN: string | null }>)());
  expect(R_MAIN, "R_MAIN").not.toBeNull();
  const resultId = R_MAIN ?? "";
  // 인수 시험 도움의 `use*` 는 React 훅이 아니라 대체 저장소·문맥을 고르는 함수다. 린트 훅 규칙에 걸리지 않게 이름을 바꿔 받는다.
  const selectStore = swap.useStore as (store: unknown) => void;
  const purchaseStoreFor = swap.purchaseStoreFor as (state: string, id: string) => unknown;
  const selectRenderContext = render.useRenderContext as (context: unknown, id: string) => void;
  const resetRenderContext = render.resetRenderContext as () => void;
  const creatorContext = browserContext.creatorContext as (id: string) => unknown;
  const renderResultHtml = render.renderResultHtml as (locale: string, id: string) => Promise<string>;
  const parseHtml = reading.parseHtml as (html: string) => { document: Document; close: () => void };

  mkdirSync(outDir, { recursive: true });
  const report: string[] = [];
  for (const locale of LOCALES) {
    for (const { state, purchase } of STATES) {
      selectStore(purchaseStoreFor(purchase, resultId));
      selectRenderContext(creatorContext(resultId), resultId);
      const html = await renderResultHtml(locale, resultId);
      resetRenderContext();
      const { document, close } = parseHtml(html);
      const slots = document.querySelectorAll(`[data-ux-key="${PAID_SLOT_KEY}"]`);
      expect(slots.length, `${state}.${locale} 의 paid_slot 요소 수`).toBeLessThanOrEqual(1);
      const slot = slots[0];
      if (slot === undefined) {
        report.push(`${state}.${locale}: paid_slot 없음, 쓰지 않음`);
        close();
        continue;
      }
      const head = `<!-- sourceCommit: ${sourceCommit} state: ${state} locale: ${locale} resultId: ${resultId} -->`;
      writeFileSync(join(outDir, `${state}.${locale}.html`), `${head}\n${slot.innerHTML}\n`);
      report.push(`${state}.${locale}: ${slot.innerHTML.length}자`);
      close();
    }
  }
  console.log(`PAID_SLOT_GOLDEN ${report.join(" / ")}`);
});
