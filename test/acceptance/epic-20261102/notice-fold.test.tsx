// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결제 화면의 접힌 안내를 마우스·키보드·오프라인에서 여닫는 인수 시험이다. TC-epic-20261102-015·016 을 본다.
 *
 * 머리 단언은 각 시험 첫 줄의 `assertHead` 다. 영어가 켜졌는지와 문구 상수가 ADR 상수와 같은지를 본다.
 * `@testing-library/user-event` 가 lockfile 에 없어서 Tab·Enter·Space 는 `support/keyboard.ts` 가 흉내 낸다.
 * 키보드 흉내가 맞는지는 `env.keyboard.test.tsx` 가 먼저 본다. 실제 브라우저 활성화는 이 파일이 증명하지 못한다.
 * TC-016 은 렌더 뒤에 오프라인 대역을 놓고 `useRouter` 만 모듈 대체한다. 라우터 호출은 이 대체가 센다.
 * 스텁 위에서는 접기 단추가 그려지지 않으므로 `found` 로 먼저 단언해 assertion 으로 끝낸다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CheckoutOpenStepBlock } from "@/components/open-step/CheckoutOpenStepBlock";
import { CHECKOUT_FOLD_MESSAGES_KO, OPEN_STEP_CHECKOUT_MESSAGES_KO } from "@/components/open-step/checkout-messages";
import { isLocaleEnabled } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";

import { pressKey, pressTab } from "./support/keyboard";
import {
  FOLD_COPY,
  OTU_CONSENT_LABEL,
  OTU_DELIVERY_METHOD,
  OTU_PAY_BUTTON,
  React,
  assertCopyEqualsAdrConstants,
  byKey,
  clearAllCookies,
  epicKey,
  found,
  freshDocument,
  restoreEnv,
  stubEnglishEnv,
} from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

vi.setConfig({ testTimeout: 120_000 });

const router = vi.hoisted(() => {
  const calls = { push: 0, replace: 0, refresh: 0, prefetch: 0 };
  return {
    calls,
    useRouter: () => ({
      push: () => {
        calls.push += 1;
      },
      replace: () => {
        calls.replace += 1;
      },
      refresh: () => {
        calls.refresh += 1;
      },
      prefetch: () => {
        calls.prefetch += 1;
      },
    }),
  };
});
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: router.useRouter,
}));

beforeEach(() => {
  stubEnglishEnv();
  router.calls.push = router.calls.replace = router.calls.refresh = router.calls.prefetch = 0;
});
afterEach(cleanup);
afterEach(() => {
  restoreEnv();
  freshDocument();
  clearAllCookies();
});

async function assertHead(): Promise<void> {
  expect(isLocaleEnabled("en"), "머리: 영어가 켜져 있다").toBe(true);
  await assertCopyEqualsAdrConstants(["fold"]);
}

function renderBlock() {
  return render(
    <CheckoutOpenStepBlock
      messages={OPEN_STEP_CHECKOUT_MESSAGES_KO}
      foldMessages={CHECKOUT_FOLD_MESSAGES_KO}
      refundPolicyHref={publicPath("ko", "/legal/refund")}
    />,
  );
}

function isHidden(element: Element): boolean {
  return element.closest("[hidden]") !== null;
}

/** 접힘 본문 요소다. 접기 단추의 `aria-controls` 가 가리키는 id 로 찾는다. */
function foldBody(toggle: Element): HTMLElement {
  const id = toggle.getAttribute("aria-controls");
  return found(id === null || id === "" ? null : document.getElementById(id), "aria-controls 가 가리키는 접힘 본문");
}

function expectClosed(toggle: Element, label: string): void {
  const body = foldBody(toggle);
  expect(toggle.getAttribute("aria-expanded"), `${label}: aria-expanded`).toBe("false");
  expect(toggle.textContent, `${label}: 단추 글`).toBe(FOLD_COPY.toggleClosed);
  expect(body.hidden, `${label}: 본문 hidden`).toBe(true);
}

function expectOpen(toggle: Element, label: string): void {
  const body = foldBody(toggle);
  expect(toggle.getAttribute("aria-expanded"), `${label}: aria-expanded`).toBe("true");
  expect(toggle.textContent, `${label}: 단추 글`).toBe(FOLD_COPY.toggleOpen);
  expect(isHidden(body), `${label}: 본문이 보인다`).toBe(false);
}

/** 제한 사실 문장·동의 칸 문구·결제 버튼의 보임과 이웃 관계다. 펼침과 접힘에 따라 바뀌면 안 된다. */
function fixedAreaState(container: ParentNode) {
  const restriction = found(byKey(container, epicKey("04.restriction_sentence")), "04.restriction_sentence");
  const consent = found(byKey(container, OTU_CONSENT_LABEL), "consent_label");
  const pay = found(byKey(container, OTU_PAY_BUTTON), "pay_button");
  return {
    hidden: [isHidden(restriction), isHidden(consent), isHidden(pay)],
    restrictionThenConsent: restriction.nextElementSibling === consent,
    consentThenPay: consent.nextElementSibling === pay,
  };
}

