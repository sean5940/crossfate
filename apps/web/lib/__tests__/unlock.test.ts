import { describe, expect, it, vi } from "vitest";

import { DEFAULT_LOCALE, findProduct, type ProductId } from "@crossfate/narrate";

import { d1Store } from "../db/d1";
import { targetExists } from "../payment/confirm";
import type { PaymentAdapter, PaymentCheckout } from "../purchase";
import { unlockCore, type UnlockDeps } from "../unlock";
import { sqliteD1 } from "./sqliteD1";

const PRODUCT = findProduct("luck-deep", DEFAULT_LOCALE);
const CONSENTED_AT = "2026-10-10T03:04:05.000Z";

// 저장소는 실제 SQL(sqliteD1)이고 대체하는 것은 어댑터와 시계 둘이다. 어댑터는 개발용처럼
// 결제 준비를 바로 통과시키고, 확인에서는 실제 저장소에 구매를 기록한다.
function setup() {
  const store = d1Store(sqliteD1());
  const prepare = vi.fn(
    async (): ReturnType<PaymentAdapter["prepare"]> => ({ ok: true, mode: "instant" }),
  );
  const confirm = vi.fn(
    async ({
      productId,
      targetId,
      consentedAt,
    }: Parameters<PaymentAdapter["confirm"]>[0]): ReturnType<PaymentAdapter["confirm"]> => {
      await store.recordPurchase(
        productId,
        targetId,
        null,
        false,
        consentedAt ? { consentedAt } : undefined,
      );
      return { ok: true };
    },
  );
  const adapter: PaymentAdapter = { live: false, notice: null, prepare, confirm };
  const targetExistsSpy = vi.fn((productId: ProductId, targetId: string) =>
    targetExists(store, productId, targetId),
  );
  const nowSpy = vi.fn(() => new Date(CONSENTED_AT));
  const deps: UnlockDeps = {
    now: nowSpy,
    targetExists: targetExistsSpy,
    // 환불한 구매를 닫는 쪽은 purchase.test.ts 가 시험한다. 여기서는 행이 있으면 열린 것으로 본다.
    isUnlocked: async (productId, targetId) =>
      (await store.findPurchase(productId, targetId)) !== null,
    adapter: () => adapter,
  };
  return { store, deps, prepare, confirm, targetExistsSpy, nowSpy };
}

