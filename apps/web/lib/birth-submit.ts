import { DEFAULT_LOCALE, type Locale } from "@crossfate/narrate";

import { isEnabledLocale, localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { grantOwnership } from "@/lib/ownership";
import { checkAge, errorFieldOf, parseBirthFields, type ErrorField, type ParseResult } from "@/lib/parse";
import { asAppLocale, parseStartIntent, resultPathAfterBirth, START_INTENT_PARAM } from "@/lib/start-intent";
import { saveMatch, saveReading } from "@/lib/store";
import { getRequestSmokeMarker } from "@/server/smoke-marker/smoke-marker-source";

/** 제출이 끝난 결과다. 성공이면 이동할 경로를, 실패면 화면에 띄울 오류 문구를 담는다. */
export type SubmitResult =
  | { ok: true; id: string; path: string }
  | { ok: false; error: string; errorField?: ErrorField };

/** 폼이 보낸 언어. 없거나 켜지 않은 언어면 기본 언어로 본다. */
export function readLocale(formData: FormData): Locale {
  const value = String(formData.get("locale") ?? "");
  return isEnabledLocale(value) ? value : DEFAULT_LOCALE;
}

export function readForm(formData: FormData, locale: Locale): ParseResult {
  const parsed = parseForm(formData, locale);
  if (!parsed.ok) return parsed;
  const age = checkAge(parsed.input.date);
  return age ? { ok: false, error: age } : parsed;
}

function parseForm(formData: FormData, locale: Locale): ParseResult {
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

export function readNickname(formData: FormData): string | undefined {
  const value = String(formData.get("nickname") ?? "").trim();
  return value || undefined;
}

/** 생년월일 폼으로 결과를 만든다. 이동은 하지 않고 경로만 돌려준다. */
export async function submitReading(formData: FormData): Promise<SubmitResult> {
  const locale = readLocale(formData);
  const parsed = readForm(formData, locale);
  if (!parsed.ok) {
    return { ok: false, error: getMessages(locale).ui.errors[parsed.error], errorField: errorFieldOf(parsed.error) };
  }

  const marker = await getRequestSmokeMarker();
  const reading = await saveReading(parsed.input, readNickname(formData), marker);
  await grantOwnership(reading.id);

  // 시작 표시가 있을 때만 공개 주소에 잇는다. 없으면 이 에픽 전 주소를 그대로 쓴다.
  const app = asAppLocale(locale);
  const intent = app === null ? null : parseStartIntent(formData.get(START_INTENT_PARAM), app);
  const path =
    app !== null && intent !== null
      ? resultPathAfterBirth(app, reading.id, intent)
      : localePath(locale, `/result/${reading.id}`);
  return { ok: true, id: reading.id, path };
}

/** 초대받은 사람의 생년월일 폼으로 궁합을 만든다. 이동은 하지 않고 경로만 돌려준다. */
export async function submitMatch(formData: FormData): Promise<SubmitResult> {
  const locale = readLocale(formData);
  const errors = getMessages(locale).ui.errors;
  const inviterId = String(formData.get("inviterId") ?? "").trim();
  if (!inviterId) return { ok: false, error: errors.badInvite };

  const parsed = readForm(formData, locale);
  if (!parsed.ok) return { ok: false, error: errors[parsed.error], errorField: errorFieldOf(parsed.error) };

  const marker = await getRequestSmokeMarker();
  const partner = await saveReading(parsed.input, readNickname(formData), marker);
  await grantOwnership(partner.id);
  const match = await saveMatch(inviterId, partner.id);

  return { ok: true, id: match.id, path: localePath(locale, `/match/${match.id}`) };
}
