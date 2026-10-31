// @vitest-environment jsdom
/**
 * 실제 결제(live) 모드의 결과 페이지 결제 폼에서 구매자 칸과 결제창 요청의 `customer` 를 운영 경로 그대로 본다.
 * 경로: `app/[locale]/result/[id]/page.tsx` → `Paywall` → `CheckoutForm` → `SaleCheckoutForm` → `useSaleBuyerFields`.
 *
 * 해외 판매(엑심베이)는 이름·이메일 두 칸만 그리고 전화 칸이 없다. 포트원 엑심베이 연동 문서가 구매자 성명·이메일을 필수로,
 * 전화번호를 선택으로 둔다. 개발 서버에서 이름·이메일 없이 열면 결제창 준비 요청이
 * `customer.email ... REQUIRED, customer.name ... REQUIRED` 400 으로 실패했다(2026-10-31 확인).
 * 국내 판매(KG이니시스)는 이 에픽 전처럼 이름·휴대폰·이메일 세 칸을 받고 셋을 결제창에 싣는다.
 *
 * 대체 머리는 en-paywall-pages.test.tsx 와 같다. 결제창 SDK(`@portone/browser-sdk/v2`)만 대신해 `requestPayment` 인자를 받는다.
 * 서버 액션 `unlockReport` 는 판매 갈래에 맞는 결제창 값을 돌려주는 대역이다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resultPageElement } from "@/components/global-launch/__tests__/sale-screens";

const { ACCEPTANCE, requestPayment, unlockReport } = vi.hoisted(() => ({
  // jsdom 환경의 import.meta.url 은 파일 주소가 아니라서 작업 폴더로 경로를 만든다.
  ACCEPTANCE: `${process.cwd()}/integration_test/acceptance/`,
  requestPayment: vi.fn<(request: Record<string, unknown>) => Promise<{ code: string; message: string }>>(async () => ({
    code: "PAY_PROCESS_CANCELED",
    message: "closed",
  })),
  unlockReport: vi.fn(),
}));

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => {
  const { libDbModule } = await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`);
  // 성별이 있어야 열 해 흐름 리포트가 생기고 결과 페이지가 결제 구획을 그린다.
  const store = () => {
    const base = libDbModule.store();
    return {
      ...base,
      getReading: async (id: string) => {
        const reading = await base.getReading(id);
        return id.startsWith("gendered-") ? { ...reading, input: { ...reading.input, gender: "female" } } : reading;
      },
    };
  };
  return { ...(await importOriginal<object>()), store };
});
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/render.ts`)).nextServerConnection,
}));
vi.mock("@portone/browser-sdk/v2", () => ({ requestPayment }));

vi.setConfig({ testTimeout: 120_000 });

const CONSENT = '[data-ux-key="ux.open_to_unlock.04.consent_checkbox"]';
const PAY_BUTTON = '[data-ux-key="ux.open_to_unlock.04.pay_button"]';

/** 판매 갈래마다 서버가 돌려줄 결제창 값이다. 구매자 칸은 서버가 채우지 않는다. */
function checkoutFor(channel: "eximbay" | "domestic") {
  return channel === "eximbay"
    ? { storeId: "store", channelKey: "ch-eximbay", paymentId: "pay-x", orderName: "Report", totalAmount: 199, currency: "USD", locale: "EN_US", redirectUrl: "/api/payment/return/en/luck-deep/x", customData: "" }
    : { storeId: "store", channelKey: "ch-domestic", paymentId: "pay-k", orderName: "리포트", totalAmount: 1000, customData: '{"p":"luck-deep","t":"x"}' };
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  // 포트원 값 넷이 있으면 실제 결제 어댑터라 결제 폼이 구매자 칸을 그린다(개발 서버와 같은 모드).
  vi.stubEnv("PORTONE_API_SECRET", "secret");
  vi.stubEnv("PORTONE_WEBHOOK_SECRET", "webhook");
  vi.stubEnv("PORTONE_STORE_ID", "store");
  vi.stubEnv("PORTONE_CHANNEL_KEY", "ch-domestic");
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
  Element.prototype.scrollIntoView = vi.fn();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  requestPayment.mockClear();
  unlockReport.mockReset();
});
afterEach(cleanup);
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

async function mountResult(input: { locale: "en" | "ko"; country: string; channel: "eximbay" | "domestic" }) {
  unlockReport.mockResolvedValue({ checkout: checkoutFor(input.channel) });
  const element = await resultPageElement({ locale: input.locale, country: input.country, id: "gendered-buyer-fields", globalLaunch: true });
  const view = render(element);
  const doc = view.container.ownerDocument;
  const paywall = doc.querySelector("#paywall");
  if (paywall === null) throw new Error("결제 폼(#paywall)이 그려지지 않았습니다");
  const fill = (selector: string, value: string) => fireEvent.change(paywall.querySelector(selector) as HTMLInputElement, { target: { value } });
  const pay = () => {
    const consent = paywall.querySelector(CONSENT) as HTMLInputElement;
    if (!consent.checked) fireEvent.click(consent);
    fireEvent.click(paywall.querySelector(PAY_BUTTON) as HTMLButtonElement);
  };
  return { paywall, fill, pay };
}

