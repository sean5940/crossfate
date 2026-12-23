// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결제 화면 블록(CheckoutOpenStepBlock)이 그리는 다섯 요소를 jsdom 에서 확인한다.
 * 한 시험은 다섯 요소의 순서와 넘긴 체크 칸·결제 버튼 속성이 그대로 붙는지 보고 다른 시험은 숨은 값과 낯선 data 속성이 없는지 본다.
 * 둘째 시험은 블록만 그린 화면과 결제 화면 전체(checkoutScreenElement)를 함께 본다.
 *
 * 결제 화면은 라우터 훅과 서버 액션 모듈을 불러서 jsdom 에 그대로 올릴 수 없고 jsdom 에 없는 브라우저 API 도 둘 부른다.
 * 쿼리는 비워 ?pay=failed 가 없는 주소로 두고 서버 액션은 부르지 않는 빈 함수로 바꾼다.
 * next 는 apps/web 에만 깔려 있어서 루트 시험 파일의 next/navigation 은 풀리지 않는다. 그래서 apps/web 쪽 실제 경로로 건다.
 * IntersectionObserver 와 scrollIntoView 는 아무것도 하지 않는 대역을 시험마다 끼웠다 뺀다.
 * 네 대체 모두 결제 화면을 그리기 위한 환경 대역이고 시험이 판정하는 협력자가 아니다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CheckoutOpenStepBlock } from "@/components/open-step/CheckoutOpenStepBlock";
import { OPEN_STEP_CHECKOUT_MESSAGES_KO } from "@/components/open-step/checkout-messages";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import {
  FIXTURE_SUBJECTS,
  React,
  UXDR_0003,
  UX_KEY_REGISTRY,
  expectCheckoutMessagesMatchUxdr,
  follows,
  found,
  registryKey,
} from "./support/widget-shared";

vi.setConfig({ testTimeout: 60_000 }); // 결제 화면을 처음 그릴 때 화면 모듈 전체를 불러온다
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));

beforeEach(() => {
  // jsdom 에는 IntersectionObserver 가 없다. 결제 화면의 하단 고정 구매 막대가 effect 에서 만든다.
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
  // scrollIntoView 도 jsdom 에 없다. 결제 실패 안내를 화면 안으로 옮기는 effect 가 부른다.
  Element.prototype.scrollIntoView = () => undefined;
});
afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

type CheckoutElement = "delivery_method" | "withdrawal_notice" | "anyone_opens_notice" | "consent_checkbox" | "consent_label" | "pay_button";

const CHECKOUT_ELEMENTS: readonly CheckoutElement[] = [
  "delivery_method",
  "withdrawal_notice",
  "anyone_opens_notice",
  "consent_checkbox",
  "consent_label",
  "pay_button",
];

/** 문서 위에서 아래로 놓여야 하는 요소 다섯 개다. 체크 칸은 체크 칸 문구 안에 들어가서 따로 세지 않는다. */
const BLOCK_ORDER = ["delivery_method", "withdrawal_notice", "anyone_opens_notice", "consent_label", "pay_button"] as const;

/** 화면 04 의 Key 여섯 개가 brief.md 5.4 레지스트리에 있는지 본다. */
function expectCheckoutKeysInRegistry(): void {
  for (const element of CHECKOUT_ELEMENTS) {
    const key = registryKey("04", element);
    expect(UX_KEY_REGISTRY, `레지스트리의 ${key}`).toContain(`uxkey:${key}`);
  }
}

