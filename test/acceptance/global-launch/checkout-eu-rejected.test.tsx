// @vitest-environment jsdom
/**
 * 결제 화면을 연 뒤 EU·영국 접속으로 거절된 결제 시작의 인수 테스트다. TC-global-launch-047 을 본다.
 *
 * 머리 단언은 모든 시험이 끝난 뒤 afterEach 에서 돈다. `payButtonCount` 가 손 조각 2 와 빈 조각 0 을 내는지 본다.
 * `hangulCount('Life 원 Flow')` 가 1 인지도 같이 본다.
 * 화면은 US·KR 접속으로 그리고 결제 시작은 DE·GB 접속으로 보낸다. 결제 확인 칸은 누르기 전에 시험이 체크한다.
 */

import { fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { checkoutFlowScreenElement, payButtonCount } from "@/components/global-launch/__tests__/sale-screens";
import { hangulCount, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import type { AppLocale } from "@/i18n/config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { installBrowserStubs, mountElement, payButtonOf, removeBrowserStubs } from "./support/b13-15-flow";
import {
  FIXTURE_SUBJECTS,
  GL_KEYS,
  OTU_KEYS,
  byKey,
  checkConsent,
  createStartCalls,
  expectHeads,
  found,
  pendingOpener,
  restoreEnv,
  stubGlobalLaunchEnv,
} from "./support/widget";

process.env.TZ = "UTC";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});
afterEach(removeBrowserStubs);
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount }));

/** open-to-unlock 이 결제 화면에 단 안내 요소의 레지스트리 문자열이다. 이 에픽은 거기에 새 Key 를 달지 않는다. */
const OTU_NOTICE_KEYS = [
  "ux.open_to_unlock.04.withdrawal_notice",
  "ux.open_to_unlock.04.anyone_opens_notice",
  "ux.open_to_unlock.04.delivery_method",
] as const;

const CASES: readonly { label: string; locale: AppLocale; renderCountry: string; startCountry: string }[] = [
  { label: "en 화면 US 접속에서 DE 접속으로 시작", locale: "en", renderCountry: "US", startCountry: "DE" },
  { label: "ko 화면 KR 접속에서 GB 접속으로 시작", locale: "ko", renderCountry: "KR", startCountry: "GB" },
];

describe("TC-global-launch-047 거절된 결제 시작", () => {
  for (const { label, locale, renderCountry, startCountry } of CASES) {
    it(`TC-global-launch-047 ${label}이 거절되면 결제 불가 안내만 보이고 구매 기록과 결제창 열림이 없다`, async () => {
      const store = createMemoryPurchaseStore([]);
      const opener = pendingOpener();
      const startCalls = createStartCalls();
      const root = await mountElement(
        () =>
          checkoutFlowScreenElement({
            product: "luck-deep",
            subjectId: FIXTURE_SUBJECTS["luck-deep"][0],
            locale,
            renderCountry,
            startCountry,
            store,
            opener,
            startCalls,
          }),
        "결제 화면",
      );
      found(byKey(root, OTU_KEYS.payButton), "누르기 전 결제 버튼");
      checkConsent(root);
      fireEvent.click(payButtonOf(root));

      await waitFor(() => expect(startCalls.count, "결제 시작 요청 수").toBe(1));
      await waitFor(() => expect(byKey(root, GL_KEYS["04.eu_unavailable_notice"]), "결제 불가 안내").not.toBeNull());
      for (const button of Array.from(root.querySelectorAll("button"))) fireEvent.click(button);

      expect(startCalls.count, "모든 버튼을 누른 뒤 결제 시작 요청 수").toBe(1);
      expect(store.all(), "새 구매 기록 수").toHaveLength(0);
      expect(opener.calls, "결제창 열림 수").toHaveLength(0);
      expect(byKey(root, GL_KEYS["04.pay_error"]), "실패 안내").toBeNull();
      expect(byKey(root, GL_KEYS["04.pay_progress"]), "진행 중 표시").toBeNull();

      const notices = root.querySelectorAll(`[data-ux-key="${GL_KEYS["04.eu_unavailable_notice"]}"]`);
      expect(notices, "결제 불가 안내 수").toHaveLength(1);
      const notice = found(notices[0], "결제 불가 안내");
      expect(notice.getAttribute("role"), "결제 불가 안내 role").toBe("status");
      expect(notice.textContent, "결제 불가 안내 글").toBe(getSaleMessages(locale).unavailableNotice);
      if (locale === "en") expect(hangulCount(visibleText(notice)), "en 결제 불가 안내의 한글 글자 수").toBe(0);

      for (const key of [OTU_KEYS.consentCheckbox, "ux.open_to_unlock.04.consent_label", OTU_KEYS.payButton]) {
        expect(byKey(root, key), `${key} 요소`).toBeNull();
      }
      expect(payButtonCount(root), "결제창을 여는 요소 수").toBe(0);
      for (const key of [GL_KEYS["04.product_name"], GL_KEYS["04.price"], GL_KEYS["04.terms_link"], GL_KEYS["04.refund_link"], ...OTU_NOTICE_KEYS]) {
        expect(byKey(root, key), `${key} 요소`).not.toBeNull();
      }
    });
  }
});
