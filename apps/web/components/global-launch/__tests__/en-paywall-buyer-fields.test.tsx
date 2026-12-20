// @vitest-environment jsdom
/**
 * 실제 결제(live) 모드의 결제 화면 폼에서 구매자 칸과 결제창 요청의 `customer` 를 운영 경로 그대로 본다.
 * 경로: 결과 화면 안내 카드 → `/result/[id]/checkout` 의 `checkoutPageContent` → `CheckoutForm` → `SaleCheckoutForm` → `useSaleBuyerFields`.
 * 결과 화면은 결제 구획을 걷고 결제 화면으로 보내므로 이 시험은 결제 화면을 마운트한다. 확인하는 값은 그대로다.
 *
 * 2026-11-01 부터 해외 판매도 엑심베이가 아니라 국내와 같은 KG이니시스 채널(해외카드, 원화 2,900원)이다.
 * 포트원 이니시스 V2 연동 문서가 PC 결제에서 `customer.fullName`·`phoneNumber`·`email` 을 필수로 둬서
 * 해외 판매도 이름·휴대폰·이메일 세 칸을 받는다. 휴대폰 칸은 국가 번호를 붙인 해외 번호를 받는다.
 * 국내 판매(KG이니시스)는 이 에픽 전처럼 이름·국내 휴대폰·이메일 세 칸을 받고 셋을 결제창에 싣는다.
 * 해외 결제 스위치(OVERSEAS_SALES)가 꺼지면 한국 밖 접속은 결제 칸 대신 결제 불가 안내를 본다.
 *
 * 대체 머리는 en-paywall-pages.test.tsx 와 같다. 결제창 스크립트 불러오기(`components/payment/portone-loader`)만 대신해 `requestPayment` 인자를 받는다.
 * 서버 액션 `unlockReport` 는 판매 갈래에 맞는 결제창 값을 돌려주는 대역이다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resultPageElement } from "@/components/global-launch/__tests__/sale-screens";
import { SALE_MESSAGES_EN } from "@/components/global-launch/sale-messages";
import { checkoutPageContent } from "@/components/checkout/checkout-page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";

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
vi.mock("@/components/payment/portone-loader", () => ({ loadPortOne: async () => ({ requestPayment }) }));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

vi.setConfig({ testTimeout: 120_000 });

const CONSENT = '[data-ux-key="ux.open_to_unlock.04.consent_checkbox"]';
const PAY_BUTTON = '[data-ux-key="ux.open_to_unlock.04.pay_button"]';

/** 판매 갈래마다 서버가 돌려줄 결제창 값이다. 구매자 칸은 서버가 채우지 않는다. */
function checkoutFor(channel: "overseas" | "domestic") {
  return channel === "overseas"
    ? { storeId: "store", channelKey: "ch-domestic", paymentId: "pay-x", orderName: "Report", totalAmount: 2900, currency: "KRW", payMethod: "CARD", locale: "EN_US", redirectUrl: "/api/payment/return/en/luck-deep/x", customData: '{"p":"luck-deep","t":"x"}' }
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

/**
 * 결과 화면의 안내 카드가 가리키는 결제 화면(`/result/<id>/checkout`)을 마운트한다.
 * 판매 문맥(접속 나라·스위치)은 결과 페이지 진입점이 정하므로 그 렌더를 한 번 거친 뒤 결제 화면을 그린다.
 */
async function renderCheckoutScreen(input: { locale: "en" | "ko"; country: string; overseasSales?: boolean }) {
  const id = "gendered-buyer-fields";
  await resultPageElement({ locale: input.locale, country: input.country, id, salesOpen: true, overseasSales: input.overseasSales ?? true });
  // 시험 도움 `checkoutPageElement` 는 jsdom 에서 못 불러(저장소 시험 도움이 import.meta.url 파일 경로를 읽는다) 같은 두 줄을 여기서 부른다.
  const content = await checkoutPageContent({ product: "luck-deep", id, locale: input.locale, now: new Date() });
  return render(withI18nProvider(input.locale, content));
}

async function mountCheckout(input: {
  locale: "en" | "ko";
  country: string;
  channel: "overseas" | "domestic";
  overseasSales?: boolean;
}) {
  unlockReport.mockResolvedValue({ checkout: checkoutFor(input.channel) });
  const view = await renderCheckoutScreen(input);
  const paywall = view.container;
  if (paywall.querySelector(PAY_BUTTON) === null) throw new Error("결제 화면에 결제 버튼이 그려지지 않았습니다");
  const fill = (selector: string, value: string) => fireEvent.change(paywall.querySelector(selector) as HTMLInputElement, { target: { value } });
  const pay = () => {
    const consent = paywall.querySelector(CONSENT) as HTMLInputElement;
    if (!consent.checked) fireEvent.click(consent);
    fireEvent.click(paywall.querySelector(PAY_BUTTON) as HTMLButtonElement);
  };
  return { paywall, fill, pay };
}

describe("US 접속 영어 결과의 해외 판매(KG이니시스 해외카드) 결제 화면", () => {
  it("달러 참고와 청구 원화 ₩2,900 가격과 이름·휴대폰(국가 번호 포함)·이메일 세 칸을 그리고 한국 휴대폰 예시가 없다", async () => {
    const { paywall } = await mountCheckout({ locale: "en", country: "US", channel: "overseas" });

    // 2026-11-01 사용자 결정: 달러는 참고로만 보이고 청구는 원화다. 옛 엑심베이 달러 가격은 남지 않는다.
    expect(paywall.textContent).toContain("About US$2, charged as ₩2,900");
    expect(paywall.textContent).toContain("Your card is charged ₩2,900 (Korean won).");
    expect(paywall.textContent ?? "").not.toContain("US$1.99");
    expect(paywall.querySelector("#payer-name")).not.toBeNull();
    expect(paywall.querySelector("#payer-phone")).not.toBeNull();
    expect(paywall.querySelector("#payer-email")).not.toBeNull();
    expect(paywall.textContent).toContain("Mobile phone number (with country code)");
    expect(paywall.textContent ?? "").not.toContain("010-1234-5678");
  });

  it("휴대폰을 비우면 결제를 시작하지 않는다", async () => {
    const { fill, pay } = await mountCheckout({ locale: "en", country: "US", channel: "overseas" });

    fill("#payer-name", "Jane Doe");
    fill("#payer-email", "jane@example.com");
    pay();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(unlockReport).not.toHaveBeenCalled();
    expect(requestPayment).not.toHaveBeenCalled();
  });

  it("해외 번호는 국내 휴대폰 검증에 막히지 않고 숫자만 남겨 결제창 요청 customer 로 싣는다", async () => {
    const { fill, pay } = await mountCheckout({ locale: "en", country: "US", channel: "overseas" });

    fill("#payer-name", "  Jane Doe ");
    fill("#payer-phone", "+1 (415) 555-0123");
    fill("#payer-email", "jane@example.com");
    pay();

    await waitFor(() => expect(requestPayment).toHaveBeenCalledTimes(1));
    const request = requestPayment.mock.calls[0]?.[0] ?? {};
    expect(request).toMatchObject({ currency: "KRW", totalAmount: 2900, channelKey: "ch-domestic", locale: "EN_US", payMethod: "CARD" });
    expect(request.customer).toEqual({ fullName: "Jane Doe", phoneNumber: "14155550123", email: "jane@example.com" });
  });
});

describe("해외 결제 스위치를 끈 US 접속 영어 결과", () => {
  it("결제 칸과 결제 버튼 없이 결제 불가 안내를 보이고 '곧 열린다' 같은 약속을 하지 않는다", async () => {
    const view = await renderCheckoutScreen({ locale: "en", country: "US", overseasSales: false });
    const text = view.container.textContent ?? "";

    expect(view.container.querySelector("#payer-name")).toBeNull();
    expect(view.container.querySelector("#payer-phone")).toBeNull();
    expect(view.container.querySelector(PAY_BUTTON)).toBeNull();
    expect(text).toContain(SALE_MESSAGES_EN.unavailableNotice);
    // 결제 불가 안내가 열릴 날을 약속하지 않는다.
    expect(SALE_MESSAGES_EN.unavailableNotice).not.toMatch(/soon|later|coming/i);
  });
});

describe("KR 접속 한국어 결과의 국내 판매(KG이니시스) 결제 폼", () => {
  it("이 에픽 전처럼 이름·휴대폰·이메일 세 칸을 그린다", async () => {
    const { paywall } = await mountCheckout({ locale: "ko", country: "KR", channel: "domestic" });

    expect(paywall.querySelector("#payer-name")).not.toBeNull();
    expect(paywall.querySelector("#payer-phone")).not.toBeNull();
    expect(paywall.querySelector("#payer-email")).not.toBeNull();
  });

  it("휴대폰을 비우면 결제를 시작하지 않는다", async () => {
    const { fill, pay } = await mountCheckout({ locale: "ko", country: "KR", channel: "domestic" });

    fill("#payer-name", "지민");
    fill("#payer-email", "jimin@example.com");
    pay();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(unlockReport).not.toHaveBeenCalled();
  });

  it("세 칸을 채우면 휴대폰 번호까지 결제창 요청 customer 로 싣는다", async () => {
    const { fill, pay } = await mountCheckout({ locale: "ko", country: "KR", channel: "domestic" });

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
  it("결제 시작 요청에 손님이 본 통화와 금액을 싣는다", async () => {
    const { fill, pay } = await mountCheckout({ locale: "en", country: "US", channel: "overseas" });

    fill("#payer-name", "Jane Doe");
    fill("#payer-phone", "+44 7700 900123");
    fill("#payer-email", "jane@example.com");
    pay();

    await waitFor(() => expect(unlockReport).toHaveBeenCalledTimes(1));
    const formData = unlockReport.mock.calls[0]?.[1] as FormData;
    expect(formData.get("offerCurrency")).toBe("KRW");
    expect(formData.get("offerAmount")).toBe("2900");
  });

  it("서버가 offer_changed 로 거절하면 결제창을 열지 않고 화면을 다시 불러 새 가격을 보인다", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload, hash: "" });
    const { fill, pay } = await mountCheckout({ locale: "en", country: "US", channel: "overseas" });
    unlockReport.mockResolvedValue({ error: "failed", rejectCode: "offer_changed" });

    fill("#payer-name", "Jane Doe");
    fill("#payer-phone", "+44 7700 900123");
    fill("#payer-email", "jane@example.com");
    pay();

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(requestPayment).not.toHaveBeenCalled();
  });
});
