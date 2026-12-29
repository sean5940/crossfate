// @vitest-environment node
/**
 * 상세 풀이·궁합 결제가 휴대폰 결제창에서 막혔을 때 어디로 돌아오는지 본다.
 * 안내와 다시 결제하는 폼은 결제 화면에만 있다. 결과·궁합 화면으로 돌아오면 손님은 결제가 안 된 줄 모른다.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ live: true, confirm: vi.fn() }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/purchase", () => ({ paymentAdapter: () => ({ live: mocks.live }) }));
vi.mock("@/server/payment/confirm-checkout", () => ({ confirmCheckoutPayment: mocks.confirm }));

import { GET } from "@/app/api/payment/return/[locale]/[productId]/[targetId]/route";

async function backTo(productId: string, search: string): Promise<string | null> {
  const request = new Request(`http://localhost/api/payment/return/ko/${productId}/t-1${search}`);
  const response = await GET(request, { params: Promise.resolve({ locale: "ko", productId, targetId: "t-1" }) });
  expect(response.status).toBe(303);
  return response.headers.get("Location");
}

beforeEach(() => {
  mocks.live = true;
  mocks.confirm.mockReset();
});

describe.each([
  ["luck-deep", "/result/t-1"],
  ["match-deep", "/match/t-1"],
])("%s 결제에서 돌아올 때", (productId, screen) => {
  const failed = `${screen}/checkout?pay=failed`;

  it.each([
    ["카드가 거절되면", "?paymentId=pay-1&code=FAILURE_TYPE_PG&pgCode=00HH"],
    ["결제 번호가 없으면", ""],
  ])("%s 확인하지 않고 안내가 있는 결제 화면으로 보낸다", async (_name, search) => {
    expect(await backTo(productId, search)).toBe(failed);
    expect(mocks.confirm).not.toHaveBeenCalled();
  });

  it("결제가 확인되지 않으면 결제 화면으로 보낸다", async () => {
    mocks.confirm.mockResolvedValue({ ok: false, retryable: false });
    expect(await backTo(productId, "?paymentId=pay-1")).toBe(failed);
  });

  it("포트원이 답하지 않아 결제가 됐는지 모르면 다시 내라고 하지 않고 상품 화면으로만 보낸다", async () => {
    mocks.confirm.mockResolvedValue({ ok: false, retryable: true });
    expect(await backTo(productId, "?paymentId=pay-1")).toBe(screen);
  });

  it("개발용 결제이면 결제 화면으로 보낸다", async () => {
    mocks.live = false;
    expect(await backTo(productId, "?paymentId=pay-1")).toBe(failed);
    expect(mocks.confirm).not.toHaveBeenCalled();
  });

  it("결제됐으면 산 것이 열리는 화면으로 보낸다", async () => {
    mocks.confirm.mockResolvedValue({ ok: true });
    expect(await backTo(productId, "?paymentId=pay-1")).toBe(screen);
  });
});
