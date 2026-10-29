/**
 * batch 13~15 의 위젯 시험(결제 진행·실패·거절·열어보기)이 함께 쓰는 도우미다. widget.ts 는 고치지 않고 여기에 더한다.
 *
 * 결제 화면은 브라우저 API 둘(IntersectionObserver·scrollIntoView)과 라우터 훅과 서버 액션 모듈을 불러서 jsdom 에 그대로 올릴 수 없다.
 * 시험 파일이 머리에서 `next/navigation`·`@/app/actions` 를 대체하고(아래 줄), 시험마다 `installBrowserStubs` 로 두 API 대역을 끼운다.
 * 네 대체 모두 화면을 그리기 위한 환경 대역이고 시험이 판정하는 협력자가 아니다.
 *
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
 *   }));
 *   vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
 *
 * 요소를 만드는 함수는 시험 파일이 인자로 넘긴다. 이 모듈은 페이지 모듈을 불러오지 않는다.
 *
 * apps/web 의 타입은 `import type` 으로 가져온다.
 */

import { cleanup, configure, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, vi } from "vitest";

import type { PaymentWindowOpener, PaymentWindowResult } from "@/components/global-launch/payment-window";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

import { OTU_KEYS, byKey, describeError, found, settle } from "./widget";

// waitFor 가 시간 초과 때 전체 문서를 오류 메시지에 붙인다. 메시지가 수천 줄이 되어 실패 사유를 읽기 어려워 메시지만 남긴다.
// 오류 종류는 callback 이 던진 expect 오류 그대로다.
configure({ getElementError: (message) => new Error(message ?? "") });

/** 시험마다 끼우는 브라우저 API 대역이다. `afterEach` 에서 `removeBrowserStubs` 와 `cleanup` 을 부른다. */
export function installBrowserStubs(): void {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): [] {
        return [];
      }
    },
  );
  Element.prototype.scrollIntoView = () => undefined;
}

export function removeBrowserStubs(): void {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
}

/** 요소를 만들어 그린다. 만들다 던지면 던진 사유를 담은 assertion 실패다. */
export async function mountElement(make: () => Promise<ReactElement> | ReactElement, what: string): Promise<HTMLElement> {
  const made = await settle(async () => make());
  expect(made.ok, `${what} 요소 만들기${made.ok ? "" : ` 가 던졌다: ${describeError(made.error)}`}`).toBe(true);
  return render((made as { ok: true; value: ReactElement }).value).container;
}

/** 결제 버튼이다. 없으면 assertion 실패다. */
export function payButtonOf(root: ParentNode): HTMLButtonElement {
  return found(byKey<HTMLButtonElement>(root, OTU_KEYS.payButton), "결제 버튼");
}

export interface ClosingOpener extends PaymentWindowOpener {
  calls: PortOneCheckoutParams[];
}

/** 첫 호출은 `first` 로 닫히고 그다음 호출은 풀리지 않는 결제창 대역이다(실패·취소 뒤 다시 열기). */
export function closeThenPendingOpener(first: PaymentWindowResult): ClosingOpener {
  const calls: PortOneCheckoutParams[] = [];
  return {
    calls,
    open: (params) => {
      calls.push(params);
      return calls.length === 1 ? Promise.resolve(first) : new Promise<PaymentWindowResult>(() => {});
    },
  };
}
