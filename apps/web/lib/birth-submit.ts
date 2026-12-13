import type { BirthInput } from "@crossfate/engines";
import { DEFAULT_LOCALE, type Locale } from "@crossfate/narrate";

import { isEnabledLocale, localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { inviteInputKey } from "@/lib/invite/submission";
import { grantOwnership } from "@/lib/ownership";
import { errorFieldOf, parseBirthFields, type ErrorField, type ParseResult } from "@/lib/parse";
import { asAppLocale, parseStartIntent, resultPathAfterBirth, START_INTENT_PARAM } from "@/lib/start-intent";
import { saveMatch, saveReading } from "@/lib/store";
import { checkBirthAge } from "@/server/age-gate/check";
import { underAgeNoticeText } from "@/server/age-gate/notice";
import { getRequestSmokeMarker } from "@/server/smoke-marker/smoke-marker-source";

/** 제출이 끝난 결과다. 성공이면 이동할 경로를, 실패면 화면에 띄울 오류 문구를 담는다. */
export type SubmitResult =
  /** `created` 는 초대 궁합에만 붙는다. 거짓이면 같은 입력으로 이미 만든 궁합으로 보낸다. */
  | { ok: true; id: string; path: string; created?: boolean }
  | { ok: false; error: string; errorField?: ErrorField };

/** 폼이 보낸 언어. 없거나 켜지 않은 언어면 기본 언어로 본다. */
export function readLocale(formData: FormData): Locale {
  const value = String(formData.get("locale") ?? "");
  return isEnabledLocale(value) ? value : DEFAULT_LOCALE;
}

/** 나이 거절이면 그 언어판의 기준 나이를 함께 담는다. 안내 문구에 숫자를 넣는 데 쓴다. */
export type ReadFormResult = ParseResult | { ok: false; error: "underAge"; minAge: number };

export function readForm(formData: FormData, locale: Locale): ReadFormResult {
  const parsed = parseForm(formData, locale);
  if (!parsed.ok) return parsed;
  const age = checkBirthAge({ birthDate: parsed.input.date, locale, at: new Date() });
  if (age.ok) return parsed;
  // 아직 태어나지 않은 날짜는 꼴이 틀린 날짜와 같은 오류로 돌려준다.
  if (age.reason === "future_date") return { ok: false, error: "badDate" };
  return { ok: false, error: "underAge", minAge: age.minAge };
}

/** 거절 이유를 그 언어판 문구로 바꾼다. 나이 거절은 기준 나이가 든 안내를 쓴다. */
function rejectionText(locale: Locale, rejected: Extract<ReadFormResult, { ok: false }>): string {
  const errors = getMessages(locale).ui.errors;
  return "minAge" in rejected ? underAgeNoticeText(rejected.minAge, errors) : errors[rejected.error];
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
    return { ok: false, error: rejectionText(locale, parsed), errorField: errorFieldOf(parsed.error) };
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
  if (!parsed.ok) return { ok: false, error: rejectionText(locale, parsed), errorField: errorFieldOf(parsed.error) };

  const nickname = readNickname(formData);
  const inputKey = await inviteInputKey(inviteValues(parsed.input, nickname));
  const marker = await getRequestSmokeMarker();
  const saved = await saveMatch(inviterId, { input: parsed.input, inputKey, nickname, marker });
  // 새로 만든 결과에만 소유권을 준다. 이미 있던 궁합으로 보낼 때는 그 결과를 이 브라우저 것으로 삼지 않는다.
  if (saved.kind === "created") await grantOwnership(saved.partnerId);

  return {
    ok: true,
    id: saved.matchId,
    path: localePath(locale, `/match/${saved.matchId}`),
    created: saved.kind === "created",
  };
}

/**
 * 입력 지문에 넣을 값이다. 검증을 거친 정규화 값 전부와 닉네임을 칸마다 글자로 둔다.
 * 객체 칸(출생지)은 키 이름순 JSON 으로 바꿔 넣는다.
 */
function inviteValues(input: BirthInput, nickname: string | undefined): Record<string, string> {
  const values: Record<string, string> = { nickname: nickname ?? "" };
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    values[key] = typeof value === "object" && value !== null ? sortedJson(value) : String(value);
  }
  return values;
}

function sortedJson(value: object): string {
  return JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))));
}
