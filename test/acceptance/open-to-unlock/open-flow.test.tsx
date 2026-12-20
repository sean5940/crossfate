// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 열어보기 버튼을 누른 뒤의 화면을 jsdom 에서 확인한다.
 * 성공하면 같은 리포트 영역이 본문으로 바뀌고 초점이 첫 섹션 제목으로 간다.
 * 저장이 실패하면 오류 문구와 눌리는 버튼이 남고 다시 누르면 열린다.
 * 열기 전 안내 문구와 누구나 열기 고지는 연 뒤에 없어지고 저장이 실패한 뒤에는 그대로 남는다.
 * luck-deep 화면에는 궁합 유료 항목 요소가 생기지 않는다.
 *
 * fetch 는 openReport 와 httpStatusOf 로 응답하는 대역으로 바꿔 끼운다. 저장소는 메모리 저장소다.
 * openReport 가 리포트 원천을 읽으므로 server-only 와 원천 모듈을 바꾼다.
 * 접근 판정과 구매 저장소를 꺼내는 모듈도 바꿔서 운영 DB 쪽 import 가 수집을 깨뜨리지 않게 한다. 상대 경로는 이 파일 위치 기준이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenStepReport } from "@/components/open-step/OpenStepReport";
import { OPEN_STEP_MESSAGES_KO } from "@/components/open-step/messages";
import { httpStatusOf, openReport } from "@/server/open-step/open-report";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import {
  C,
  React,
  SCREEN_OF_PRODUCT,
  UXDR_0002,
  allowAllAccess,
  expectMessagesMatchUxdr,
  expectNoticeMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  fetchFromOpenReport,
  fixtureReport,
  follows,
  found,
  keyed,
  keyedAll,
  plus,
  preOpenPurchase,
  snap,
  stubFetch,
} from "./support/widget-shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("../../../integration_test/acceptance/open-to-unlock/support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule);

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

/** 열기 전 구매 하나와 그 구매를 읽고 쓰는 메모리 저장소다. fetch 는 같은 저장소로 openReport 를 부른다. */
function openWorld() {
  const purchase = preOpenPurchase();
  const report = found(fixtureReport(purchase.product, purchase.subjectId), "픽스처 리포트");
  const store = createMemoryPurchaseStore([purchase]);
  const deps = { store, clock: { now: () => plus(C, { hours: 1 }) }, access: allowAllAccess };
  const fetchFn = stubFetch(fetchFromOpenReport((input, request) => openReport(input, request, deps), httpStatusOf));
  return { purchase, report, store, fetchFn, screen: SCREEN_OF_PRODUCT[purchase.product] };
}

function renderOpenStep(world: ReturnType<typeof openWorld>) {
  const { purchase, report } = world;
  return render(
    <OpenStepReport
      product={purchase.product}
      subjectId={purchase.subjectId}
      title={report.title}
      toc={report.sections.map((section) => section.title)}
      messages={OPEN_STEP_MESSAGES_KO}
    />,
  );
}

/** fetch 호출이 보낸 본문이다. 문자열이 아니거나 JSON 이 아니면 undefined 다. */
function sentBody(init: RequestInit | undefined): unknown {
  if (typeof init?.body !== "string") return undefined;
  try {
    return JSON.parse(init.body);
  } catch {
    return undefined;
  }
}

describe("열어보기 버튼을 누른 뒤", () => {
  it("TC-open-to-unlock-008 버튼을 누르면 같은 리포트 자리가 본문으로 바뀌고 초점이 첫 섹션 제목으로 간다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();
    expectNoticeMessagesMatchUxdr();

    const world = openWorld();
    const { purchase, report, store, fetchFn, screen } = world;
    const sectionCount = report.sections.length;
    const { container } = renderOpenStep(world);
    const button = found(keyed(container, screen, "open_button"), "open_button");
    found(keyed(container, screen, "anyone_opens_notice"), "열기 전 anyone_opens_notice");

    fireEvent.click(button);
    await waitFor(() => expect(keyedAll(container, screen, "section_body")).toHaveLength(sectionCount));

    const areas = keyedAll(container, screen, "report_area");
    expect(areas, "report_area 는 하나만 남는다").toHaveLength(1);
    const area = found(areas[0], "report_area");
    expect(keyedAll(area, screen, "section_title"), "report_area 안의 section_title").toHaveLength(sectionCount);
    expect(keyedAll(area, screen, "section_body"), "report_area 안의 section_body").toHaveLength(sectionCount);
    expect(keyed(container, screen, "toc"), "toc").toBeNull();
    expect(keyed(container, screen, "pre_open_notice"), "pre_open_notice").toBeNull();
    expect(keyed(container, screen, "anyone_opens_notice"), "anyone_opens_notice").toBeNull();
    expect(keyed(container, screen, "open_button"), "open_button").toBeNull();
    expect(keyed(container, screen, "match_paid_items"), "match_paid_items").toBeNull();

    const firstTitle = found(keyedAll(container, screen, "section_title")[0], "첫 section_title");
    await waitFor(() => expect(document.activeElement, "초점").toBe(firstTitle));
    expect(firstTitle.getAttribute("tabindex"), "첫 section_title 의 tabindex").toBe("-1");

    expect(fetchFn, "fetch 호출 수").toHaveBeenCalledTimes(1);
    const [input, init] = found(fetchFn.mock.calls[0], "첫 fetch 호출");
    expect(String(input), "요청 주소").toBe("/api/open-step/open");
    expect(init?.method, "요청 방식").toBe("POST");
    expect(sentBody(init), "요청 본문").toEqual({ product: purchase.product, subjectId: purchase.subjectId });

    expect(snap(store, purchase.id).openedAt, "저장소의 openedAt").not.toBeNull();
  });

  it("TC-open-to-unlock-013 저장 실패 응답을 받은 화면은 오류 문구와 누를 수 있는 버튼을 보이고 다시 누르면 열린다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();
    expectNoticeMessagesMatchUxdr();

    const world = openWorld();
    const { report, store, screen } = world;
    const sectionCount = report.sections.length;
    store.failNext("markOpened");
    const { container } = renderOpenStep(world);
    const firstButton = found(keyed<HTMLButtonElement>(container, screen, "open_button"), "첫 open_button");

    fireEvent.click(firstButton);
    const error = await waitFor(() => found(keyed(container, screen, "open_error"), "open_error"));
    const button = found(keyed<HTMLButtonElement>(container, screen, "open_button"), "오류 뒤 open_button");

    expect(error.textContent, "오류 문구").toBe(UXDR_0002.errorServer);
    expect(error.getAttribute("role"), "오류 요소의 role").toBe("alert");
    expect(follows(button, error), "오류 문구는 버튼 뒤에 온다").toBe(true);
    expect(button.disabled, "버튼이 눌리는 상태다").toBe(false);
    expect(keyed(container, screen, "pre_open_notice"), "안내 문구가 그대로 있다").not.toBeNull();
    expect(keyed(container, screen, "anyone_opens_notice"), "누구나 열기 고지가 그대로 있다").not.toBeNull();
    expect(keyedAll(container, screen, "section_body"), "본문이 없다").toHaveLength(0);
    expect(keyed(container, screen, "match_paid_items"), "궁합 유료 항목이 없다").toBeNull();

    fireEvent.click(button);
    await waitFor(() => expect(keyedAll(container, screen, "section_body")).toHaveLength(sectionCount));
    expect(keyed(container, screen, "open_error"), "다시 연 뒤 오류 문구").toBeNull();
  });
});
