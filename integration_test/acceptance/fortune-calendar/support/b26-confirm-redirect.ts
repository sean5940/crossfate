/**
 * batch 26 의 서버 액션 `confirmPayment` 복귀 주소 시험(TC-fortune-calendar-017·055·075)이 함께 쓰는 도우미다.
 *
 * - `stubPortoneEnv()`: 승인 조회가 통과하도록 포트원 설정을 켠다. 값은 모두 시험용이다.
 * - `paidPaymentOf({ purchaseId, product, targetId, paidAt })`: 승인 대역이 돌려줄 결제 완료 응답이다. 결제 `customData` 는 `{ p, t }` 두 칸만 담는다.
 * - `confirmViaAction(actions, approval, input)`: 시각을 `at` 으로 고정하고 승인 대역에 결제 완료를 걸어 `confirmPayment` 를 부른다.
 *   던짐은 `{ ok: false, thrown }` 로 받고, 끝나면 항상 Date 고정을 푼다.
 * - `redirectOfRow(purchase, now, groups?)`: 같은 구매 행으로 `periodConfirmRedirect` 를 불러 복귀 주소를 낸다.
 *   함수가 없으면 "periodConfirmRedirect 없음", 던지면 던진 값의 글자를 낸다(항상 string 이라 기대값과 다르게 비교된다).
 * - `redirectShapeProblems(value, forbidden)`: 복귀 주소가 `/` 로 시작하는 같은 사이트 경로인지, 스킴·호스트·본문 금지 조각·생년월일 숫자 꼴이 없는지 본다.
 *   문제 목록을 낸다. 빈 배열이면 통과다.
 *
 * `support/approval.ts` 는 apps/web 을 런타임으로 불러오지 않는다고 약속하므로 동적 import 를 하는 이 도우미는 따로 둔다.
 */

import { expect, vi } from "vitest";

import { describeThrown } from "./b11-deep-reading";
import type { CountingApproval } from "./approval";
import { leakedIn } from "./forbidden";
import type { PeriodForbidden } from "./forbidden";
import { useNow } from "./module-mocks";
import { settle } from "./observe";
import type { Settled } from "./observe";

export function stubPortoneEnv(): void {
  vi.stubEnv("PORTONE_API_SECRET", "test-secret");
  vi.stubEnv("PORTONE_WEBHOOK_SECRET", "test-webhook");
  vi.stubEnv("PORTONE_STORE_ID", "test-store");
  vi.stubEnv("PORTONE_CHANNEL_KEY", "test-channel");
  vi.stubEnv("PORTONE_CHANNEL_TYPE", "TEST");
}

export function paidPaymentOf(input: { purchaseId: string; product: string; targetId: string; paidAt: string }) {
  return {
    ok: true as const,
    payment: {
      id: input.purchaseId,
      status: "PAID",
      transactionId: "tx-1",
      amount: { total: 1000, paid: 1000, cancelled: 0 },
      currency: "KRW",
      channel: { type: "TEST", key: "test-channel" },
      customData: JSON.stringify({ p: input.product, t: input.targetId }),
      paidAt: input.paidAt,
    },
  };
}

export interface ConfirmActions {
  confirmPayment(input: { paymentId: string; productId: string; targetId: string; locale: string }): Promise<unknown>;
}

export interface ConfirmViaActionInput {
  purchaseId: string;
  product: string;
  targetId: string;
  at: Date;
}

export async function confirmViaAction(actions: ConfirmActions, approval: CountingApproval | null, input: ConfirmViaActionInput): Promise<Settled<unknown>> {
  useNow(input.at);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(input.at);
  try {
    approval?.setResult(paidPaymentOf({ purchaseId: input.purchaseId, product: input.product, targetId: input.targetId, paidAt: input.at.toISOString() }));
    return await settle(() => actions.confirmPayment({ paymentId: input.purchaseId, productId: input.product, targetId: input.targetId, locale: "ko" }));
  } finally {
    vi.useRealTimers();
  }
}

export async function redirectOfRow(purchase: unknown, now: Date, groups?: unknown): Promise<string> {
  const products: Record<string, unknown> = await import("@/server/fortune-calendar/products");
  const fn = products.periodConfirmRedirect;
  if (typeof fn !== "function") return "periodConfirmRedirect 없음";
  const called = await settle(() => fn({ purchase, locale: "ko", now }, groups === undefined ? undefined : { groups }));
  if (!called.ok) return describeThrown(called.thrown);
  return typeof called.value === "string" ? called.value : `문자열 아님: ${JSON.stringify(called.value)}`;
}

const BIRTH_SHAPES = ["1995-03-04", "19950304", "1997-11-28", "19971128"] as const;

export function redirectShapeProblems(value: unknown, forbidden: PeriodForbidden): string[] {
  // 거짓 통과를 막는 대조군: 금지 조각 하나를 담은 문자열은 반드시 걸려야 한다.
  const sample = "fragments" in forbidden ? forbidden.fragments[0] : undefined;
  expect(sample === undefined ? [] : leakedIn(forbidden, sample), "금지 조각 대조군").not.toHaveLength(0);
  if (typeof value !== "string") return [`문자열이 아니다: ${describeThrown(value)}`];
  const problems: string[] = [];
  if (!value.startsWith("/")) problems.push("/ 로 시작하지 않는다");
  if (value.includes("//")) problems.push("// 가 있다");
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) problems.push("스킴이 있다");
  for (const leaked of leakedIn(forbidden, value)) problems.push(`본문 금지 조각: ${leaked}`);
  for (const shape of BIRTH_SHAPES) if (value.includes(shape)) problems.push(`생년월일 꼴: ${shape}`);
  return problems;
}
