// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결제 화면 전체(checkoutScreenElement)를 jsdom 에서 확인한다.
 * 상품 둘과 상태 셋(idle·pending·failed)으로 여섯 번 그려서 제공 방법·청약철회 안내·누구나 열기 고지·결제 확인 칸·결제 버튼이
 * 열어보기 흐름을 알리는지와 지목된 옛 문구가 어느 표시에도 남지 않았는지 본다.
 *
 * 결제 화면은 라우터 훅과 서버 액션 모듈을 불러서 jsdom 에 그대로 올릴 수 없고 jsdom 에 없는 브라우저 API 도 둘 부른다.
 * 쿼리는 비워 ?pay=failed 가 없는 주소로 두고 서버 액션은 부르지 않는 빈 함수로 바꾼다.
 * next 는 apps/web 에만 깔려 있어서 루트 시험 파일의 next/navigation 은 풀리지 않는다. 그래서 apps/web 쪽 실제 경로로 건다.
 * IntersectionObserver 와 scrollIntoView 는 아무것도 하지 않는 대역을 시험마다 끼웠다 뺀다.
 * 네 대체 모두 결제 화면을 그리기 위한 환경 대역이고 시험이 판정하는 협력자가 아니다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkoutScreenElement, type CheckoutScreenPhase } from "@/components/open-step/__tests__/premium-screens";
import { splitWithdrawalNotice } from "@/components/open-step/checkout-messages";
import { getCheckoutLegalMessages } from "@/components/open-step/legal-editions";
import { getMessages } from "@/i18n/messages";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import {
  AC_RETIRED_PHRASES,
  FIXTURE_SUBJECTS,
  PAYER_ONLY_PATTERNS,
  UXDR_0003,
  UX_KEY_REGISTRY,
  expectCheckoutMessagesMatchUxdr,
  follows,
  found,
  phrasesIn,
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
const PHASES: readonly CheckoutScreenPhase[] = ["idle", "pending", "failed"];

type CheckoutElement = "delivery_method" | "withdrawal_notice" | "anyone_opens_notice" | "consent_checkbox" | "consent_label" | "pay_button";

const CHECKOUT_ELEMENTS: readonly CheckoutElement[] = [
  "delivery_method",
  "withdrawal_notice",
  "anyone_opens_notice",
  "consent_checkbox",
  "consent_label",
  "pay_button",
];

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

/** 접힘 배치가 더하는 제한 사실 문장 Key 다. 이 에픽 지원 모듈은 끌어오지 않고 여기에 한 줄로 둔다. */
const RESTRICTION_KEY = "ux.epic_20261102.04.restriction_sentence";

/** 제한 사실 문장 요소다. 없으면 null 이다. */
function keyedRestriction(root: ParentNode): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-ux-key="${RESTRICTION_KEY}"]`);
}

/** 요소와 조상 가운데 숨김 속성(hidden·aria-hidden)이나 열리지 않은 details 안(summary 밖)에 든 것이 있으면 그 설명을 낸다. */
function hiddenReasons(element: HTMLElement): string[] {
  const reasons: string[] = [];
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (node.hasAttribute("hidden")) reasons.push(`${node.tagName.toLowerCase()} hidden`);
    if (node.getAttribute("aria-hidden") === "true") reasons.push(`${node.tagName.toLowerCase()} aria-hidden`);
    if (node instanceof HTMLDetailsElement && !node.open) {
      const summary = Array.from(node.children).find((child) => child.tagName === "SUMMARY");
      if (!summary?.contains(element)) reasons.push("닫힌 details");
    }
  }
  return reasons;
}

/** 화면 04 요소 전부다. 문서 순서이고 없으면 빈 배열이다. */
function allKeyedCheckout(root: ParentNode, element: CheckoutElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-ux-key="${registryKey("04", element)}"]`));
}

/** 상품과 상태로 결제 화면을 그린다. */
async function renderScreen(product: PremiumProduct, phase: CheckoutScreenPhase) {
  return render(await checkoutScreenElement({ product, subjectId: FIXTURE_SUBJECTS[product][0], locale: "ko", phase }));
}

/** 화면이 실제로 그 상태로 그려졌는지 본다. 빈 화면 위에서 아래의 「없다」 단언이 저절로 통과하지 않게 한다. */
function expectPhaseShown(container: HTMLElement, phase: CheckoutScreenPhase, state: string): void {
  const { pending, payFailedNote } = getMessages("ko").ui.paywall;
  const text = container.textContent ?? "";
  expect(text.includes(pending), `${state} 대기 표시가 ${phase === "pending" ? "있다" : "없다"}`).toBe(phase === "pending");
  expect(text.includes(payFailedNote), `${state} 결제 실패 알림이 ${phase === "failed" ? "있다" : "없다"}`).toBe(phase === "failed");
}

/** 요소 텍스트가 부분 문자열을 모두 담는지 본다. */
function expectContainsAll(element: HTMLElement, parts: readonly string[], what: string): void {
  for (const part of parts) {
    expect(element.textContent, `${what} 에 "${part}" 가 있다`).toContain(part);
  }
}

