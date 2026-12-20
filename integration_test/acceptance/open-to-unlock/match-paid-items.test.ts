// @vitest-environment node
/**
 * match-deep 의 궁합 유료 항목(점수·카드·조언)이 열기 전에는 페이지와 이미지 요청 어디에도 없고 연 뒤에만 나오는지 본다.
 * 세션 P 는 결제한 브라우저이고 세션 O 는 결제 기록이 없는 브라우저다(support/sessions.ts).
 * 접근 판정은 실제 구현을 쓴다. 대체하면 세션 O 의 요청이 늘 통과해 두 세션 시험이 뜻을 잃는다.
 *
 * 모듈 대체는 report-pages.test.ts 머리 주석과 같은 목록이다. 궁합 유료 항목 원천은 support/match-paid-items.ts 의 픽스처다.
 * 실제 opengraph 응답은 그림이라 문장을 찾을 수 없다(시험에서는 대체한 next/og 가 요소를 HTML 로 바꿔 줄 뿐이다).
 * 이 경로는 `loadMatchPaidItems` 호출 수가 0 인지로만 본다. 이미지가 점수를 담는지는 상류 답을 기다리는 사안이다.
 *
 * 이름표(`getMatchPaidItemsLabels`)가 비어 있으면 금지 목록을 만드는 도우미가 던진다.
 * 던진 오류가 실패 사유로 나오지 않게 이름표를 쓰는 첫 줄보다 앞에서 `expectLabelsFilled` 를 부른다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { getMatchPaidItemsLabels } from "@/components/open-step/messages";
import type { MatchPaidItemsLabels } from "@/components/open-step/messages";
import type { MatchPaidItems } from "@/server/open-step/match-paid-items-source";
import { getReportView } from "@/server/open-step/report-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { found, settle } from "./support/assert-helpers";
import { findAllByKey, findByKey, parseHtml } from "./support/dom-reading";
import { leakedFragments } from "./support/forbidden";
import { fixtureMatchPaidItems } from "./support/match-paid-items";
import { labelProbes, scoreText, titleCollisions } from "./support/match-paid-forbidden";
import { absoluteModulePath, standardSubject, uxKeysIn } from "./support/page-env";
import { expectLabelsFilled, paidForbidden, watchLoadMatchPaidItems } from "./support/paid-guard";
import { preOpenPurchase } from "./support/purchase-rows";
import { okValue } from "./support/refund-harness";
import { SESSION_O, resetSession, sessionP, useSession } from "./support/sessions";
import type { BrowserSession } from "./support/sessions";
import { useStore } from "./support/store-holder";
import { C, plus } from "./support/times";
import { renderAs, renderBothSessions } from "./support/two-sessions";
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

let paidReads: Awaited<ReturnType<typeof watchLoadMatchPaidItems>>;

beforeEach(async () => {
  paidReads = await watchLoadMatchPaidItems();
});

afterEach(() => {
  paidReads.restore();
});
afterEach(resetSession);

const MATCH_OG_MODULE = "apps/web/app/[locale]/match/[id]/opengraph-image.tsx";

/** 화면 02 에만 있는 궁합 유료 항목 요소 일곱 개다. */
const MATCH_PAID_ELEMENTS = [
  "match_paid_items",
  "match_score",
  "match_card",
  "match_card_label",
  "match_card_text",
  "match_advice_heading",
  "match_advice",
] as const;

/** 세션을 고르고 궁합 opengraph 이미지 기본 export 를 부른다. */
async function matchOgAs(session: BrowserSession, subjectId: string): Promise<Response> {
  useSession(session);
  const ogModule = (await import(/* @vite-ignore */ absoluteModulePath(MATCH_OG_MODULE))) as {
    default: (props: { params: Promise<{ locale: string; id: string }> }) => Promise<Response> | Response;
  };
  return ogModule.default({ params: Promise.resolve({ locale: "ko", id: subjectId }) });
}

/** 세션 P 와 세션 O 순서로 궁합 opengraph 이미지를 부른다. */
async function matchOgBothSessions(subjectId: string): Promise<Response[]> {
  const fromP = await matchOgAs(sessionP(), subjectId);
  const fromO = await matchOgAs(SESSION_O, subjectId);
  return [fromP, fromO];
}

