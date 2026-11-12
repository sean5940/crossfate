// @vitest-environment jsdom
/**
 * 결제 화면이 동의 칸을 비운 채 눌렸을 때와 결제 대행이 실패했을 때 보인 표시를 골든 JSON(`checkout-status.json`)으로 뽑는다 (TASK-0b 골든 추출).
 * 원천 커밋(7eb59099)에서만 돈다. 이 에픽의 새 심볼은 import 하지 않는다.
 * 일반 시험 실행에는 잡히지 않고 `vitest.extract.config.ts` 로만 돈다.
 *
 * 화면은 `checkoutScreenElement`(`components/open-step/__tests__/premium-screens`)가 그리는 `Paywall` 이다.
 * 이 폼(`LegacyCheckoutForm`)이 운영 `unlockReport` 서버 액션을 받는 결제 폼이라 결제 요청 골든과 같은 폼이다.
 * 판매 제안 폼(`SaleCheckoutForm`, `checkoutFlowScreenElement` 가 그린다)은 `startCheckout` 으로 결제를 시작해 쓰지 않는다.
 *
 * - 동의 비움(`consent_required`): 처음 그린 화면(`phase: 'idle'`)에서 동의 칸을 체크하지 않은 채 결제 버튼을 누른다.
 *   버튼이 비활성이라 누름은 서버에 닿지 않는다. 화면에 표시가 없으면 `display: null` 로 적는다.
 *   `server_message_key` 는 요청이 서버까지 갔을 때 서버가 돌려주는 오류 글의 사전 키다.
 * - 결제 대행 실패(`failed`): 동의 칸을 체크한 상태에서 실패를 띄운 화면(`phase: 'failed'`)이다.
 *   `server_failure_display` 는 서버 액션이 결제 준비 실패 오류를 돌려줬을 때 같은 폼이 보인 표시다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ReactElement } from "react";

import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { getMessages } from "@/i18n/messages";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { describeDisplay, findDisplayElements, messageKeysFor, type DisplayDescription } from "./display-probe";
import { writeGolden } from "./golden-write";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));

vi.setConfig({ testTimeout: 120_000 });

const PAY_BUTTON = "ux.open_to_unlock.04.pay_button";
const CONSENT_CHECKBOX = "ux.open_to_unlock.04.consent_checkbox";
const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

beforeEach(() => {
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
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

function byKey<T extends Element>(root: ParentNode, key: string): T {
  const el = root.querySelector<T>(`[data-ux-key="${key}"]`);
  if (el === null) throw new Error(`Key ${key} 요소가 없다`);
  return el;
}

/** 표시 요소가 없으면 null, 하나면 서술, 둘 이상이면 던진다. */
function displayOf(root: ParentNode): DisplayDescription | null {
  const found = findDisplayElements(root);
  if (found.length > 1) throw new Error(`표시 요소가 ${found.length}개다: ${found.map((el) => el.outerHTML).join(" | ")}`);
  return found[0] === undefined ? null : describeDisplay(found[0]);
}

function checkConsent(root: ParentNode): void {
  fireEvent.click(byKey<HTMLInputElement>(root, CONSENT_CHECKBOX));
}

function serverKey(text: string): string {
  const [key] = messageKeysFor(text);
  if (key === undefined) throw new Error(`사전에 없는 글: ${text}`);
  return key;
}

async function renderScreen(product: PremiumProduct, phase: "idle" | "failed"): Promise<HTMLElement> {
  const element = await checkoutScreenElement({ product, subjectId: "extract-subject", locale: "ko", phase });
  return render(element).container;
}

/** 서버 액션이 결제 준비 실패 오류를 돌려주는 같은 폼이다. 동의 칸을 체크하고 결제 버튼을 누른 뒤 표시가 뜰 때까지 기다린다. */
async function serverFailureDisplay(product: PremiumProduct): Promise<DisplayDescription | null> {
  const error = getMessages("ko").ui.errors.payUnavailable;
  // checkoutScreenElement 가 만든 문구 공급자 안의 Paywall 에서 action 만 바꾼다. 처음 그린 상태(phase: 'idle')라 같은 폼이다.
  // 구매자 정보 검증(`live`)이 눌림을 막지 않게 live 를 끈다.
  const screen = await checkoutScreenElement({ product, subjectId: "extract-subject", locale: "ko", phase: "idle", live: false });
  const paywall = (screen.props as { children: ReactElement }).children;
  const element = React.cloneElement(screen, {}, React.cloneElement(paywall, { action: async () => ({ error }) }));
  const { container } = render(element);
  checkConsent(container);
  fireEvent.click(byKey<HTMLButtonElement>(container, PAY_BUTTON));
  await waitFor(() => expect(findDisplayElements(container).length).toBeGreaterThan(0));
  return displayOf(container);
}

describe("결제 표시 골든", () => {
  it("checkout-status", async () => {
    const out: Record<string, unknown> = {};

    for (const product of PRODUCTS) {
      const idle = await renderScreen(product, "idle");
      const emptyButton = byKey<HTMLButtonElement>(idle, PAY_BUTTON);
      const emptyDisabled = emptyButton.disabled;
      fireEvent.click(emptyButton);
      await new Promise((resolve) => setTimeout(resolve, 50));
      const consentRequired = {
        pay_disabled: emptyDisabled,
        display: displayOf(idle),
        server_message_key: serverKey(getMessages("ko").ui.errors.needConsent),
      };
      cleanup();

      const failedScreen = await renderScreen(product, "failed");
      checkConsent(failedScreen);
      const failed = {
        pay_disabled: byKey<HTMLButtonElement>(failedScreen, PAY_BUTTON).disabled,
        display: displayOf(failedScreen),
        server_failure_display: null as DisplayDescription | null,
      };
      expect(failed.display).not.toBeNull();
      cleanup();
      failed.server_failure_display = await serverFailureDisplay(product);
      cleanup();

      out[product] = { consent_required: consentRequired, failed };
    }

    writeGolden("checkout-status.json", { products: out });
  });
});
