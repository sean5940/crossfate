"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { findProduct } from "@crossfate/narrate";

import { parseBirthFields } from "@/lib/parse";
import {
  isUnlocked,
  paymentAdapter,
  recordPurchase,
} from "@/lib/purchase";
import { saveMatch, saveReading } from "@/lib/store";

export interface FormState {
  error?: string;
}

function readForm(formData: FormData) {
  return parseBirthFields({
    date: String(formData.get("date") ?? ""),
    time: String(formData.get("time") ?? ""),
    unknownTime: formData.get("unknownTime") === "on",
    gender: String(formData.get("gender") ?? ""),
    calendar: String(formData.get("calendar") ?? "solar"),
    leapMonth: formData.get("leapMonth") === "on",
  });
}

function readNickname(formData: FormData): string | undefined {
  const value = String(formData.get("nickname") ?? "").trim();
  return value || undefined;
}

export async function createReading(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = readForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  const reading = await saveReading(parsed.input, readNickname(formData));
  redirect(`/result/${reading.id}`);
}

/**
 * 초대받은 사람이 자기 생일을 넣으면 궁합이 만들어진다.
 *
 * 초대한 쪽은 이미 저장돼 있으므로 아이디만 받아 짝을 짓는다.
 */
/**
 * 유료 리포트를 연다.
 *
 * 결제대행사가 붙기 전이라 지금은 돈을 받지 않는다. 어댑터가 그 사실을
 * 알려주고, 구매 기록에도 실제 결제가 아니었음을 남긴다.
 */
export async function unlockReport(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const productId = String(formData.get("productId") ?? "");
  const targetId = String(formData.get("targetId") ?? "").trim();

  const product = findProduct(productId);
  if (!product || !targetId) {
    return { error: "상품 정보가 올바르지 않습니다." };
  }

  if (await isUnlocked(product.id, targetId)) {
    revalidatePath("/");
    return {};
  }

  const adapter = paymentAdapter();
  const result = await adapter.charge({
    productId: product.id,
    targetId,
    amount: product.price,
  });

  if (!result.ok) {
    return { error: result.reason };
  }

  await recordPurchase(product.id, targetId, result.transactionId, adapter.live);
  revalidatePath("/");
  return {};
}

export async function createMatch(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const inviterId = String(formData.get("inviterId") ?? "").trim();
  if (!inviterId) return { error: "초대 링크가 올바르지 않습니다." };

  const parsed = readForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  const partner = await saveReading(parsed.input, readNickname(formData));
  const match = await saveMatch(inviterId, partner.id);

  redirect(`/match/${match.id}`);
}
