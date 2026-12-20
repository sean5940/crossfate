// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 열기 전 리포트 자리의 누구나 열기 고지를 jsdom 에서 확인한다.
 * 고지는 안내 문구와 따로 된 요소이고 열어보기 버튼 바로 앞에 놓인다. 서버가 500 으로 답해 오류가 보이는 상태에서도 그대로 있다.
 * fetch 는 500 응답을 돌려주는 대역으로 바꿔 끼운다. openReport 를 부르지 않아서 server-only 나 리포트 원천은 바꾸지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenStepReport } from "@/components/open-step/OpenStepReport";
import { OPEN_STEP_MESSAGES_KO } from "@/components/open-step/messages";
import type { OpenStepScreen } from "@/components/open-step/ux-key";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import {
  FIXTURE_SUBJECTS,
  PAYER_ONLY_PATTERNS,
  React,
  SCREEN_OF_PRODUCT,
  expectNoticeMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  fixtureReport,
  follows,
  found,
  keyed,
  keyedAll,
  phrasesIn,
  stubFetch,
} from "./support/widget-shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

/** 고지가 안내 문구와 따로 된 요소로 버튼 바로 앞에 있는지 본다. 열기 전 상태와 오류가 보이는 상태에서 같은 모양이어야 한다. */
function expectNoticeLayout(container: HTMLElement, screen: OpenStepScreen, state: string): void {
  const area = found(keyed(container, screen, "report_area"), `${state} report_area`);
  const notice = found(keyed(container, screen, "pre_open_notice"), `${state} pre_open_notice`);
  const anyone = found(keyed(container, screen, "anyone_opens_notice"), `${state} anyone_opens_notice`);
  const button = found(keyed(container, screen, "open_button"), `${state} open_button`);

  expect(keyedAll(container, screen, "anyone_opens_notice"), `${state} 고지 요소는 하나다`).toHaveLength(1);
  expect(area.contains(anyone), `${state} 고지는 report_area 안에 있다`).toBe(true);
  expect(anyone.textContent, `${state} 고지 문구는 메시지 모듈 값이다`).toBe(OPEN_STEP_MESSAGES_KO.anyoneOpensNotice);
  expect(anyone.textContent, `${state} 고지 문구는 누구나 열 수 있다고 적는다`).toContain("누구나");
  expect(anyone.textContent, `${state} 고지 문구는 단순 변심 한정을 적는다`).toContain("단순 변심으로는");
  expect(anyone, `${state} 고지와 안내 문구는 다른 요소다`).not.toBe(notice);
  expect(notice.contains(anyone), `${state} 안내 문구가 고지를 품지 않는다`).toBe(false);
  expect(anyone.contains(notice), `${state} 고지가 안내 문구를 품지 않는다`).toBe(false);
  expect(follows(notice, anyone), `${state} 고지는 안내 문구 뒤에 온다`).toBe(true);
  expect(follows(anyone, button), `${state} 버튼은 고지 뒤에 온다`).toBe(true);
  expect(anyone.nextElementSibling, `${state} 고지 바로 뒤 형제가 버튼이다`).toBe(button);
  expect(phrasesIn(container, PAYER_ONLY_PATTERNS), `${state} 결제한 사람만 열 수 있다는 표현이 없다`).toEqual([]);
}

describe("리포트 자리 누구나 열기 고지", () => {
  it("TC-open-to-unlock-047 리포트 자리 고지 문구는 메시지 모듈 값 그대로이고 안내 문구와 따로 된 요소다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectNoticeMessagesMatchUxdr();

    for (const product of PRODUCTS) {
      const screen = SCREEN_OF_PRODUCT[product];
      const subjectId = FIXTURE_SUBJECTS[product][0];
      const report = found(fixtureReport(product, subjectId), `픽스처 리포트 ${product}`);
      stubFetch(async () => Response.json({ status: "error", code: "store_failed" }, { status: 500 }));

      const { container } = render(
        <OpenStepReport
          product={product}
          subjectId={subjectId}
          title={report.title}
          toc={report.sections.map((section) => section.title)}
          messages={OPEN_STEP_MESSAGES_KO}
        />,
      );
      expectNoticeLayout(container, screen, `${product} 열기 전`);

      fireEvent.click(found(keyed(container, screen, "open_button"), `${product} 첫 open_button`));
      const error = await waitFor(() => found(keyed(container, screen, "open_error"), `${product} open_error`));
      const buttonAfterError = found(keyed(container, screen, "open_button"), `${product} 오류 뒤 open_button`);

      expectNoticeLayout(container, screen, `${product} 오류 뒤`);
      expect(follows(buttonAfterError, error), `${product} 오류 문구는 버튼 뒤에 온다`).toBe(true);
      cleanup();
      vi.unstubAllGlobals();
    }
  });
});
