/**
 * 결제·계약·약관 화면의 시험 진입점이 기존 화면을 실제로 그리는지 확인한다.
 *
 * 진입점이 빈 요소를 돌려주면 이 진입점을 쓰는 인수 테스트는 "낡은 문구가 없다"는 단언을 아무 화면도 없이 통과한다.
 * 그래서 여기서는 문구 값을 고정하지 않고 화면이 그려졌는지만 본다. 문구는 사전에서 읽어 와 문구가 바뀌어도 깨지지 않는다.
 */

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { PRODUCT_IDS, products, type ProductId } from "@crossfate/narrate";

import LegalPage from "@/app/[locale]/legal/[slug]/page";
import { refundPolicyPageElement, termsPageElement } from "@/components/open-step/refund-policy-page";
import { getMessages } from "@/i18n/messages";

import { checkoutScreenElement, contractScreenElement, type CheckoutScreenPhase } from "./premium-screens";

// 결제 폼은 라우터 훅과 서버 액션 모듈을 불러서 서버 렌더에 그대로 올릴 수 없다.
// 쿼리는 비워 ?pay=failed 가 없는 주소로 두고 서버 액션은 부르지 않는 빈 함수로 바꾼다.
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));
// 약관 페이지는 요청 헤더에서 접속 나라를 읽는다. 빈 헤더를 돌려주면 한국어 화면에 한국 판이 나온다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const ui = getMessages("ko").ui;

// React 가 본문 글자를 HTML 로 내보낼 때 바꾸는 다섯 글자만 바꾼다. 문구에 이 글자가 들어가도 깨지지 않게 한다.
const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");

async function checkoutHtml(product: ProductId, phase?: CheckoutScreenPhase) {
  return renderToStaticMarkup(await checkoutScreenElement({ product, subjectId: "subject-test", locale: "ko", phase }));
}

// 진입점이 감싸는 i18n 공급자는 마크업을 내지 않아서 페이지를 직접 그린 마크업과 견줄 수 있다.
// slug 는 상수를 쓰지 않고 글자로 적는다. 진입점의 slug 상수가 틀려도 같이 틀리지 않게 하려는 것이다.
async function legalPageHtml(slug: "refund" | "terms") {
  return renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }));
}

describe.each(PRODUCT_IDS)("%s 결제 화면 진입점", (product) => {
  it("상품 이름과 결제 폼과 동의 체크 칸을 그린다", async () => {
    const html = await checkoutHtml(product);

    expect(html).toContain(escapeHtml(products("ko")[product].name));
    expect(html).toContain("<form");
    expect(html).toContain('data-ux-key="ux.open_to_unlock.04.pay_button"');
    expect(html).toContain('name="consent"');
  });

  // 진입점이 phase 를 화면에 넘기지 않으면 대기 표시를 고를 길이 없다.
  it("phase 를 pending 으로 주면 대기 표시가 나타난다", async () => {
    expect(await checkoutHtml(product, "pending")).toContain(escapeHtml(ui.paywall.pending));
    expect(await checkoutHtml(product, "idle")).not.toContain(escapeHtml(ui.paywall.pending));
  });

  it("phase 를 failed 로 주면 결제 실패 알림이 나타난다", async () => {
    expect(await checkoutHtml(product, "failed")).toContain(escapeHtml(ui.paywall.payFailedNote));
    expect(await checkoutHtml(product, "idle")).not.toContain(escapeHtml(ui.paywall.payFailedNote));
  });
});

describe.each(PRODUCT_IDS)("%s 계약 내용 화면 진입점", (product) => {
  it("인쇄 구획과 계약 내용 제목과 제공 방법 칸 이름을 그린다", async () => {
    const html = renderToStaticMarkup(await contractScreenElement({ product, subjectId: "subject-test", locale: "ko" }));

    expect(html).toContain("data-print-area");
    expect(html).toContain(escapeHtml(ui.receipt.title));
    expect(html).toContain(escapeHtml(ui.receipt.delivery));
  });
});

describe("약관 화면 진입점", () => {
  it("환불 정책 진입점은 환불 정책 페이지를 직접 그린 화면과 글자 그대로 같다", async () => {
    expect(renderToStaticMarkup(await refundPolicyPageElement("ko"))).toBe(await legalPageHtml("refund"));
  });

  it("이용약관 진입점은 이용약관 페이지를 직접 그린 화면과 글자 그대로 같다", async () => {
    expect(renderToStaticMarkup(await termsPageElement("ko"))).toBe(await legalPageHtml("terms"));
  });

  it("환불 정책 진입점과 이용약관 진입점은 서로 다른 화면을 그린다", async () => {
    expect(renderToStaticMarkup(await refundPolicyPageElement("ko"))).not.toBe(
      renderToStaticMarkup(await termsPageElement("ko")),
    );
  });
});