describe("US 접속 영어 결과의 해외 판매(엑심베이) 결제 폼", () => {
  it("이름·이메일 칸만 있고 전화 칸과 한국 휴대폰 예시가 없다", async () => {
    const { paywall } = await mountResult({ locale: "en", country: "US", channel: "eximbay" });

    expect(paywall.textContent).toContain("US$1.99");
    expect(paywall.querySelector("#payer-name")).not.toBeNull();
    expect(paywall.querySelector("#payer-email")).not.toBeNull();
    expect(paywall.querySelector("#payer-phone")).toBeNull();
    expect(paywall.querySelector('input[type="tel"]')).toBeNull();
    expect(paywall.textContent ?? "").not.toContain("010-1234-5678");
    expect(paywall.textContent ?? "").not.toMatch(/phone number/i);
  });

  it("이름·이메일을 비우면 결제를 시작하지 않는다", async () => {
    const { pay } = await mountResult({ locale: "en", country: "US", channel: "eximbay" });

    pay();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(unlockReport).not.toHaveBeenCalled();
    expect(requestPayment).not.toHaveBeenCalled();
  });

  it("이름·이메일을 채우면 전화번호 없이 둘을 결제창 요청 customer 로 싣는다", async () => {
    const { fill, pay } = await mountResult({ locale: "en", country: "US", channel: "eximbay" });

    fill("#payer-name", "  Jane Doe ");
    fill("#payer-email", "jane@example.com");
    pay();

    await waitFor(() => expect(requestPayment).toHaveBeenCalledTimes(1));
    const request = requestPayment.mock.calls[0]?.[0] ?? {};
    expect(request).toMatchObject({ currency: "USD", totalAmount: 199, channelKey: "ch-eximbay" });
    expect(request.customer).toEqual({ fullName: "Jane Doe", email: "jane@example.com" });
  });
});

describe("KR 접속 한국어 결과의 국내 판매(KG이니시스) 결제 폼", () => {
  it("이 에픽 전처럼 이름·휴대폰·이메일 세 칸을 그린다", async () => {
    const { paywall } = await mountResult({ locale: "ko", country: "KR", channel: "domestic" });

    expect(paywall.querySelector("#payer-name")).not.toBeNull();
    expect(paywall.querySelector("#payer-phone")).not.toBeNull();
    expect(paywall.querySelector("#payer-email")).not.toBeNull();
  });

  it("휴대폰을 비우면 결제를 시작하지 않는다", async () => {
    const { fill, pay } = await mountResult({ locale: "ko", country: "KR", channel: "domestic" });

    fill("#payer-name", "지민");
    fill("#payer-email", "jimin@example.com");
    pay();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(unlockReport).not.toHaveBeenCalled();
  });

  it("세 칸을 채우면 휴대폰 번호까지 결제창 요청 customer 로 싣는다", async () => {
    const { fill, pay } = await mountResult({ locale: "ko", country: "KR", channel: "domestic" });

    fill("#payer-name", "지민");
    fill("#payer-phone", "010-1234-5678");
    fill("#payer-email", "jimin@example.com");
    pay();

    await waitFor(() => expect(requestPayment).toHaveBeenCalledTimes(1));
    const request = requestPayment.mock.calls[0]?.[0] ?? {};
    expect(request).toMatchObject({ currency: "KRW", payMethod: "CARD" });
    expect(request.customer).toEqual({ fullName: "지민", phoneNumber: "01012345678", email: "jimin@example.com" });
  });
});

describe("화면 가격과 서버 판정이 어긋날 때", () => {
  it("결제 시작 요청에 손님이 본 통화를 싣는다", async () => {
    const { fill, pay } = await mountResult({ locale: "en", country: "US", channel: "eximbay" });

    fill("#payer-name", "Jane Doe");
    fill("#payer-email", "jane@example.com");
    pay();

    await waitFor(() => expect(unlockReport).toHaveBeenCalledTimes(1));
    const formData = unlockReport.mock.calls[0]?.[1] as FormData;
    expect(formData.get("offerCurrency")).toBe("USD");
  });

  it("서버가 offer_changed 로 거절하면 결제창을 열지 않고 화면을 다시 불러 새 가격을 보인다", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload, hash: "" });
    const { fill, pay } = await mountResult({ locale: "en", country: "US", channel: "eximbay" });
    unlockReport.mockResolvedValue({ error: "failed", rejectCode: "offer_changed" });

    fill("#payer-name", "Jane Doe");
    fill("#payer-email", "jane@example.com");
    pay();

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(requestPayment).not.toHaveBeenCalled();
  });
});