describe("유료 리포트 열기 판정", () => {
  // 상품이나 대상이 정해지지 않은 요청은 확인 칸 검사보다 먼저 거절한다. 순서가 바뀌면 이런 요청이
  // 확인 칸을 비웠을 때 상품 오류가 아니라 확인 칸 오류로 돌아간다. 두 행은 각자 다른 조건을 지우면 빨개진다.
  it.each([
    { name: "상품을 찾지 못한", product: undefined, targetId: "abc" },
    { name: "대상 아이디가 빈", product: PRODUCT, targetId: "" },
  ])("$name 요청은 확인 칸을 체크하지 않았어도 상품 오류로 거절한다", async ({ product, targetId }) => {
    const { deps } = setup();

    const result = await unlockCore(deps, { product, targetId, consent: false });

    expect(result).toEqual({ ok: false, error: "badProduct" });
  });

  // 확인 칸을 건너뛰고 요청을 직접 보내는 경우를 막는 검사다. 이 검사가 대상 확인보다 앞이어야
  // 확인 칸 없이는 저장소를 조회하지도 않는다.
  it("확인 칸을 체크하지 않으면 없는 대상이어도 확인 칸 오류로 거절하고 대상을 찾아보지 않는다", async () => {
    const { deps, targetExistsSpy } = setup();

    const result = await unlockCore(deps, { product: PRODUCT, targetId: "missing", consent: false });

    expect(result).toEqual({ ok: false, error: "needConsent" });
    expect(targetExistsSpy).not.toHaveBeenCalled();
  });

  // 바로 위 테스트의 짝이다. 같은 없는 대상에 확인 칸만 체크하면 대상을 찾아본 뒤 거절한다.
  // 없는 결과의 결제창이나 구매 기록이 만들어지면 안 되므로 결제 준비까지 가지 않아야 한다.
  it("확인 칸을 체크했어도 없는 대상이면 거절하고 결제를 준비하지 않는다", async () => {
    const { deps, prepare, targetExistsSpy } = setup();

    const result = await unlockCore(deps, { product: PRODUCT, targetId: "missing", consent: true });

    expect(result).toEqual({ ok: false, error: "badProduct" });
    expect(targetExistsSpy).toHaveBeenCalledWith("luck-deep", "missing");
    expect(prepare).not.toHaveBeenCalled();
  });

  // 이미 열린 대상에서 다시 결제를 준비하면 같은 구매에 결제창이 또 뜬다.
  it("이미 열려 있는 대상은 결제를 준비하지 않고 열린 채로 돌려준다", async () => {
    const { store, deps, prepare, confirm } = setup();
    const reading = await store.saveReading({ date: "1994-03-15" });
    await store.recordPurchase("luck-deep", reading.id, null, false);

    const result = await unlockCore(deps, { product: PRODUCT, targetId: reading.id, consent: true });

    expect(result).toEqual({ ok: true });
    expect(prepare).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
  });

  // 바로 위 테스트의 짝이다. 열리지 않은 대상에서는 결제를 준비하고 확인해야 열린다.
  it("아직 열리지 않은 대상은 결제를 준비하고 확인한 뒤 연다", async () => {
    const { store, deps, prepare, confirm } = setup();
    const reading = await store.saveReading({ date: "1994-03-15" });

    const result = await unlockCore(deps, { product: PRODUCT, targetId: reading.id, consent: true });

    expect(result).toEqual({ ok: true });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(confirm).toHaveBeenCalledTimes(1);
  });

  // 청약철회 제한에 동의했다는 증빙이다. 구매 행에는 폼에서 받은 값이 아니라 서버 시계가 읽은
  // 시각이 남아야 한다. 시각을 어댑터에 넘기지 않으면 이 값이 비어 버린다.
  it("확인 칸을 체크하고 열면 구매 행의 동의 시각이 서버 시계가 읽은 시각으로 남는다", async () => {
    const { store, deps } = setup();
    const reading = await store.saveReading({ date: "1994-03-15" });

    const result = await unlockCore(deps, { product: PRODUCT, targetId: reading.id, consent: true });

    expect(result).toEqual({ ok: true });
    expect(await store.findPurchase("luck-deep", reading.id)).toMatchObject({
      consentedAt: CONSENTED_AT,
    });
  });

  // 바로 위 테스트의 짝이다. 확인 칸이 비면 동의한 적이 없으므로 시계를 읽지 않는다. 결제 준비와
  // 확인도 부르지 않아 구매 행이 생기지 않는다. 대상은 실제로 있는 결과라서 확인 칸 검사가
  // 없으면 구매까지 이어진다.
  it("확인 칸을 체크하지 않으면 거절하고 시계도 결제도 건드리지 않아 구매 행이 생기지 않는다", async () => {
    const { store, deps, prepare, confirm, nowSpy } = setup();
    const reading = await store.saveReading({ date: "1994-03-15" });

    const result = await unlockCore(deps, { product: PRODUCT, targetId: reading.id, consent: false });

    expect(result).toEqual({ ok: false, error: "needConsent" });
    expect(nowSpy).not.toHaveBeenCalled();
    expect(prepare).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
    expect(await store.findPurchase("luck-deep", reading.id)).toBeNull();
  });

  // 결제창을 여는 방식은 구매를 나중에 따로 오는 요청이 기록한다. 이 요청이 시각을 실어 보낼
  // 길은 결제 준비뿐이다.
  it("결제창을 여는 방식이면 서버 시계의 시각을 결제 준비에 넘기고 결제 확인은 부르지 않는다", async () => {
    const { store, deps, prepare, confirm } = setup();
    const reading = await store.saveReading({ date: "1994-03-15" });
    const checkout: PaymentCheckout = {
      storeId: "store-test",
      channelKey: "channel-test",
      paymentId: "pay-test",
      orderName: "주문",
      totalAmount: 1000,
      customData: "{}",
    };
    prepare.mockResolvedValueOnce({ ok: true, mode: "window", checkout });

    const result = await unlockCore(deps, { product: PRODUCT, targetId: reading.id, consent: true });

    expect(result).toEqual({ ok: true, checkout });
    expect(prepare).toHaveBeenCalledWith(expect.objectContaining({ consentedAt: CONSENTED_AT }));
    expect(confirm).not.toHaveBeenCalled();
  });

  // 사용자에게 보이는 문구가 오류마다 다르다. 준비 실패는 지금 결제할 수 없다는 안내이고
  // 확인 실패는 결제됐을 수 있다는 안내다.
  it("결제 준비가 실패하면 결제 불가 오류로 거절한다", async () => {
    const { store, deps, prepare } = setup();
    const reading = await store.saveReading({ date: "1994-03-15" });
    prepare.mockResolvedValueOnce({ ok: false });

    const result = await unlockCore(deps, { product: PRODUCT, targetId: reading.id, consent: true });

    expect(result).toEqual({ ok: false, error: "payUnavailable" });
  });

  // 바로 위 테스트의 짝이다. 준비는 통과했는데 확인이 실패하면 결제 불가가 아니라 확인 실패 오류여야
  // 결제됐을 수 있다는 안내가 나간다.
  it("결제 확인이 실패하면 결제 불가가 아니라 결제 확인 실패 오류로 거절한다", async () => {
    const { store, deps, confirm } = setup();
    const reading = await store.saveReading({ date: "1994-03-15" });
    confirm.mockResolvedValueOnce({ ok: false, retryable: false });

    const result = await unlockCore(deps, { product: PRODUCT, targetId: reading.id, consent: true });

    expect(result).toEqual({ ok: false, error: "payFailed" });
  });
});
