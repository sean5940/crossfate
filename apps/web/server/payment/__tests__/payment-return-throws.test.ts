// @vitest-environment node
/** 모바일 결제 복귀에서 저장소나 결제 확인이 던져도 빈 500 대신 상품 화면이 열리는지 본다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ confirmReport: vi.fn(), confirmPeriod: vi.fn(), redirect: vi.fn() }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/purchase", () => ({ paymentAdapter: () => ({ live: true }) }));
vi.mock("@/server/payment/confirm-checkout", () => ({ confirmCheckoutPayment: mocks.confirmReport }));
vi.mock("@/server/fortune-calendar/period-checkout", () => ({ confirmPeriodCheckout: mocks.confirmPeriod }));
vi.mock("@/server/fortune-calendar/products", async (original) => ({
  ...(await original<typeof import("@/server/fortune-calendar/products")>()),
  periodConfirmRedirect: mocks.redirect,
}));

import { GET } from "@/app/api/payment/return/[locale]/[productId]/[targetId]/route";

const BIRTH = "1990-05-17";
const SECRET = "portone-api-secret";
/** 저장소 파일이 깨졌을 때 나는 오류처럼 오류 문장에 생년월일이 섞인 모양이다. */
const leaky = () => new SyntaxError(`Unexpected token in {"birth":"${BIRTH}"} ${SECRET}`);

const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);

function callReturn(locale: string, productId: string, targetId: string, search = "?paymentId=pay-1&note=memo"): Promise<Response> {
  const request = new Request(`http://localhost/api/payment/return/${locale}/${productId}/${targetId}${search}`);
  return GET(request, { params: Promise.resolve({ locale, productId, targetId }) });
}

beforeEach(() => {
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  for (const mock of Object.values(mocks)) mock.mockReset().mockRejectedValue(leaky());
  logged.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("결제 복귀가 던졌을 때", () => {
  it.each([
    ["ko", "luck-deep", "/result/t-1"],
    ["ko", "match-deep", "/match/t-1"],
    ["en", "luck-deep", "/en/result/t-1"],
    ["ko", "year-deep", "/result/t-1"],
    ["ko", "week-deep", "/match/t-1"],
    ["ko", "group-deep", "/group/t-1"],
  ])("%s 의 %s 는 ?pay 없이 %s 로 303 한다", async (locale, productId, screen) => {
    const response = await callReturn(locale, productId, "t-1");

    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe(screen);
  });

  it("기간 상품은 확인이 끝난 뒤 돌아갈 주소를 만들다 던져도 상품 화면으로 보낸다", async () => {
    mocks.confirmPeriod.mockResolvedValue({ status: "confirmed", purchase: { periodKey: "2026", paymentKey: "pay-1" } });

    const response = await callReturn("ko", "group-deep", "g-1");

    expect(mocks.redirect).toHaveBeenCalledOnce();
    expect(response.headers.get("Location")).toBe("/group/g-1");
  });

  it("로그에는 상품과 결제 번호와 오류 이름만 남긴다", async () => {
    await callReturn("ko", "luck-deep", "t-1");

    expect(logged.mock.calls).toEqual([["[payment] 결제 복귀 처리 실패 luck-deep pay-1: SyntaxError"]]);
  });

  it("결제 번호 꼴이 아닌 값은 로그에 옮기지 않는다", async () => {
    await callReturn("ko", "luck-deep", "t-1", `?paymentId=${encodeURIComponent(`${BIRTH} 소원`)}`);

    expect(logged.mock.calls).toEqual([["[payment] 결제 복귀 처리 실패 luck-deep 번호 없음: SyntaxError"]]);
  });
});
