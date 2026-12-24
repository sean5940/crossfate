// @vitest-environment node
import { describe, expect, it } from "vitest";

import { checkBirthDraft } from "../date-tools/birth";
import { birthDraftOfForm } from "../date-tools/carry-birth";
import { parseBirthFields } from "../parse";

const TODAY = "2026-12-24";
/** 지어낸 생년월일이다. */
const BASE = {
  date: "1991. 4. 17",
  time: "0930",
  gender: "female",
  calendar: "solar",
  placeCountry: "KR",
  placeCity: "1838524",
  placeName: "부산",
  placeLat: "35.1",
  placeLon: "129.04",
  placeTz: "Asia/Seoul",
};

function formOf(change: Record<string, string | null> = {}): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries({ ...BASE, ...change })) if (value !== null) form.set(name, value);
  return form;
}

describe("개인 결과 폼에서 날짜 화면으로 옮기는 값", () => {
  it("날짜·시각·곳·성별을 세 화면의 칸 값으로 바꾼다", () => {
    expect(birthDraftOfForm(formOf(), TODAY)).toEqual({
      year: "1991",
      month: "4",
      day: "17",
      time: "09:30",
      place: "KR|1838524|부산|35.1|129.04|Asia/Seoul",
      gender: "female",
    });
  });

  it("음력 생일은 결과와 같은 양력 날짜로 옮긴다", () => {
    const draft = birthDraftOfForm(formOf({ date: "19910303", calendar: "lunar" }), TODAY);
    expect(draft).toMatchObject({ year: "1991", month: "4", day: "17" });
  });

  it("옮긴 값으로 셈한 입력이 서버가 폼에서 읽는 입력과 같다", () => {
    const { placeCountry: country, placeCity: city, placeName: name, placeLat: lat, placeLon: lon, placeTz: tz } = BASE;
    const server = parseBirthFields({ ...BASE, unknownTime: false, place: { country, city, name, lat, lon, tz }, locale: "ko" });
    const draft = birthDraftOfForm(formOf(), TODAY);
    expect(draft && checkBirthDraft(draft, TODAY)).toEqual(server);
  });

  it("모르는 시각과 고르지 않은 성별·곳은 비워 둔다", () => {
    const draft = birthDraftOfForm(formOf({ unknownTime: "on", gender: "", placeCountry: null, placeCity: null }), TODAY);
    expect(draft).toMatchObject({ time: "", gender: "", place: "" });
  });

  it.each<Record<string, string>>([{ date: "19910231" }, { date: "" }, { date: "20270101" }, { time: "2561" }, { date: "19910230", calendar: "lunar", leapMonth: "on" }])(
    "받지 않는 값 %j 는 옮기지 않는다",
    (change) => {
      expect(birthDraftOfForm(formOf(change), TODAY)).toBeNull();
    },
  );

  it("닉네임은 옮기지 않는다", () => {
    expect(JSON.stringify(birthDraftOfForm(formOf({ nickname: "가나다" }), TODAY))).not.toContain("가나다");
  });
});
