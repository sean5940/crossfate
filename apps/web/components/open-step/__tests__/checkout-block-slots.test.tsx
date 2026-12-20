/**
 * 열어보기 블록의 선택 prop 여섯(headings·payButtonAddon·afterPayButton·paySlot·buyerFields·statusSlot)이
 * 있을 때와 없을 때 그리는 요소를 본다. 모두 없으면 이 에픽 전 마크업이어야 한다.
 */

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { CheckoutOpenStepBlock } from "../CheckoutOpenStepBlock";
import { CHECKOUT_FOLD_MESSAGES_KO, getOpenStepCheckoutMessages } from "../checkout-messages";

const messages = getOpenStepCheckoutMessages("ko");
const HEADINGS = { deliveryHeading: "How the report is delivered", withdrawalHeading: "Cancellation and refunds" };

function html(props: Partial<Parameters<typeof CheckoutOpenStepBlock>[0]> = {}): string {
  return renderToStaticMarkup(
    <CheckoutOpenStepBlock messages={messages} foldMessages={CHECKOUT_FOLD_MESSAGES_KO} refundPolicyHref="" {...props} />,
  );
}

function keysOf(markup: string): string[] {
  return [...markup.matchAll(/data-ux-key="([^"]+)"/g)].map((m) => m[1] as string);
}

describe("CheckoutOpenStepBlock 선택 prop", () => {
  it("선택 prop 이 모두 없으면 접힘 안 안내 셋 뒤에 환불 링크, 제한 사실 문장, 동의 칸, 결제 버튼 순서로 그린다", () => {
    const markup = html();
    expect(keysOf(markup)).toEqual([
      "ux.epic_20261102.04.notice_fold",
      "ux.epic_20261102.04.notice_toggle",
      "ux.open_to_unlock.04.delivery_method",
      "ux.open_to_unlock.04.withdrawal_notice",
      "ux.open_to_unlock.04.anyone_opens_notice",
      "ux.epic_20261102.04.refund_link",
      "ux.epic_20261102.04.restriction_sentence",
      "ux.open_to_unlock.04.consent_label",
      "ux.open_to_unlock.04.consent_checkbox",
      "ux.open_to_unlock.04.pay_button",
    ]);
  });

  it("빈 문자열 머리말은 접힘 문구 소제목으로 돌아가 마크업이 선택 prop 없을 때와 같다", () => {
    expect(html({ headings: { deliveryHeading: "", withdrawalHeading: "" } })).toBe(html());
  });

  it("구매자 칸 children 은 환불 링크 뒤 제한 사실 문장 앞에 놓이고 paySlot 이 있으면 그려지지 않는다", () => {
    const markup = html({ children: <div data-testid="buyer">구매자</div> });
    expect(markup.indexOf("refund_link")).toBeLessThan(markup.indexOf("data-testid=\"buyer\""));
    expect(markup.indexOf("data-testid=\"buyer\"")).toBeLessThan(markup.indexOf("restriction_sentence"));
    expect(html({ children: <div data-testid="buyer">구매자</div>, paySlot: <div>닫힘</div> })).not.toContain("buyer");
  });

  it("머리말을 넘기면 제공 방법 앞과 청약철회 안내 앞 소제목이 그 머리말로 바뀐다", () => {
    const markup = html({ headings: HEADINGS });
    const delivery = markup.indexOf(HEADINGS.deliveryHeading);
    const deliveryBody = markup.indexOf("delivery_method");
    const withdrawal = markup.indexOf(HEADINGS.withdrawalHeading);
    const withdrawalBody = markup.indexOf("withdrawal_notice");
    expect(markup.match(/<h3/g)).toHaveLength(3);
    expect(delivery).toBeLessThan(deliveryBody);
    expect(withdrawal).toBeGreaterThan(deliveryBody);
    expect(withdrawal).toBeLessThan(withdrawalBody);
  });

  it("buyerFields 를 넘기면 children 대신 그것을 환불 링크 뒤 제한 사실 문장 앞에 그린다", () => {
    const markup = html({
      children: <div data-testid="children">옛 칸</div>,
      buyerFields: <div data-testid="buyer-fields">구매자</div>,
    });
    expect(markup).not.toContain('data-testid="children"');
    expect(markup.indexOf("refund_link")).toBeLessThan(markup.indexOf('data-testid="buyer-fields"'));
    expect(markup.indexOf('data-testid="buyer-fields"')).toBeLessThan(markup.indexOf("restriction_sentence"));
  });

  it("statusSlot 을 넘기면 afterPayButton 대신 그것을 결제 버튼 바로 다음 형제로 그린다", () => {
    const markup = html({
      afterPayButton: <p data-testid="after">옛 표시</p>,
      statusSlot: <p role="alert">실패</p>,
    });
    expect(markup).not.toContain('data-testid="after"');
    expect(markup).toContain('</button><p role="alert">실패</p>');
  });

  it("payButtonAddon 은 결제 버튼 안 글 뒤에 붙는다", () => {
    const markup = html({ payButtonAddon: <span data-testid="addon">진행</span> });
    const button = markup.slice(markup.indexOf('<button type="submit"'), markup.lastIndexOf("</button>"));
    expect(button).toContain(`${messages.payButton}<span data-testid="addon">진행</span>`);
  });

  it("afterPayButton 은 결제 버튼 바로 다음 형제로 붙는다", () => {
    const markup = html({ afterPayButton: <p role="alert">실패</p> });
    expect(markup).toContain('</button><p role="alert">실패</p>');
  });

  it("paySlot 을 넘기면 동의 체크 칸과 결제 버튼 대신 그것만 그리고 addon 과 afterPayButton 은 그리지 않는다", () => {
    const markup = html({
      paySlot: <div role="status">닫힘</div>,
      payButtonAddon: <span>addon</span>,
      afterPayButton: <p>after</p>,
    });
    expect(markup).toContain('<div role="status">닫힘</div>');
    expect(markup).not.toContain("consent_label");
    expect(markup).not.toContain("consent_checkbox");
    expect(markup).not.toContain("pay_button");
    expect(markup).not.toContain("addon");
    expect(markup).not.toContain("after");
    expect(markup).toContain("delivery_method");
  });
});
