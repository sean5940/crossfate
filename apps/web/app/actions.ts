"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { DEFAULT_LOCALE, findProduct, type Locale } from "@crossfate/narrate";

import { isEnabledLocale, localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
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

/** 폼이 보낸 언어. 없거나 켜지 않은 언어면 기본 언어로 본다. */
function readLocale(formData: FormData): Locale {
  const value = String(formData.get("locale") ?? "");
  return isEnabledLocale(value) ? value : DEFAULT_LOCALE;
}

function readForm(formData: FormData, locale: Locale) {
  const field = (name: string) => String(formData.get(name) ?? "");
  return parseBirthFields({
    date: field("date"),
    time: field("time"),
    unknownTime: formData.get("unknownTime") === "on",
    gender: field("gender"),
    calendar: String(formData.get("calendar") ?? "solar"),
    leapMonth: formData.get("leapMonth") === "on",
    place: {
      country: field("placeCountry"),
      city: field("placeCity"),
      name: field("placeName"),
      lat: field("placeLat"),
      lon: field("placeLon"),
      tz: field("placeTz"),
    },
    locale,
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
  const locale = readLocale(formData);
  const parsed = readForm(formData, locale);
  if (!parsed.ok) return { error: getMessages(locale).ui.errors[parsed.error] };

  const reading = await saveReading(parsed.input, readNickname(formData));
  redirect(localePath(locale, `/result/${reading.id}`));
}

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
  const locale = readLocale(formData);
  const productId = String(formData.get("productId") ?? "");
  const targetId = String(formData.get("targetId") ?? "").trim();

  const product = findProduct(productId, locale);
  if (!product || !targetId) {
    return { error: getMessages(locale).ui.errors.badProduct };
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

/**
 * 초대받은 사람이 자기 생일을 넣으면 궁합이 만들어진다.
 *
 * 초대한 쪽은 이미 저장돼 있으므로 아이디만 받아 짝을 짓는다.
 */
export async function createMatch(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = readLocale(formData);
  const errors = getMessages(locale).ui.errors;
  const inviterId = String(formData.get("inviterId") ?? "").trim();
  if (!inviterId) return { error: errors.badInvite };

  const parsed = readForm(formData, locale);
  if (!parsed.ok) return { error: errors[parsed.error] };

  const partner = await saveReading(parsed.input, readNickname(formData));
  const match = await saveMatch(inviterId, partner.id);

  redirect(localePath(locale, `/match/${match.id}`));
}
