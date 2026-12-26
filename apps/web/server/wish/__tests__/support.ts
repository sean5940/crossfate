/** 소원지 시험이 함께 쓰는 값과 가짜 포트원이다. 실제 포트원을 부르지 않는다. */
import type { PortonePayment } from "@/lib/payment/verify";

import { wishCustomData, type PortoneConfig, type WishSettleDeps } from "../settle";
import type { PaidWishStore, WishDraft } from "../wish-store";

export const READY = "저녁마다 부엌 불이 켜져 있기를";
export const OWN = "비밀스러운 내 소원 한 줄";
export const NOW = new Date("2027-01-20T03:00:00Z");
export const minutes = (n: number, from = NOW) => new Date(from.getTime() + n * 60_000);

export const CONFIG: PortoneConfig = {
  mode: "portone",
  apiSecret: "test-api-secret",
  webhookSecret: "test-webhook-secret",
  storeId: "store-test",
  channelKey: "channel-test",
  channelType: "TEST",
};

export const WISH = { id: "wishid000001", key: "readkey00000000000000001", paymentId: "pay-1" };

export function paidPayment(over: Partial<PortonePayment> = {}): PortonePayment {
  return {
    id: WISH.paymentId,
    status: "PAID",
    transactionId: "tx-1",
    amount: { total: 1000, paid: 1000, cancelled: 0 },
    currency: "KRW",
    channel: { type: "TEST", key: "channel-test" },
    customData: wishCustomData(WISH.id),
    paidAt: NOW.toISOString(),
    ...over,
  };
}

/** 결제 번호마다 정한 답을 주는 가짜 조회다. 숫자는 그 상태 코드, 없는 번호는 404 다. */
export function fakePortone(answers: Record<string, PortonePayment | number>) {
  const asked: string[] = [];
  const fetchImpl = (async (url: string | URL | Request) => {
    const paymentId = decodeURIComponent(String(url).split("/").at(-1) ?? "");
    asked.push(paymentId);
    const answer = answers[paymentId] ?? 404;
    return typeof answer === "number" ? new Response("{}", { status: answer }) : Response.json(answer);
  }) as typeof fetch;
  return { fetchImpl, asked };
}

export function startWish(store: PaidWishStore, over: Partial<WishDraft & typeof WISH & { now: Date }> = {}): Promise<boolean> {
  return store.start({ ...WISH, whom: 2, body: READY, openWanted: true, now: minutes(-5), since: minutes(-65), limit: 200, ...over });
}

export const depsOf = (store: PaidWishStore, payment: PortonePayment | number = paidPayment(), now = NOW): WishSettleDeps => ({
  store,
  config: CONFIG,
  now,
  fetchImpl: fakePortone({ [WISH.paymentId]: payment }).fetchImpl,
});
