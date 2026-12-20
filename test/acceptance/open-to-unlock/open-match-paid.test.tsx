// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 방금 연 궁합 리포트에서 궁합 유료 항목과 본문이 한 번의 갱신으로 함께 나타나는지 jsdom 에서 확인한다.
 * 열기 전 문서에는 궁합 유료 항목 요소가 하나도 없다.
 * 열어보기 응답을 받으면 항목 묶음이 리포트 영역 바로 앞에 놓이고 본문과 같은 갱신에 나타난다.
 * 문서 변화를 MutationObserver 로 기록해서 본문은 있는데 항목은 없는 중간 문서가 없는지 본다.
 * 같은 컴포넌트를 luck-deep 으로 돌리면 응답의 paidItems 가 null 이라 궁합 요소가 생기지 않는다.
 *
 * fetch 는 openReport 와 httpStatusOf 로 응답하는 대역으로 바꿔 끼운다. 저장소는 메모리 저장소다.
 * openReport 가 리포트 원천과 궁합 유료 항목 원천을 읽으므로 server-only 와 두 원천 모듈을 바꾼다.
 * 접근 판정과 구매 저장소를 꺼내는 모듈도 바꿔서 운영 DB 쪽 import 가 수집을 깨뜨리지 않게 한다. 상대 경로는 이 파일 위치 기준이다.
 * 궁합 유료 항목 이름표가 비어 있으면 맨 앞의 가드에서 실패한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenStepReport } from "@/components/open-step/OpenStepReport";
