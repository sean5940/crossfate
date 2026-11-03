// @vitest-environment jsdom
/**
 * 결제 화면 문구와 약관·환불 본문과 처리방침 본문을 골든 JSON 으로 뽑는다 (TASK-0b 골든 추출).
 * 원천 커밋(4acae5c3)에서만 돈다. 이 에픽의 새 심볼은 import 하지 않는다.
 * 일반 시험 실행에는 잡히지 않고 `vitest.extract.config.ts` 로만 돈다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { refundPolicyPageElement, termsPageElement, withI18nProvider } from "@/components/open-step/refund-policy-page";
import LegalPage from "@/app/[locale]/legal/[slug]/page";
import { PRIVACY_SLUG } from "@/i18n/legal/editions";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { FIXTURE_SUBJECTS, restoreEnv, stubGlobalLaunchEnv } from "../../global-launch/support/widget";
import { foldSpaces, splitSentences } from "./golden-text";
import { writeGolden } from "./golden-write";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubGlobalLaunchEnv();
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
  restoreEnv();
});

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

function textOfKey(root: ParentNode, element: string): string {
  const node = root.querySelector(`[data-ux-key="ux.open_to_unlock.04.${element}"]`);
  expect(node, `ux.open_to_unlock.04.${element} 요소`).not.toBeNull();
  return foldSpaces(node?.textContent ?? "");
}

function mainText(root: ParentNode): string {
  const main = root.querySelector("main");
  expect(main, "main 요소").not.toBeNull();
  return foldSpaces(main?.textContent ?? "");
}

describe("결제 화면 문구 골든", () => {
  for (const product of PRODUCTS) {
    it(`checkout-text.${product}.ko`, async () => {
      const subjectId = FIXTURE_SUBJECTS[product][0];
      const { container } = render(await checkoutScreenElement({ product, subjectId, locale: "ko", phase: "idle" }));
      const deliveryMethod = textOfKey(container, "delivery_method");
      const withdrawalNotice = textOfKey(container, "withdrawal_notice");
      const anyoneOpensNotice = textOfKey(container, "anyone_opens_notice");
      writeGolden(`checkout-text.${product}.ko.json`, {
        product,
        subject_id: subjectId,
        delivery_method: deliveryMethod,
        withdrawal_notice: withdrawalNotice,
        anyone_opens_notice: anyoneOpensNotice,
        consent_label: textOfKey(container, "consent_label"),
        guidance_sentences: splitSentences(`${deliveryMethod} ${withdrawalNotice} ${anyoneOpensNotice}`),
      });
    });
  }
});

describe("약관 골든", () => {
  for (const locale of ["ko", "en"]) {
    it(`legal-pages.${locale}`, async () => {
      const terms = render(await termsPageElement(locale));
      const termsText = mainText(terms.container);
      terms.unmount();
      const refund = render(await refundPolicyPageElement(locale));
      const refundText = mainText(refund.container);
      writeGolden(`legal-pages.${locale}.json`, { locale, terms: termsText, refund: refundText });
    });
  }
});

describe("처리방침 골든", () => {
  for (const locale of ["ko", "en"]) {
    it(`privacy-page.${locale}`, async () => {
      const page = await LegalPage({ params: Promise.resolve({ locale, slug: PRIVACY_SLUG }) });
      const { container } = render(withI18nProvider(locale, page));
      writeGolden(`privacy-page.${locale}.json`, { locale, main_text: mainText(container) });
    });
  }
});
