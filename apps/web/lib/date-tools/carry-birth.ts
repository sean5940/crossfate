/**
 * 개인 결과 폼에 넣은 출생 정보를 만세력·오늘의 일진·택일의 탭 저장소로 옮긴다.
 * 서버가 폼을 읽는 함수를 그대로 써서 음력 생일도 결과와 같은 양력 날짜로 담는다.
 * 엔진이 딸려 오므로 폼은 이 파일을 제출할 때 따로 불러온다.
 */
import type { DateKey } from "@crossfate/engines/date-tools";

import { appLocaleOf, type AppLocale } from "../../i18n/config";
import { parseBirthFields } from "../parse";
import { checkBirthDraft, storeBirth, tabStorage, type DateToolBirthDraft } from "./birth";
import { todayFor } from "./today";

/** 폼의 숨은 칸이 보내는 화면 언어다. 음력 생일을 어느 나라 달력으로 셀지가 이 값에 달려 있다. */
function localeOfForm(form: FormData): AppLocale {
  return appLocaleOf(String(form.get("locale") ?? "ko"));
}

const PLACE_FIELDS = ["placeCountry", "placeCity", "placeName", "placeLat", "placeLon", "placeTz"] as const;

/** 폼 값을 세 화면의 입력으로 바꾼다. 어느 쪽이든 받지 않는 값이면 null 이다. */
export function birthDraftOfForm(form: FormData, today: DateKey): DateToolBirthDraft | null {
  const field = (name: string) => String(form.get(name) ?? "");
  const [country, city, name, lat, lon, tz] = PLACE_FIELDS.map(field) as [string, string, string, string, string, string];
  const parsed = parseBirthFields({
    date: field("date"),
    time: field("time"),
    unknownTime: form.get("unknownTime") === "on",
    gender: field("gender"),
    calendar: field("calendar"),
    leapMonth: form.get("leapMonth") === "on",
    place: { country, city, name, lat, lon, tz },
    locale: localeOfForm(form),
  });
  if (!parsed.ok) return null;

  const { date, time = "", gender = "", place } = parsed.input;
  const [year = "", month = "", day = ""] = date.split("-").map((part) => String(Number(part)));
  const draft: DateToolBirthDraft = {
    year,
    month,
    day,
    time,
    place: place === undefined ? "" : [country, city, name, lat, lon, tz].join("|"),
    gender,
  };
  return checkBirthDraft(draft, today).ok ? draft : null;
}

/** 옮길 수 없는 값이면 아무것도 하지 않는다. */
export function carryBirth(form: FormData): void {
  const draft = birthDraftOfForm(form, todayFor(localeOfForm(form), Date.now()));
  if (draft !== null) storeBirth(tabStorage(), draft);
}
