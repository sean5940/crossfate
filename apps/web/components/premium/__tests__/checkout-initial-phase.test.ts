/**
 * 결제 화면의 시험용 초기 상태 prop(`initialPhase`)이 화면을 어떻게 바꾸는지 확인한다.
 *
 * 인수 테스트가 결제 화면의 대기·실패 표시를 서버 렌더로 고르려면 이 prop 이 있어야 한다.
 * 운영 페이지는 prop 을 넘기지 않으므로 안 준 화면이 `idle` 과 같아야 운영 화면이 그대로다.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { PRODUCT_IDS, products, type ProductId } from "@crossfate/narrate";

import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { CheckoutForm } from "@/components/premium/CheckoutForm";
import { getMessages } from "@/i18n/messages";

// 결제 폼은 라우터 훅과 서버 액션 모듈을 불러서 서버 렌더에 그대로 올릴 수 없다.
// 쿼리는 비워 ?pay=failed 가 없는 주소로 두고 서버 액션은 부르지 않는 빈 함수로 바꾼다.
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));

const t = getMessages("ko").ui.paywall;

// React 가 본문 글자를 HTML 로 내보낼 때 바꾸는 다섯 글자만 바꾼다. 문구에 이 글자가 들어가도 깨지지 않게 한다.
const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");

// phase 를 비우면 prop 을 아예 넘기지 않는다. 운영 페이지가 부르는 모양이다.
function renderCheckoutForm(productId: ProductId, phase?: "idle" | "pending" | "failed") {
  const base = {
    product: products("ko")[productId],
    targetId: "target-test",
    action: async () => ({}),
    live: true,
  };
  const props = phase === undefined ? base : { ...base, initialPhase: phase };
  return renderToStaticMarkup(withI18nProvider("ko", createElement(CheckoutForm, props)));
}

describe.each(PRODUCT_IDS)("%s 결제 화면의 초기 상태", (productId) => {
  // 기본값이 지금 표시와 달라지면 prop 을 안 넘기는 운영 화면이 바뀐다.
  it("초기 상태를 주지 않으면 idle 로 그린 화면과 글자 그대로 같다", () => {
    expect(renderCheckoutForm(productId)).toBe(renderCheckoutForm(productId, "idle"));
  });

  it("pending 으로 그리면 대기 표시가 나타난다", () => {
    expect(renderCheckoutForm(productId, "pending")).toContain(escapeHtml(t.pending));
    expect(renderCheckoutForm(productId, "idle")).not.toContain(escapeHtml(t.pending));
  });

  it("failed 로 그리면 결제 실패 알림이 나타난다", () => {
    const failed = renderCheckoutForm(productId, "failed");
    expect(failed).toContain(escapeHtml(t.payFailedNote));
    expect(failed).toContain('role="alert"');

    const idle = renderCheckoutForm(productId, "idle");
    expect(idle).not.toContain(escapeHtml(t.payFailedNote));
    expect(idle).not.toContain('role="alert"');
  });
});
