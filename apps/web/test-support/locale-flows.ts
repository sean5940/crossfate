// 시험 진입점이라 운영 코드가 import 하지 않는다.
import { vi } from "vitest";

import type { SupportedLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { encodeCustomData } from "@/lib/payment/verify";
import * as purchase from "@/lib/purchase";
import { parseBirthFields } from "@/lib/parse";
import { saveMatch, saveReading } from "@/lib/store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";
import type { FormState } from "@/app/actions";

export async function createFreeResultForTest(input: {
  birthDate: string;
  birthTime?: string;
  locale: SupportedLocale;
  /** 없으면 성별 없는 결과다. 성별이 없으면 결과 페이지가 결제 진입을 그리지 않는다. */
  gender?: "male" | "female";
}): Promise<{ resultId: string; path: string }> {
  const parsed = parseBirthFields({
    date: input.birthDate,
    time: input.birthTime ?? "",
    unknownTime: input.birthTime === undefined,
    calendar: "solar",
    gender: input.gender,
    locale: input.locale,
  });
  if (!parsed.ok) throw new Error(`생년월일을 읽지 못했습니다: ${parsed.error}`);
  const saved = await saveReading(parsed.input);
  return { resultId: saved.id, path: publicPath(input.locale, `/result/${saved.id}`) };
}

export async function createMatchForTest(input: {
  inviterBirthDate: string;
  partnerBirthDate: string;
  locale: SupportedLocale;
}): Promise<{ inviteId: string; invitePath: string; matchId: string; matchPath: string }> {
  const inviter = await createFreeResultForTest({ birthDate: input.inviterBirthDate, locale: input.locale });
  const partner = await createFreeResultForTest({ birthDate: input.partnerBirthDate, locale: input.locale });
  const match = await saveMatch(inviter.resultId, partner.resultId);
  return {
    inviteId: inviter.resultId,
    invitePath: publicPath(input.locale, `/invite/${inviter.resultId}`),
    matchId: match.id,
    matchPath: publicPath(input.locale, `/match/${match.id}`),
  };
}

/** 운영 결제 시작 폼과 같은 칸이다. locale 이 null 이면 locale 칸을 넣지 않는다. */
export function unlockReportFormForTest(input: {
  product: PremiumProduct;
  subjectId: string;
  locale: string | null;
}): FormData {
  const formData = new FormData();
  formData.set("productId", input.product);
  formData.set("targetId", input.subjectId);
  formData.set("consent", "on");
  if (input.locale !== null) formData.set("locale", input.locale);
  return formData;
}

export interface UnlockReportObservation {
  result: FormState;
  purchasesCreated: number;
  providerCalls: number;
}

/**
 * 메모리 구매 저장소와 결제 대행사 대역 아래에서 운영 unlockReport 를 한 번 부른다.
 * purchasesCreated 는 대역 confirm 이 쌓은 기록 수다.
 */
export async function runUnlockReportForTest(input: {
  formData: FormData;
  seed?: readonly PurchaseRecord[];
  /** "window" 이면 대역 prepare 가 결제창 요청 값을 돌려준다. 기본값은 바로 열기("instant")다. */
  prepare?: "instant" | "window";
  /** 시험 파일이 `@/app/actions` 를 대체했을 때 실제 서버 액션을 넘긴다. 비우면 `@/app/actions` 의 값을 부른다. */
  unlockReport?: (typeof import("@/app/actions"))["unlockReport"];
}): Promise<UnlockReportObservation> {
  const unlockReport = input.unlockReport ?? (await import("@/app/actions")).unlockReport;
  const memory = createMemoryPurchaseStore(input.seed ?? []);
  const created: PurchaseRecord[] = [];
  let providerCalls = 0;

  const adapterSpy = vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ productId, targetId, orderName, amount }) => {
          providerCalls += 1;
          if (input.prepare !== "window") return { ok: true, mode: "instant" };
          return {
            ok: true,
            mode: "window",
            checkout: {
              storeId: "store-test",
              channelKey: "channel-test",
              paymentId: `payment-test-${providerCalls}`,
              orderName,
              totalAmount: amount,
              customData: encodeCustomData(productId, targetId),
            },
          };
        },
        confirm: async ({ productId, targetId }) => {
          providerCalls += 1;
          created.push({
            id: `stub-${created.length + 1}`,
            product: productId as PremiumProduct,
            subjectId: targetId,
            amount: 0,
            paymentKey: "",
            paymentConfirmedAt: null,
            openedAt: null,
            refundedAt: null,
            refundInquiryAt: null,
            refundClaimedAt: null,
            currency: "KRW",
            payChannel: "domestic",
            settleFailure: null,
            settleCheckedAt: null,
          });
          return { ok: true };
        },
      }) as ReturnType<typeof purchase.paymentAdapter>,
  );
  const unlockedSpy = vi.spyOn(purchase, "isUnlocked").mockImplementation(async (productId, targetId) => {
    if (created.some((r) => r.product === productId && r.subjectId === targetId)) return true;
    const found = await memory.findBySubject(productId as PremiumProduct, targetId);
    return found !== null && found.refundedAt === null;
  });

  try {
    const result = await unlockReport({}, input.formData);
    return { result, purchasesCreated: created.length, providerCalls };
  } finally {
    adapterSpy.mockRestore();
    unlockedSpy.mockRestore();
  }
}