/** 문서 처음에서 Tab 을 눌러 포커스가 대상에 갈 때까지 옮긴다. 갈 수 없으면 null 이다. */
function tabTo(target: Element): Element | null {
  for (let step = 0; step < 40; step += 1) {
    const reached = pressTab();
    if (reached === target) return reached;
    if (reached === null) return null;
  }
  return null;
}

describe("TC-epic-20261102-015 접힌 설명을 마우스와 키보드로 펼치고 접으며 aria-expanded 가 같이 바뀐다", () => {
  it("TC-epic-20261102-015 마우스로 누르면 본문이 보이고 단추 글과 aria-expanded 가 바뀌며 고정 영역은 그대로다", async () => {
    await assertHead();
    const { container } = renderBlock();
    const toggle = found(byKey(container, epicKey("04.notice_toggle")), "04.notice_toggle");

    expect(toggle.tagName, "접기 단추 태그").toBe("BUTTON");
    expect(toggle.getAttribute("type"), "접기 단추 type").toBe("button");
    expectClosed(toggle, "처음");
    expect(foldBody(toggle).contains(byKey(container, OTU_DELIVERY_METHOD)), "처음 본문 안에 제공 방법").toBe(true);
    const before = fixedAreaState(container);

    fireEvent.click(toggle);
    expectOpen(toggle, "첫 누름");
    expect(fixedAreaState(container), "펼친 뒤 고정 영역").toEqual(before);

    fireEvent.click(toggle);
    expectClosed(toggle, "둘째 누름");
    expect(fixedAreaState(container), "접은 뒤 고정 영역").toEqual(before);
  });

  it("TC-epic-20261102-015 Tab 으로 접기 단추에 닿고 Enter 와 Space 로 펼치고 접으면 aria-expanded 가 같이 바뀐다", async () => {
    await assertHead();
    const { container } = renderBlock();
    const toggle = found(byKey(container, epicKey("04.notice_toggle")), "04.notice_toggle");
    const before = fixedAreaState(container);

    expect(tabTo(toggle), "Tab 으로 접기 단추에 닿는다").toBe(toggle);
    expect(document.activeElement, "포커스").toBe(toggle);

    pressKey(toggle, "Enter");
    expectOpen(toggle, "Enter 펼침");
    pressKey(toggle, "Enter");
    expectClosed(toggle, "Enter 접힘");
    pressKey(toggle, " ");
    expectOpen(toggle, "Space 펼침");
    expect(fixedAreaState(container), "펼친 뒤 고정 영역").toEqual(before);
    pressKey(toggle, " ");
    expectClosed(toggle, "Space 접힘");
    expect(fixedAreaState(container), "접은 뒤 고정 영역").toEqual(before);
  });
});

describe("TC-epic-20261102-016 오프라인에서도 접힌 설명을 펼치면 본문이 보이고 네트워크 요청이 0이다", () => {
  it("TC-epic-20261102-016 오프라인으로 두고 펼치면 본문이 보이고 fetch·XHR·sendBeacon·라우터 호출이 0이다", async () => {
    await assertHead();
    const { container } = renderBlock();
    const toggle = found(byKey(container, epicKey("04.notice_toggle")), "04.notice_toggle");

    const counts = { fetch: 0, xhr: 0, beacon: 0 };
    const originalFetch = globalThis.fetch;
    const originalOpen = XMLHttpRequest.prototype.open;
    const beaconDescriptor = Object.getOwnPropertyDescriptor(navigator, "sendBeacon");
    const onLineDescriptor = Object.getOwnPropertyDescriptor(Navigator.prototype, "onLine");
    try {
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
      globalThis.fetch = (() => {
        counts.fetch += 1;
        return Promise.reject(new Error("offline"));
      }) as typeof fetch;
      XMLHttpRequest.prototype.open = (() => {
        counts.xhr += 1;
        throw new Error("offline");
      }) as typeof XMLHttpRequest.prototype.open;
      Object.defineProperty(navigator, "sendBeacon", {
        configurable: true,
        writable: true,
        value: () => {
          counts.beacon += 1;
          throw new Error("offline");
        },
      });

      fireEvent.click(toggle);

      expectOpen(toggle, "오프라인 펼침");
      expect(counts.fetch + counts.xhr + counts.beacon, `네트워크 호출 합 ${JSON.stringify(counts)}`).toBe(0);
      expect(router.calls.push + router.calls.replace + router.calls.refresh + router.calls.prefetch, `라우터 호출 ${JSON.stringify(router.calls)}`).toBe(0);
    } finally {
      globalThis.fetch = originalFetch;
      XMLHttpRequest.prototype.open = originalOpen;
      if (beaconDescriptor) Object.defineProperty(navigator, "sendBeacon", beaconDescriptor);
      else Reflect.deleteProperty(navigator, "sendBeacon");
      Reflect.deleteProperty(navigator, "onLine");
      if (onLineDescriptor) Object.defineProperty(Navigator.prototype, "onLine", onLineDescriptor);
    }
  });
});
