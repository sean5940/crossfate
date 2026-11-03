/**
 * 생년월일 입력 페이지와 제출 처리기의 시험 진입점이다 (ADR-0023 6절 `birthPageElement`·`submitBirthForm`).
 *
 * `birthPageElement` 는 운영 입력 페이지의 기본 export 를 await 한 뒤 i18n 제공자로 감싼다.
 * 시험이 넘긴 `searchParams` 는 페이지에 그대로 건넨다(페이지가 `start` 를 읽는다).
 * `submitBirthForm` 은 운영 제출 로직(`submitReading`)을 그대로 불러 처리기가 만든 결과 주소를 돌려준다.
 * 서버 액션 `createReading` 은 `redirect` 만 덧붙이므로 `@/app/actions` 를 대체하는 시험에서도 깨지지 않게 `submitReading` 을 부른다.
 * `start` 는 폼에 담아 보내고, 결과 주소에 이어 붙이는 일은 처리기가 한다.
 * 부르는 시험이 `next/headers`·`next/navigation`·`next/server`·`server-only` 를 vi.mock 으로 대체하고
 * `@/lib/db` 의 `store()` 를 시험 저장소(`sqliteD1()` 위 저장소나 임시 폴더)로 바꿔야 한다.
 */

import type { JSX } from "react";

import BirthPage from "@/app/[locale]/birth/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { AppLocale } from "@/i18n/config";
import { submitReading } from "@/lib/birth-submit";

/**
 * 시험이 넣는 생년월일 입력이다. 폼 칸 이름(`date`·`time`·`gender`·`nickname`)으로 옮겨 담는다.
 * 출생지 칸은 나라·도시 번호 쌍이 필요해 이 꼴로는 표현하지 않고 `birthPlace` 는 장소 이름 칸(`placeName`)에만 담는다.
 */
export interface BirthFixtureInput {
  birthDate: string;
  birthTime?: string;
  birthPlace?: string;
  gender?: string;
  nickname?: string;
}

export function birthPageElement(
  locale: AppLocale,
  searchParams?: Record<string, string>,
): Promise<JSX.Element> {
  return renderBirthPage(locale, searchParams);
}

async function renderBirthPage(
  locale: AppLocale,
  searchParams?: Record<string, string>,
): Promise<JSX.Element> {
  const page = await BirthPage({
    params: Promise.resolve({ locale }),
    searchParams: Promise.resolve(searchParams ?? {}),
  });
  return withI18nProvider(locale, page);
}

export async function submitBirthForm(input: {
  locale: AppLocale;
  start?: string;
  birth: BirthFixtureInput;
}): Promise<{ resultId: string; location: string }> {
  const { birth } = input;
  const form = new FormData();
  form.set("locale", input.locale);
  form.set("date", birth.birthDate);
  if (birth.birthTime === undefined) form.set("unknownTime", "on");
  else form.set("time", birth.birthTime);
  if (birth.gender !== undefined) form.set("gender", birth.gender);
  if (birth.birthPlace !== undefined) form.set("placeName", birth.birthPlace);
  if (birth.nickname !== undefined) form.set("nickname", birth.nickname);
  if (input.start !== undefined) form.set("start", input.start);

  const result = await submitReading(form);
  if (!result.ok) throw new Error(`생년월일 제출이 실패했습니다: ${result.error}`);
  return { resultId: result.id, location: result.path };
}
