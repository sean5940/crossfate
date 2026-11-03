// @vitest-environment jsdom
/**
 * 결제 전 안내 접힘 단추의 여닫는 동작을 본다.
 * 키보드와 오프라인 동작은 인수 시험(notice-fold)이 맡고 여기서는 클릭과 단추 속성만 본다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CheckoutNoticeFold } from "../CheckoutNoticeFold";
import { CHECKOUT_FOLD_MESSAGES_KO } from "../checkout-messages";

afterEach(cleanup);

function setup() {
  const view = render(
    <CheckoutNoticeFold messages={CHECKOUT_FOLD_MESSAGES_KO}>
      <p>접힌 안내</p>
    </CheckoutNoticeFold>,
  );
  const toggle = view.getByRole("button");
  const body = view.getByText("접힌 안내").parentElement as HTMLElement;
  return { toggle, body };
}

describe("CheckoutNoticeFold", () => {
  it("처음에는 본문이 숨겨지고 단추가 펼치기 글과 aria-expanded 거짓을 낸다", () => {
    const { toggle, body } = setup();
    expect(body.hidden).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.textContent).toBe(CHECKOUT_FOLD_MESSAGES_KO.foldOpen);
  });

  it("단추를 누르면 본문이 보이고 단추 글이 접기로 바뀐다", () => {
    const { toggle, body } = setup();
    fireEvent.click(toggle);
    expect(body.hidden).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.textContent).toBe(CHECKOUT_FOLD_MESSAGES_KO.foldClose);
  });

  it("단추를 두 번 누르면 본문이 다시 숨겨진다", () => {
    const { toggle, body } = setup();
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(body.hidden).toBe(true);
  });

  it("단추는 폼을 제출하지 않는 button 타입이고 aria-controls 가 본문 id 를 가리킨다", () => {
    const { toggle, body } = setup();
    expect(toggle.getAttribute("type")).toBe("button");
    expect(body.id).not.toBe("");
    expect(toggle.getAttribute("aria-controls")).toBe(body.id);
  });
});
