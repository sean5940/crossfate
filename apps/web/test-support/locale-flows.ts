/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-6 이 채운다. 시험 진입점이라 운영 코드가 import 하지 않는다.
import type { SupportedLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import type { FormState } from "@/app/actions";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

export async function createFreeResultForTest(input: {
  birthDate: string;
  birthTime?: string;
  locale: SupportedLocale;
}): Promise<{ resultId: string; path: string }> {
  return { resultId: "", path: "" };
}

export async function createMatchForTest(input: {
  inviterBirthDate: string;
  partnerBirthDate: string;
  locale: SupportedLocale;
}): Promise<{ inviteId: string; invitePath: string; matchId: string; matchPath: string }> {
  return { inviteId: "", invitePath: "", matchId: "", matchPath: "" };
}

export function unlockReportFormForTest(input: {
  product: PremiumProduct;
  subjectId: string;
  locale: string | null;
}): FormData {
  return new FormData();
}

export interface UnlockReportObservation {
  result: FormState;
  purchasesCreated: number;
  providerCalls: number;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁
export function runUnlockReportForTest(input: {
  formData: FormData;
  seed?: readonly PurchaseRecord[];
}): Promise<UnlockReportObservation> {
  return Promise.resolve({ result: {} as FormState, purchasesCreated: 0, providerCalls: 0 });
}