/** 제공 방법·청약철회 안내·결제 확인 칸·결제 버튼 네 요소가 열어보기 흐름을 알리는지 본다. */
function expectOpenFlowElements(container: HTMLElement, state: string, product: PremiumProduct): void {
  const delivery = found(keyedCheckout(container, "delivery_method"), `${state} delivery_method`);
  expect(delivery.textContent?.trim(), `${state} 제공 방법 문구`).toBe(getCheckoutLegalMessages("ko", product, new Date()).deliveryMethod);
  expectContainsAll(delivery, ["목차와 열어보기 버튼", "열어보기를 눌러야"], `${state} 제공 방법`);

  const withdrawal = found(keyedCheckout(container, "withdrawal_notice"), `${state} withdrawal_notice`);
  const restriction = found(keyedRestriction(container), `${state} restriction_sentence`);
  // 접힘 배치에서는 청약철회 안내가 두 요소로 갈라진다. 이어 붙인 값이 옛 전체 문구와 같아야 한다.
  expect(`${withdrawal.textContent?.trim()} ${restriction.textContent?.trim()}`, `${state} 청약철회 안내 문구`).toBe(UXDR_0003.checkout.withdrawalNotice);
  expectContainsAll(withdrawal, ["전액"], `${state} 청약철회 안내`);
  expectContainsAll(restriction, [splitWithdrawalNotice(getCheckoutLegalMessages("ko", product, new Date()).withdrawalNotice).restriction], `${state} 제한 사실 문장`);

  const label = found(keyedCheckout(container, "consent_label"), `${state} consent_label`);
  expect(label.textContent?.trim(), `${state} 결제 확인 칸 문구`).toBe(UXDR_0003.checkout.consentLabel);
  expectContainsAll(label, ["열어보기를 누르면", "단순 변심으로는"], `${state} 결제 확인 칸`);

  const payButton = found(keyedCheckout(container, "pay_button"), `${state} pay_button`);
  expect(phrasesIn(payButton, ["열어보기", "열기"]), `${state} 결제 버튼의 텍스트·aria-label·title 에 열어보기·열기가 없다`).toEqual([]);
}

describe("결제 화면", () => {
  it("TC-open-to-unlock-050 결제 화면 네 요소가 열어보기 흐름을 알리고 지목된 옛 문구가 세 표시 어디에도 없다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리 화면 04 Key 와 UXDR-0003 결제 화면 문구와 AC 옛 문구 세 개
    expectCheckoutKeysInRegistry();
    expectCheckoutMessagesMatchUxdr();

    for (const product of PRODUCTS) {
      for (const phase of PHASES) {
        const state = `${product} ${phase}`;
        const { container } = await renderScreen(product, phase);

        expectPhaseShown(container, phase, state);
        if (phase === "idle") expectOpenFlowElements(container, state, product);
        expect(phrasesIn(container, AC_RETIRED_PHRASES), `${state} 옛 문구가 텍스트·aria-label·title·placeholder 어디에도 없다`).toEqual([]);
        cleanup();
      }
    }
  });

  it("TC-open-to-unlock-050 제한 사실 문장 요소가 있고 접힌 영역 밖에 보인다", async () => {
    for (const product of PRODUCTS) {
      const state = `${product} idle`;
      const { container } = await renderScreen(product, "idle");

      const restrictions = Array.from(container.querySelectorAll<HTMLElement>(`[data-ux-key="${RESTRICTION_KEY}"]`));
      expect(restrictions, `${state} 제한 사실 문장 요소는 하나다`).toHaveLength(1);
      const restriction = found(restrictions[0], `${state} restriction_sentence`);
      expect(hiddenReasons(restriction), `${state} 제한 사실 문장은 숨김·닫힌 details 안이 아니다`).toEqual([]);
      cleanup();
    }
  });

  it("TC-open-to-unlock-053 결제 화면은 결제 버튼 앞에 누구나 열기 고지를 보인다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리 화면 04 Key 와 UXDR-0003 결제 화면 누구나 열기 고지
    expectCheckoutKeysInRegistry();
    expectCheckoutMessagesMatchUxdr();

    for (const product of PRODUCTS) {
      for (const phase of PHASES) {
        const state = `${product} ${phase}`;
        const { container } = await renderScreen(product, phase);

        expectPhaseShown(container, phase, state);
        if (phase === "idle") {
          const notices = allKeyedCheckout(container, "anyone_opens_notice");
          expect(notices, `${state} 고지 요소는 하나다`).toHaveLength(1);
          const notice = found(notices[0], `${state} anyone_opens_notice`);
          expect(notice.textContent?.trim(), `${state} 고지 문구`).toBe(UXDR_0003.checkout.anyoneOpensNotice);
          expectContainsAll(notice, ["누구나 어느 브라우저에서나", "단순 변심으로는"], `${state} 고지`);

          const withdrawal = found(keyedCheckout(container, "withdrawal_notice"), `${state} withdrawal_notice`);
          const label = found(keyedCheckout(container, "consent_label"), `${state} consent_label`);
          const payButton = found(keyedCheckout(container, "pay_button"), `${state} pay_button`);
          expect(follows(withdrawal, notice), `${state} 고지는 청약철회 안내 뒤에 온다`).toBe(true);
          expect(follows(notice, label), `${state} 고지는 결제 확인 칸 앞에 온다`).toBe(true);
          expect(follows(notice, payButton), `${state} 고지는 결제 버튼 앞에 온다`).toBe(true);
        }
        expect(phrasesIn(container, PAYER_ONLY_PATTERNS), `${state} 결제한 사람만 열 수 있다는 표현이 없다`).toEqual([]);
        cleanup();
      }
    }
  });
});
