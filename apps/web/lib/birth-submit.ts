import { DEFAULT_LOCALE, type Locale } from "@crossfate/narrate";

import { birthConsentCopy } from "@/i18n/birth-consent";
import { isEnabledLocale, localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { missingBirthConsents } from "@/lib/birth-consent";
import { cleanNickname } from "@/lib/nickname";
import { grantOwnership, isOwner } from "@/lib/ownership";
import { errorFieldOf, parseBirthFields, type ErrorField, type ParseResult } from "@/lib/parse";
import { asAppLocale, parseStartIntent, resultPathAfterBirth, START_INTENT_PARAM } from "@/lib/start-intent";
import { findMatchBetween, getReading, listMatchesOf, saveMatch, saveReading, type StoredReading } from "@/lib/store";
import { checkBirthAge } from "@/server/age-gate/check";
import { underAgeNoticeText } from "@/server/age-gate/notice";
import { FRIEND_BOARD_LIMIT, personKey } from "@/server/invite/same-person";
import { getRequestSmokeMarker } from "@/server/smoke-marker/smoke-marker-source";

/** 틀린 칸이다. 동의 칸은 입력값이 아니라서 `parse.ts` 의 칸 이름에 넣지 않고 여기서 더한다. */
export type SubmitErrorField = ErrorField | "consent";

/** 제출이 끝난 결과다. 성공이면 이동할 경로를, 실패면 화면에 띄울 오류 문구를 담는다. */
export type SubmitResult =
  | { ok: true; id: string; path: string }
  | { ok: false; error: string; errorField?: SubmitErrorField };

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
  return rejectByAge(parsed.input.date, locale) ?? parsed;
}

/** 이 언어판이 받는 나이면 null 이다. */
function rejectByAge(birthDate: string, locale: Locale): Extract<ReadFormResult, { ok: false }> | null {
  const age = checkBirthAge({ birthDate, locale, at: new Date() });
  if (age.ok) return null;
  // 아직 태어나지 않은 날짜는 꼴이 틀린 날짜와 같은 오류로 돌려준다.
  if (age.reason === "future_date") return { ok: false, error: "badDate" };
  return { ok: false, error: "underAge", minAge: age.minAge };
}

/** 거절 이유를 그 언어판 문구로 바꾼다. 나이 거절은 기준 나이가 든 안내를 쓴다. */
function rejectionText(locale: Locale, rejected: Extract<ReadFormResult, { ok: false }>): string {
  const errors = getMessages(locale).ui.errors;
  return "minAge" in rejected ? underAgeNoticeText(rejected.minAge, errors) : errors[rejected.error];
}

/** 동의를 받는 언어에서 칸이 하나라도 비었으면 거절한다. 생년월일을 해석하기 전에 부른다. */
function rejectWithoutConsent(formData: FormData, locale: Locale): Extract<SubmitResult, { ok: false }> | null {
  if (missingBirthConsents(locale, formData).length === 0) return null;
  return { ok: false, error: birthConsentCopy(locale)?.error ?? "", errorField: "consent" };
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
  return cleanNickname(String(formData.get("nickname") ?? ""));
}

/** 생년월일 폼으로 결과를 만든다. 이동은 하지 않고 경로만 돌려준다. */
export async function submitReading(formData: FormData): Promise<SubmitResult> {
  const locale = readLocale(formData);
  const refused = rejectWithoutConsent(formData, locale);
  if (refused) return refused;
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
  const refused = rejectWithoutConsent(formData, locale);
  if (refused) return refused;

  const parsed = readForm(formData, locale);
  if (!parsed.ok) return { ok: false, error: rejectionText(locale, parsed), errorField: errorFieldOf(parsed.error) };

  const marker = await getRequestSmokeMarker();
  const partner = await saveReading(parsed.input, readNickname(formData), marker);
  await grantOwnership(partner.id);
  const match = await saveMatch(inviterId, partner.id);

  return { ok: true, id: match.id, path: localePath(locale, `/match/${match.id}`) };
}

/**
 * 이 브라우저가 전에 만든 결과로 궁합을 만든다. 결과와 소유 쿠키는 새로 만들지 않는다.
 *
 * 서버 액션은 화면 없이 요청을 직접 보내도 실행된다. 결과 아이디는 링크를 받은 사람도 알 수 있어서
 * 소유 쿠키를 다시 보지 않으면 남의 결과로 궁합을 만들어 그 사람이 본 것처럼 남길 수 있다.
 * 이미 있는 궁합이면 그리로 보낸다. 누를 때마다 만들면 초대한 사람의 화면에 같은 궁합이 쌓인다.
 */
export async function submitMatchWithMine(formData: FormData): Promise<SubmitResult> {
  const locale = readLocale(formData);
  const errors = getMessages(locale).ui.errors;
  const consent = birthConsentCopy(locale);
  if (consent) return { ok: false, error: consent.error };

  const readingId = String(formData.get("readingId") ?? "").trim();
  if (!readingId || !(await isOwner(readingId))) return { ok: false, error: errors.readingGone };

  const inviterId = String(formData.get("inviterId") ?? "").trim();
  const [inviter, mine] = await Promise.all([getReading(inviterId), getReading(readingId)]);
  if (!inviter || !mine || inviter.id === mine.id) return { ok: false, error: errors.badInvite };

  const refused = rejectByAge(mine.input.date, locale);
  if (refused) return { ok: false, error: rejectionText(locale, refused) };

  const match =
    (await findMatchBetween(inviter.id, mine.id)) ?? (await myEarlierMatch(inviter, mine)) ?? (await saveMatch(inviter.id, mine.id));
  return { ok: true, id: match.id, path: localePath(locale, `/match/${match.id}`) };
}

/**
 * 이 브라우저가 이 초대에 같은 값을 폼으로 넣어 만든 궁합이다. 링크마다 폼으로 넣은 사람은 결과 아이디가 여럿이다.
 * 새로 만들면 한 사람의 궁합이 둘이 되고 하나를 지워도 초대한 사람의 화면에 이름이 남는다.
 * 남이 같은 값을 넣어 만든 궁합은 그 주소를 알려 주지 않는다.
 */
async function myEarlierMatch(inviter: StoredReading, mine: StoredReading): Promise<{ id: string } | null> {
  const person = personKey(mine);
  for (const match of await listMatchesOf(inviter.id, FRIEND_BOARD_LIMIT)) {
    const other = match.a.id === inviter.id ? match.b : match.a;
    if (personKey(other) === person && (await isOwner(other.id))) return match;
  }
  return null;
}