import { OPEN_STEP_MESSAGES_KO, getMatchPaidItemsLabels } from "@/components/open-step/messages";
import type { MatchPaidItemsLabels } from "@/components/open-step/messages";
import { openStepReducer } from "@/components/open-step/open-step-state";
import type { OpenStepElement, OpenStepScreen } from "@/components/open-step/ux-key";
import type { MatchPaidItems } from "@/server/open-step/match-paid-items-source";
import { httpStatusOf, openReport } from "@/server/open-step/open-report";
import type { OpenReportResult } from "@/server/open-step/open-report";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import {
  C,
  React,
  SCREEN_OF_PRODUCT,
  allowAllAccess,
  expectLabelsFilled,
  expectMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  fetchFromOpenReport,
  fixtureMatchPaidItems,
  fixtureReport,
  found,
  keyed,
  keyedAll,
  plus,
  preOpenPurchase,
  recordMutations,
  scoreText,
  stubFetch,
} from "./support/widget-shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/match-paid-items")).matchPaidItemsSourceModule);
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("../../../integration_test/acceptance/open-to-unlock/support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule);

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

/** 궁합 유료 항목을 이루는 요소 일곱 개다. 화면 02 에만 있다. */
const MATCH_ELEMENTS: readonly OpenStepElement[] = [
  "match_paid_items",
  "match_score",
  "match_card",
  "match_card_label",
  "match_card_text",
  "match_advice_heading",
  "match_advice",
];

/** 상품 하나의 열기 전 구매와 그 구매를 읽고 쓰는 메모리 저장소다. fetch 는 같은 저장소로 openReport 를 부르고 서버 응답을 `answers` 에 쌓는다. */
function openWorld(product: PremiumProduct) {
  const purchase = preOpenPurchase({ product });
  const report = found(fixtureReport(product, purchase.subjectId), `픽스처 리포트 ${product}`);
  const store = createMemoryPurchaseStore([purchase]);
  const deps = { store, clock: { now: () => plus(C, { hours: 1 }) }, access: allowAllAccess };
  const answers: OpenReportResult[] = [];
  stubFetch(
    fetchFromOpenReport(async (input, request) => {
      const result = await openReport(input, request, deps);
      answers.push(result);
      return result;
    }, httpStatusOf),
  );
  return { purchase, report, answers, screen: SCREEN_OF_PRODUCT[product] };
}

function renderOpenStep(world: ReturnType<typeof openWorld>, labels: MatchPaidItemsLabels) {
  const { purchase, report } = world;
  return render(
    <OpenStepReport
      product={purchase.product}
      subjectId={purchase.subjectId}
      title={report.title}
      toc={report.sections.map((section) => section.title)}
      messages={OPEN_STEP_MESSAGES_KO}
      paidItemsLabels={labels}
    />,
  );
}

/** 문서에 있는 궁합 유료 항목 요소의 이름이다. 없으면 빈 배열이다. */
function presentMatchElements(container: HTMLElement, screen: OpenStepScreen): OpenStepElement[] {
  return MATCH_ELEMENTS.filter((element) => keyed(container, screen, element) !== null);
}

/** 항목 묶음이 리포트 영역 바로 앞에 있고 점수·카드·조언이 픽스처 값과 이름표 그대로인지 본다. */
function expectPaidItemsShown(container: HTMLElement, screen: OpenStepScreen, items: MatchPaidItems, labels: MatchPaidItemsLabels): void {
  const paid = found(keyed(container, screen, "match_paid_items"), "match_paid_items");
  const area = found(keyed(container, screen, "report_area"), "report_area");
  expect(paid.nextElementSibling, "match_paid_items 바로 뒤 형제는 report_area 다").toBe(area);

  const score = found(keyed(paid, screen, "match_score"), "match_score");
  expect(score.textContent, "점수 문구").toBe(scoreText(labels.score, items.score));

  const cards = keyedAll(paid, screen, "match_card");
  expect(cards, "카드 수").toHaveLength(items.cards.length);
  items.cards.forEach((card, index) => {
    const element = found(cards[index], `${index + 1}번째 match_card`);
    const label = found(keyed(element, screen, "match_card_label"), `${index + 1}번째 match_card_label`);
    const text = found(keyed(element, screen, "match_card_text"), `${index + 1}번째 match_card_text`);
    expect(label.textContent, `${index + 1}번째 카드 이름표`).toBe(labels[card.kind]);
    expect(text.textContent, `${index + 1}번째 카드 문장`).toBe(card.text);
  });

  const heading = found(keyed(paid, screen, "match_advice_heading"), "match_advice_heading");
  const advice = found(keyed(paid, screen, "match_advice"), "match_advice");
  expect(heading.textContent, "조언 머리말").toBe(labels.adviceHeading);
  expect(advice.textContent, "조언 문장").toBe(items.advice);
}

describe("방금 연 궁합 리포트", () => {
  it("TC-open-to-unlock-049 방금 연 match-deep 은 궁합 유료 항목과 본문이 한 번의 갱신으로 함께 나타난다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();
    const labels = getMatchPaidItemsLabels("ko");
    expectLabelsFilled(labels);

    const world = openWorld("match-deep");
    const { purchase, report, answers, screen } = world;
    const items = found(fixtureMatchPaidItems(purchase.subjectId), "픽스처 궁합 유료 항목");
    const sectionCount = report.sections.length;
    const { container } = renderOpenStep(world, labels);
    const button = found(keyed(container, screen, "open_button"), "open_button");
    expect(presentMatchElements(container, screen), "열기 전 문서의 궁합 유료 항목 요소").toEqual([]);

    const recorder = recordMutations(container, () => ({
      body: keyed(container, screen, "section_body") !== null,
      paid: keyed(container, screen, "match_paid_items") !== null,
    }));
    fireEvent.click(button);
    await waitFor(() => expect(keyedAll(container, screen, "section_body")).toHaveLength(sectionCount));
    const batches = recorder.stop();

    expect(found(answers[0], "서버 응답"), "서버 응답에 픽스처 궁합 유료 항목이 있다").toMatchObject({ status: "opened", paidItems: items });
    expectPaidItemsShown(container, screen, items, labels);
    expect(
      batches.filter((batch) => batch.seen.body && !batch.seen.paid),
      "본문만 있고 궁합 유료 항목이 없는 중간 문서",
    ).toEqual([]);
    expect(
      batches.some((batch) => batch.seen.body && batch.seen.paid),
      "본문과 궁합 유료 항목이 함께 있는 문서가 기록에 있다",
    ).toBe(true);

    const next = openStepReducer({ phase: "loading" }, { type: "succeeded", sections: report.sections, paidItems: items });
    expect(next, "리듀서가 한 번에 낸 상태").toEqual({ phase: "opened", sections: report.sections, paidItems: items });

    cleanup();
    const luck = openWorld("luck-deep");
    const luckRender = renderOpenStep(luck, labels);
    fireEvent.click(found(keyed(luckRender.container, luck.screen, "open_button"), "luck-deep open_button"));
    await waitFor(() => expect(keyedAll(luckRender.container, luck.screen, "section_body")).toHaveLength(luck.report.sections.length));
    expect(found(luck.answers[0], "luck-deep 서버 응답"), "luck-deep 서버 응답의 paidItems").toMatchObject({ status: "opened", paidItems: null });
    expect(presentMatchElements(luckRender.container, luck.screen), "luck-deep 연 뒤 문서의 궁합 유료 항목 요소").toEqual([]);
  });
});