/** 연 뒤 궁합 페이지에 궁합 유료 항목이 report_area 바로 앞에 이름표와 함께 나온다고 단언한다. */
function expectPaidItemsShown(html: string, item: MatchPaidItems, labels: MatchPaidItemsLabels): void {
  const { document, close } = parseHtml(html);
  try {
    const paid = found(findByKey(document, registryKey("02", "match_paid_items")), "연 뒤 match_paid_items 요소");
    const area = found(findByKey(document, registryKey("02", "report_area")), "연 뒤 report_area 요소");
    expect(area.previousElementSibling === paid, "match_paid_items 가 report_area 바로 앞 형제인지").toBe(true);

    const score = found(findByKey(paid, registryKey("02", "match_score")), "match_score 요소");
    expect(score.textContent, "점수 문구").toBe(scoreText(labels.score, item.score));

    const cards = findAllByKey(paid, registryKey("02", "match_card"));
    expect(cards.length, "match_card 요소 수").toBe(item.cards.length);
    item.cards.forEach((card, index) => {
      const cardElement = found(cards[index], `${index + 1}번째 match_card 요소`);
      const label = found(findByKey(cardElement, registryKey("02", "match_card_label")), `${index + 1}번째 카드의 이름표`);
      const text = found(findByKey(cardElement, registryKey("02", "match_card_text")), `${index + 1}번째 카드의 문장`);
      expect(label.textContent, `${index + 1}번째 카드의 이름표 문구`).toBe(labels[card.kind]);
      expect(text.textContent, `${index + 1}번째 카드의 문장 문구`).toBe(card.text);
    });

    const heading = found(findByKey(paid, registryKey("02", "match_advice_heading")), "match_advice_heading 요소");
    const advice = found(findByKey(paid, registryKey("02", "match_advice")), "match_advice 요소");
    expect(heading.textContent, "조언 머리말 문구").toBe(labels.adviceHeading);
    expect(advice.textContent, "조언 문구").toBe(item.advice);
  } finally {
    close();
  }
}

it("TC-open-to-unlock-048 match-deep 열기 전 궁합 페이지에는 점수·카드·조언이 없고 연 뒤에는 있다", async () => {
  // V5 먼저 대조: uxkey: 레지스트리 Key. 이 TC 는 Key 만 쓰고 UXDR-0002·0003·0004 문구는 쓰지 않는다
  expectUxKeysMatchRegistry();

  // 가드: 이름표가 비어 있으면 아래 금지 목록 도우미가 던지므로 여기서 assertion 으로 멈춘다
  const labels = getMatchPaidItemsLabels("ko");
  expectLabelsFilled(labels);
  // 리포트 제목에 이름표 조각이 들어 있으면 열기 전에도 보이는 제목을 새는 것으로 잘못 센다
  expect(titleCollisions(labelProbes(labels)), "이름표 조각이 든 리포트 제목").toEqual([]);

  const product = "match-deep";
  const subjectId = standardSubject(product);
  const item = found(fixtureMatchPaidItems(subjectId), "궁합 유료 항목 픽스처");
  const purchase = preOpenPurchase({ product, subjectId });
  const store = createMemoryPurchaseStore([purchase]);
  useStore(store);

  // 관측은 계획 순서대로 모은다. 열기 전 페이지와 이미지 요청 → 뷰 → 열람 시각 채움 → 세션 O 에서 다시 렌더 → 뷰
  const preOpenPages = await settle(() => renderBothSessions(product, subjectId));
  const preOpenOgs = await settle(() => matchOgBothSessions(subjectId));
  const preOpenView = await settle(() => getReportView(product, subjectId));
  const readsBeforeOpen = paidReads.calls();
  const marked = await settle(() => store.markOpened(purchase.id, plus(C, { hours: 1 })));
  const openedPage = await settle(() => renderAs(SESSION_O, product, subjectId));
  const openedView = await settle(() => getReportView(product, subjectId));

  // 대조군: 연 뒤에는 같은 렌더에서 궁합 유료 항목이 보인다. 이 단언이 없으면 열기 전 0건이 빈 렌더로도 통과한다
  expect(okValue(marked, "markOpened").result, "열람 시각 채움 결과").toBe("opened");
  expectPaidItemsShown(okValue(openedPage, "연 뒤 세션 O 궁합 페이지 렌더"), item, labels);

  // 열기 전: 두 세션의 페이지에 궁합 유료 항목 Key 와 금지 문장과 이름표 조각이 없다
  const pages = okValue(preOpenPages, "열기 전 두 세션 궁합 페이지 렌더");
  const forbidden = [...paidForbidden(labels), ...labelProbes(labels)];
  for (const [name, html] of [
    ["세션 P", pages.p],
    ["세션 O", pages.o],
  ] as const) {
    const keys = uxKeysIn(html);
    for (const element of MATCH_PAID_ELEMENTS) expect(keys, `열기 전 ${name} ${element} Key`).not.toContain(registryKey("02", element));
    expect(leakedFragments(html, forbidden), `열기 전 ${name} 페이지에 있는 궁합 유료 항목 문장과 이름표`).toEqual([]);
  }
  expect(okValue(preOpenOgs, "열기 전 두 세션 opengraph 요청"), "opengraph 응답 수").toHaveLength(2);
  expect(readsBeforeOpen, "열기 전 요청 동안 loadMatchPaidItems 호출 수").toBe(0);

  // 뷰: 열기 전에는 paidItems 칸이 없고 연 뒤에는 픽스처와 같다
  const preView = okValue(preOpenView, "열기 전 getReportView");
  expect(preView.kind, "열기 전 뷰 종류").toBe("pre_open");
  expect(preView).not.toHaveProperty("paidItems");
  const view = okValue(openedView, "연 뒤 getReportView");
  expect(view.kind, "연 뒤 뷰 종류").toBe("opened");
  expect("paidItems" in view ? view.paidItems : undefined, "연 뒤 뷰의 paidItems").toEqual(item);
});
