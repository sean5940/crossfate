// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 열어보기 버튼이 응답을 기다리는 동안과 네트워크가 끊겼을 때의 화면을 jsdom 에서 확인한다.
 * 기다리는 동안에는 진행 중 표시가 보이고 요청이 하나만 나간다.
 * 끊긴 채 누르면 오프라인 문구가 보이고 저장소는 건드리지 않으며 연결이 돌아온 뒤 다시 누르면 열린다.
 *
 * 가짜 타이머는 실패를 만드는 첫 누름 전에 켜서 실패 처리 중 예약된 재시도 타이머도 가짜 시계에 걸리게 한다.
 * setTimeout 류 넷만 대체하고 그동안 RTL 의 waitFor 대신 시계를 조금씩 흘리며 찾는 도우미를 쓴다.
 * openReport 가 리포트 원천을 읽으므로 server-only 와 원천 모듈을 바꾼다.
 * 접근 판정과 구매 저장소를 꺼내는 모듈도 바꿔서 운영 DB 쪽 import 가 수집을 깨뜨리지 않게 한다. 상대 경로는 이 파일 위치 기준이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역·타이머 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenStepReport } from "@/components/open-step/OpenStepReport";
import { OPEN_STEP_MESSAGES_KO } from "@/components/open-step/messages";
import { openStepReducer } from "@/components/open-step/open-step-state";
import { httpStatusOf, openReport } from "@/server/open-step/open-report";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import {
  C,
  React,
  SCREEN_OF_PRODUCT,
  UXDR_0002,
  allowAllAccess,
  expectMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  fetchFromOpenReport,
  fixtureReport,
  found,
  keyed,
  keyedAll,
  plus,
  preOpenPurchase,
  snap,
  stubFetch,
  stubFetchOffline,
  stubFetchPending,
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
  vi.useRealTimers();
});

/** 열기 전 구매 하나와 그 구매를 읽고 쓰는 메모리 저장소다. fetch 는 시험이 정한다. */
function statesWorld() {
  const purchase = preOpenPurchase();
  const report = found(fixtureReport(purchase.product, purchase.subjectId), "픽스처 리포트");
  const store = createMemoryPurchaseStore([purchase]);
  const deps = { store, clock: { now: () => plus(C, { hours: 1 }) }, access: allowAllAccess };
  return { purchase, report, store, deps, screen: SCREEN_OF_PRODUCT[purchase.product] };
}

function renderOpenStep(world: ReturnType<typeof statesWorld>) {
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

/**
 * 가짜 타이머가 켜진 동안 쓰는 대기 도우미다. waitFor 는 폴링과 시간 초과에 setTimeout 을 써서 가짜 시계 아래에서 멈출 수 있다.
 * 시계를 10ms 씩 흘리며 요소를 찾고 100번을 넘기면 assertion 실패를 낸다.
 */
async function advanceUntilFound<T extends Element>(find: () => T | null, what: string): Promise<T> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const element = find();
    if (element !== null) return element;
    await vi.advanceTimersByTimeAsync(10);
  }
  return found(find(), what);
}

describe("열어보기 버튼의 진행 중과 오프라인 상태", () => {
  it("TC-open-to-unlock-014 네트워크가 끊긴 채 누르면 본문 없이 오프라인 문구가 보이고 연결 뒤 다시 누르면 열린다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리와 UXDR-0002 2절 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();

    const world = statesWorld();
    const { purchase, report, store, deps, screen } = world;
    const sectionCount = report.sections.length;
    const markOpened = vi.spyOn(store, "markOpened");
    stubFetchOffline();
    // 실패 처리 중 예약되는 재시도 타이머까지 가짜 시계에 걸리도록 첫 누름 전에 켠다.
    vi.useFakeTimers({ toFake: ["setTimeout", "setInterval", "clearTimeout", "clearInterval"] });
    const { container } = renderOpenStep(world);
    const firstButton = found(keyed<HTMLButtonElement>(container, screen, "open_button"), "첫 open_button");

    fireEvent.click(firstButton);
    const error = await advanceUntilFound(() => keyed(container, screen, "open_error"), "open_error");
    const button = found(keyed<HTMLButtonElement>(container, screen, "open_button"), "오프라인 뒤 open_button");

    expect(error.textContent, "오프라인 문구").toBe(UXDR_0002.errorOffline);
    expect(button.disabled, "버튼이 눌리는 상태다").toBe(false);
    expect(keyedAll(container, screen, "section_body"), "본문이 없다").toHaveLength(0);
    expect(markOpened, "저장소 markOpened 호출 수").toHaveBeenCalledTimes(0);
    expect(snap(store, purchase.id).openedAt, "열람 시각").toBeNull();

    const online = stubFetch(fetchFromOpenReport((input, request) => openReport(input, request, deps), httpStatusOf));
    await vi.advanceTimersByTimeAsync(60_000);
    vi.useRealTimers();
    expect(online, "연결을 되돌린 뒤 누르기 전까지의 fetch 호출 수").not.toHaveBeenCalled();

    fireEvent.click(found(keyed(container, screen, "open_button"), "다시 누를 open_button"));
    await waitFor(() => expect(keyedAll(container, screen, "section_body")).toHaveLength(sectionCount));
    expect(snap(store, purchase.id).openedAt, "다시 누른 뒤 열람 시각").not.toBeNull();
  });

  it("TC-open-to-unlock-015 응답을 기다리는 동안 진행 중 표시가 보이고 요청이 하나만 나간다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리와 UXDR-0002 2절 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();

    const world = statesWorld();
    const { report, screen } = world;
    const pending = stubFetchPending();
    const { container } = renderOpenStep(world);
    const button = found(keyed<HTMLButtonElement>(container, screen, "open_button"), "open_button");

    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);

    const progress = found(keyed(container, screen, "open_progress"), "open_progress");
    expect(button.contains(progress), "진행 중 표시는 버튼 안에 있다").toBe(true);
    expect(progress.textContent, "진행 중 문구").toBe(UXDR_0002.opening);
    expect(progress.getAttribute("role"), "진행 중 표시의 role").toBe("status");
    expect(button.disabled, "기다리는 동안 버튼이 막힌다").toBe(true);
    expect(button.getAttribute("aria-busy"), "aria-busy").toBe("true");
    expect(pending.fn, "fetch 호출 수").toHaveBeenCalledTimes(1);
    expect(openStepReducer({ phase: "loading" }, { type: "press" }), "loading 에서 누른 뒤의 상태").toEqual({ phase: "loading" });

    pending.release(Response.json({ status: "opened", sections: report.sections }));
    await waitFor(() => expect(keyed(container, screen, "open_progress")).toBeNull());
  });
});
