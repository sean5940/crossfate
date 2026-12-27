/**
 * 초대받은 브라우저가 전에 만든 결과 가운데 이 초대에 바로 쓸 사람을 고른다.
 * 단추에 적을 글과 결과 아이디만 화면으로 나간다. 둘 다 이 브라우저가 이미 아는 값이다.
 */
import type { Locale } from "@crossfate/narrate";

import { birthConsentCopy } from "@/i18n/birth-consent";
import { LOCALE_SETTINGS } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { friendBoardCopy } from "@/i18n/friend-board";
import { cleanNickname } from "@/lib/nickname";
import { ownedIdsFromCookieHeader } from "@/lib/ownership";
import { getReading, type StoredReading } from "@/lib/store";
import { checkBirthAge } from "@/server/age-gate/check";

import { isMyTest } from "./same-person";

/** 쿠키가 많은 브라우저에서도 저장소를 이만큼만 읽는다. */
const READ_LIMIT = 6;
const PEOPLE_LIMIT = 3;

export interface OneTapPerson {
  readingId: string;
  label: string;
}

/**
 * 한 사람에 결과 하나씩, 먼저 만든 사람부터 낸다. 처음 만든 결과가 자기 것일 때가 많다.
 *
 * 단추에 적는 글이 같으면 한 사람이다. 닉네임이 있으면 닉네임이고 없으면 태어난 달과 날이다. 같은 글의 단추가 둘이면 고를 수 없다.
 * 고쳐 넣은 쪽이 맞으므로 가장 나중 결과를 쓴다.
 * 이름을 비운 결과는 생일이 같은 이름 있는 사람의 것으로 본다. 차례에만 쓰고 단추에는 이름 있는 결과를 낸다.
 */
export function pickOneTapReadings(inviter: StoredReading, mine: readonly StoredReading[]): StoredReading[] {
  const oldestFirst = [...mine].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  const nameOn = new Map<string, string>();
  for (const { input, nickname } of oldestFirst) {
    const name = cleanNickname(nickname);
    if (name && !nameOn.has(input.date)) nameOn.set(input.date, name);
  }

  const people = new Map<string, StoredReading[]>();
  for (const reading of oldestFirst) {
    const { date } = reading.input;
    const name = cleanNickname(reading.nickname) ?? nameOn.get(date);
    const person = name === undefined ? `date:${date.slice(5)}` : `name:${name}`;
    people.set(person, [...(people.get(person) ?? []), reading]);
  }

  const owned = new Set(mine.map(({ id }) => id));
  return [...people.values()]
    .filter((readings) => !readings.some((reading) => isMyTest(inviter, reading, owned)))
    .map((readings) => readings.findLast(({ nickname }) => cleanNickname(nickname)) ?? readings.at(-1)!)
    .slice(0, PEOPLE_LIMIT);
}

function labelOf({ nickname, input }: StoredReading, locale: Locale): string {
  const { named, unnamed } = friendBoardCopy(locale).oneTap;
  const name = cleanNickname(nickname);
  if (name) return fmt(named, { name });
  const [, month, day] = input.date.split("-").map(Number);
  const date = new Intl.DateTimeFormat(LOCALE_SETTINGS[locale].lang, { month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${input.date}T00:00:00Z`));
  return fmt(unnamed, { month: month!, day: day!, date });
}

/**
 * 바로 보기를 낼 수 없으면 빈 목록이다. 읽지 못해도 폼으로 넣을 수 있어 화면을 죽이지 않는다.
 * 동의를 받는 언어에서는 폼으로만 넣는다.
 */
export async function loadOneTapPeople(inviterId: string, locale: Locale, cookieHeader: string | null): Promise<OneTapPerson[]> {
  try {
    if (birthConsentCopy(locale)) return [];
    const ids = [...new Set(await ownedIdsFromCookieHeader(cookieHeader))].slice(0, READ_LIMIT);
    const [inviter, ...readings] = await Promise.all([inviterId, ...ids].map((id) => getReading(id)));
    if (!inviter) return [];
    const at = new Date();
    const usable = readings.filter((r): r is StoredReading => r !== null && checkBirthAge({ birthDate: r.input.date, locale, at }).ok);
    return pickOneTapReadings(inviter, usable).map((reading) => ({ readingId: reading.id, label: labelOf(reading, locale) }));
  } catch (error) {
    console.error("[one-tap] 전에 만든 결과를 읽지 못했다.", error);
    return [];
  }
}
