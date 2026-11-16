import "server-only";

import type { BirthInput } from "@crossfate/engines";
import { DEFAULT_LOCALE } from "@crossfate/narrate";

import { isEnabledLocale } from "@/i18n/config";
import { ownershipSetCookieValue } from "@/lib/ownership";
import { parseBirthFields } from "@/lib/parse";
import { deleteReading, saveReading } from "@/lib/store";
import { isFutureBirthDate } from "@/server/age-gate/age";
import { checkBirthAge } from "@/server/age-gate/check";
import { getRequestSmokeMarker } from "@/server/smoke-marker/smoke-marker-source";

import { onResultDeleted } from "./on-result-deleted";

/**
 * 기존 1:1 초대 결과 만들기에 붙이는 포트의 스텁이다 (ADR-0007 6절 `result-creator.ts`). TASK-11 이 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 12·20): 초대 입력 칸은 `date`·`time`·`unknownTime`·`gender`·`calendar`·`leapMonth`·
 * `placeCountry`·`placeCity`·`placeName`·`placeLat`·`placeLon`·`placeTz`·`locale`·`nickname` 이다 (`app/actions.ts:35-62`).
 * `parseForm` 은 `"use server"` 파일 안에 있어 밖에서 못 쓴다. 공개 해석 함수는 `lib/parse.ts` 의 `parseBirthFields`(`:159`) 이고 나이 거절은 `checkBirthAge` 가 맡는다.
 * 결과 저장은 `saveReading(input, nickname)` (`lib/store`) 이고 소유 쿠키 발급은 `lib/ownership.ts` 변경이 필요해 TASK-11 몫이다.
 * 시험은 `vi.mock("@/lib/store")` 나 `vi.mock("@/server/groups/result-creator")` 로 바꿔 끼운다.
 */

/** 기존 1:1 초대 입력 꼴이다. */
export type JoinBirthInput = BirthInput;

/**
 * 한 사람 분만 받는다. 꼴이 틀리거나 그 언어판의 기준 나이에 못 미치면 null 이다.
 * 칸 이름과 해석은 기존 결과 만들기 서버 액션과 같다. 닉네임과 둘째 사람 칸은 읽지 않는다.
 */
export function parseJoinInput(form: FormData): JoinBirthInput | null {
  const field = (name: string) => String(form.get(name) ?? "");
  const rawLocale = field("locale");
  const locale = isEnabledLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const parsed = parseBirthFields({
    date: field("date"),
    time: field("time"),
    unknownTime: form.get("unknownTime") === "on",
    gender: field("gender"),
    calendar: String(form.get("calendar") ?? "solar"),
    leapMonth: form.get("leapMonth") === "on",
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
  if (!parsed.ok) return null;
  const at = new Date();
  if (!checkBirthAge({ birthDate: parsed.input.date, locale, at }).ok) return null;
  // 기준 나이가 없는 언어판에서도 아직 태어나지 않은 날짜는 막는다.
  if (isFutureBirthDate(parsed.input.date, at)) return null;
  return parsed.input;
}

export interface ResultCreator {
  /** 새 결과 저장과 그 결과의 소유 쿠키 Set-Cookie 값 */
  create(input: JoinBirthInput, locale: string): Promise<{ resultId: string; setCookie: string }>;
  /** 들어오기 보상이다. 기존 결과 지우기와 같은 경로이고 `onResultDeleted` 를 부른다. */
  remove(resultId: string): Promise<void>;
}

export function getResultCreator(): ResultCreator {
  return {
    create: async (input, _locale) => {
      const marker = await getRequestSmokeMarker();
      const reading = await saveReading(input, undefined, marker);
      // 결과마다 쿠키 이름이 달라서 이미 가진 다른 결과의 소유 쿠키는 덮이지 않는다.
      return { resultId: reading.id, setCookie: (await ownershipSetCookieValue(reading.id)) ?? "" };
    },
    remove: async (resultId) => {
      await deleteReading(resultId);
      try {
        await onResultDeleted(resultId);
      } catch (error) {
        // 보상이 끊기면 들어오기 실패 응답이 500 으로 바뀐다. 남은 멤버 행은 볼 때 거른다.
        console.error("들어오기 보상 뒤 그룹 정리에 실패했다", error);
      }
    },
  };
}