/** 화면 04 요소 하나다. 없으면 null 이다. */
function keyedCheckout(root: ParentNode, element: CheckoutElement): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-ux-key="${registryKey("04", element)}"]`);
}

/** 문구 키와 공통 부품 표지(`data-ui`, ADR-0078 2.2)다. 둘 다 화면에 새는 값이 아니다. */
const ALLOWED_DATA_ATTRIBUTES: readonly string[] = ["data-ux-key", "data-ui"];

/** 루트와 자손의 속성 이름 가운데 허용한 둘 밖의 data-* 를 모은다. 화면에 새는 값이 없는지 보는 데 쓴다. */
function strayDataAttributes(root: Element): string[] {
  return [root, ...Array.from(root.querySelectorAll("*"))].flatMap((target) =>
    target.getAttributeNames().filter((name) => name.startsWith("data-") && !ALLOWED_DATA_ATTRIBUTES.includes(name)),
  );
}

describe("결제 화면 블록", () => {
  it("TC-open-to-unlock-051 결제 화면 블록은 다섯 요소를 정해진 순서로 그리고 기존 체크 칸·결제 버튼 속성을 그대로 넘긴다", () => {
    // V5 먼저 대조: uxkey: 레지스트리 화면 04 Key 와 UXDR-0003 결제 화면 문구
    expectCheckoutKeysInRegistry();
    expectCheckoutMessagesMatchUxdr();

    const onChange = vi.fn();
    const onClick = vi.fn();
    const { container, rerender } = render(
      <CheckoutOpenStepBlock
        messages={OPEN_STEP_CHECKOUT_MESSAGES_KO}
        consentInputProps={{ name: "agree", required: true, onChange }}
        payButtonProps={{ disabled: true, onClick }}
      />,
    );

    const ordered = BLOCK_ORDER.map((element) => found(keyedCheckout(container, element), `첫 렌더 ${element}`));
    for (let index = 1; index < ordered.length; index += 1) {
      expect(follows(ordered[index - 1] as HTMLElement, ordered[index] as HTMLElement), `${BLOCK_ORDER[index - 1]} 다음에 ${BLOCK_ORDER[index]} 가 온다`).toBe(true);
    }
    expect(ordered[0]?.tagName, "delivery_method 는 p 요소다").toBe("P");
    expect(ordered[3]?.tagName, "consent_label 은 label 요소다").toBe("LABEL");
    expect(ordered[4]?.tagName, "pay_button 은 button 요소다").toBe("BUTTON");

    const label = ordered[3] as HTMLElement;
    const checkbox = found(keyedCheckout(container, "consent_checkbox"), "첫 렌더 consent_checkbox") as HTMLInputElement;
    expect(checkbox.tagName, "체크 칸은 input 요소다").toBe("INPUT");
    expect(checkbox.getAttribute("type"), "체크 칸 type").toBe("checkbox");
    expect(label.contains(checkbox), "체크 칸은 consent_label 의 자손이다").toBe(true);
    expect(checkbox.getAttribute("name"), "체크 칸 name").toBe("agree");
    expect(checkbox.required, "체크 칸 required").toBe(true);
    fireEvent.click(checkbox);
    expect(onChange, "체크 칸을 누르면 onChange 가 한 번 불린다").toHaveBeenCalledTimes(1);

    const disabledButton = ordered[4] as HTMLButtonElement;
    expect(disabledButton.disabled, "첫 렌더의 결제 버튼은 disabled 다").toBe(true);
    expect(disabledButton.textContent, "결제 버튼 텍스트").toBe(UXDR_0003.checkout.payButton);

    rerender(
      <CheckoutOpenStepBlock
        messages={OPEN_STEP_CHECKOUT_MESSAGES_KO}
        consentInputProps={{ name: "agree", required: true, onChange }}
        payButtonProps={{ onClick }}
      />,
    );
    const payButton = found(keyedCheckout(container, "pay_button"), "둘째 렌더 pay_button") as HTMLButtonElement;
    expect(payButton.type, "둘째 렌더의 결제 버튼 type").toBe("submit");
    fireEvent.click(payButton);
    expect(onClick, "결제 버튼을 누르면 onClick 이 한 번 불린다").toHaveBeenCalledTimes(1);
  });

  it("TC-open-to-unlock-059 결제 화면 블록은 숨은 값을 내지 않고 체크 칸 속성을 바꾸거나 더하지 않는다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리 화면 04 Key (이 시험은 문구를 쓰지 않는다)
    expectCheckoutKeysInRegistry();

    const consentInputProps = { name: "agree", value: "yes", id: "consent-agree", required: true, "aria-describedby": "consent-help" };
    const { container } = render(<CheckoutOpenStepBlock messages={OPEN_STEP_CHECKOUT_MESSAGES_KO} consentInputProps={consentInputProps} />);

    // 대조군: 체크 칸이 그려져야 아래 「없다」 단언이 빈 조각 위에서 저절로 통과하지 않는다
    const checkbox = found(keyedCheckout(container, "consent_checkbox"), "블록 consent_checkbox");
    expect(container.querySelectorAll('input[type="hidden"]'), "블록 안 숨은 input").toHaveLength(0);
    expect(strayDataAttributes(container), "블록 안 data-ux-key·data-ui 밖의 data-* 속성").toEqual([]);
    expect(checkbox.getAttributeNames().sort(), "체크 칸 속성 이름 집합").toEqual(["type", "data-ux-key", ...Object.keys(consentInputProps)].sort());
    expect(checkbox.getAttribute("name"), "체크 칸 name").toBe(consentInputProps.name);
    expect(checkbox.getAttribute("value"), "체크 칸 value").toBe(consentInputProps.value);
    expect(checkbox.getAttribute("id"), "체크 칸 id").toBe(consentInputProps.id);
    expect(checkbox.getAttribute("aria-describedby"), "체크 칸 aria-describedby").toBe(consentInputProps["aria-describedby"]);
    cleanup();

    for (const product of PRODUCTS) {
      const screen = render(await checkoutScreenElement({ product, subjectId: FIXTURE_SUBJECTS[product][0], locale: "ko", phase: "idle" }));
      const keyed = CHECKOUT_ELEMENTS.map((element) => found(keyedCheckout(screen.container, element), `${product} 결제 화면 ${element}`));
      for (const element of keyed) {
        expect(element.matches('input[type="hidden"]'), `${product} ${element.getAttribute("data-ux-key")} 가 숨은 input 이다`).toBe(false);
        expect(element.querySelectorAll('input[type="hidden"]'), `${product} ${element.getAttribute("data-ux-key")} 안 숨은 input`).toHaveLength(0);
        expect(strayDataAttributes(element), `${product} ${element.getAttribute("data-ux-key")} 안 data-ux-key·data-ui 밖의 data-* 속성`).toEqual([]);
      }
      cleanup();
    }
  });
});
