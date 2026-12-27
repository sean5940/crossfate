import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { big5Chars } from "@/test-support/big5";
import taiwan from "../../public/geo/base/TW.json";
import taiwanZhHant from "../../public/geo/zh-hant/TW.json";
import {
  defaultCountry,
  lunarCalendarFor,
  offersLunar,
  parsePlace,
  type CityBase,
  type PlaceFields,
} from "../geo/place";
import { citiesOf, fold, searchCities } from "../geo/search";
import { formatUtcOffset, zoneOffsets } from "../geo/zone";
import { parseBirthFields } from "../parse";

describe("출생지 시간대", () => {
  it("1987년 여름 서울은 서머타임 한 시간이 붙은 UTC+10 이다", () => {
    expect(zoneOffsets("Asia/Seoul", "1987-07-15", "09:00")).toEqual({ offset: 600, dst: 60 });
  });

  it("1987년 겨울 서울은 서머타임이 없다", () => {
    expect(zoneOffsets("Asia/Seoul", "1987-12-15", "09:00")).toEqual({ offset: 540, dst: 0 });
  });

  it("1958년 서울은 표준시가 UTC+8:30 이고 여름에만 서머타임이 붙는다", () => {
    expect(zoneOffsets("Asia/Seoul", "1958-01-15")).toEqual({ offset: 510, dst: 0 });
    expect(zoneOffsets("Asia/Seoul", "1958-07-15")).toEqual({ offset: 570, dst: 60 });
  });

  it("표준시가 아예 바뀐 1961년 가을은 서머타임으로 잡지 않는다", () => {
    expect(zoneOffsets("Asia/Seoul", "1961-09-15")).toEqual({ offset: 540, dst: 0 });
  });

  it("다른 나라 시간대도 그때 값을 쓴다", () => {
    expect(zoneOffsets("America/New_York", "1990-07-04", "10:00")).toEqual({ offset: -240, dst: 60 });
    expect(zoneOffsets("America/New_York", "1990-01-04", "10:00")).toEqual({ offset: -300, dst: 0 });
    expect(zoneOffsets("Asia/Kathmandu", "2000-01-01")).toEqual({ offset: 345, dst: 0 });
  });

  it("시차를 UTC 표기로 적는다", () => {
    expect(formatUtcOffset(540)).toBe("UTC+9");
    expect(formatUtcOffset(510)).toBe("UTC+8:30");
    expect(formatUtcOffset(-300)).toBe("UTC-5");
    expect(formatUtcOffset(0)).toBe("UTC+0");
  });
});

describe("도시 찾기", () => {
  const base = {
    tz: ["Asia/Seoul"],
    admin: ["Seoul", "Gyeonggi-do", "Busan"],
    cities: [
      [1835848, 37.5665, 126.978, 0, 0, "Seoul"],
      [1838524, 35.1028, 129.0403, 0, 2, "Busan"],
      [1835553, 37.2911, 127.0089, 0, 1, "Suwon"],
      [1897000, 37.4386, 127.1378, 0, 1, "Seongnam-si"],
      [1846326, 35.2281, 128.6811, 0, -1, "Changwon-si", "마산 진해 Masan Jinhae"],
    ] as Array<[number, number, number, number, number, string, string?]>,
  };
  const cities = citiesOf(base, {
    names: { 0: "서울특별시", 1: "부산", 2: "수원시", 3: "성남시", 4: "창원시" },
    admin: { 0: "서울특별시", 1: "경기도", 2: "부산광역시" },
  });

  it("언어 파일이 없으면 영어 이름으로 선다", () => {
    const english = citiesOf(base);
    expect(english.map((c) => c.name).slice(0, 2)).toEqual(["Seoul", "Busan"]);
    expect(english[2]!.admin).toBe("Gyeonggi-do");
  });

  it("합쳐진 옛 지명으로 찾아도 지금 시가 나온다", () => {
    expect(searchCities(cities, "마산").map((c) => c.name)).toEqual(["창원시"]);
  });

  it("빈 칸이면 큰 도시부터 보여 준다", () => {
    expect(searchCities(cities, "").map((c) => c.id)).toEqual([
      1835848, 1838524, 1835553, 1897000, 1846326,
    ]);
  });

  it("글자가 덜 완성돼도 앞부분이 맞으면 찾는다", () => {
    expect(searchCities(cities, "서우").map((c) => c.name)).toEqual(["서울특별시"]);
  });

  it("영어 이름과 행정구역으로도 찾는다", () => {
    expect(searchCities(cities, "busan").map((c) => c.name)).toEqual(["부산"]);
    expect(searchCities(cities, "경기").map((c) => c.name)).toEqual(["수원시", "성남시"]);
  });

  it("악센트를 무시한다", () => {
    expect(fold("Hà Nội")).toBe("ha noi");
    expect(fold("São Paulo")).toBe("sao paulo");
  });
});

describe("출생지 값", () => {
  const busan: PlaceFields = {
    country: "KR",
    city: "1838524",
    name: "부산",
    lat: "35.1028",
    lon: "129.0403",
    tz: "Asia/Seoul",
  };

  it("목록에서 고른 값을 받는다", () => {
    expect(parsePlace(busan)).toEqual({
      place: { country: "KR", city: 1838524, name: "부산", tz: "Asia/Seoul" },
      lat: 35.1028,
      lon: 129.0403,
    });
  });

  it("없는 나라, 범위를 넘는 좌표, 모르는 시간대는 받지 않는다", () => {
    expect(parsePlace({ ...busan, country: "ZZ" })).toBeNull();
    expect(parsePlace({ ...busan, lat: "95" })).toBeNull();
    expect(parsePlace({ ...busan, lon: "" })).toBeNull();
    expect(parsePlace({ ...busan, tz: "Mars/Olympus" })).toBeNull();
    expect(parsePlace({ ...busan, city: "abc" })).toBeNull();
  });

  it("한국어 화면은 어느 나라에서 접속해도 대한민국을 고른다", () => {
    expect(defaultCountry("ko", "jp")).toBe("KR");
    expect(defaultCountry("ko", null)).toBe("KR");
    expect(defaultCountry("ko", "XX")).toBe("KR");
  });

  it("다른 언어 화면은 접속한 나라가 목록에 있으면 그 나라를 먼저 고른다", () => {
    expect(defaultCountry("en", "jp")).toBe("JP");
    expect(defaultCountry("en", null)).toBe("US");
    expect(defaultCountry("en", "XX")).toBe("US");
  });

  it("음력 달력은 태어난 나라를 먼저 따른다", () => {
    expect(lunarCalendarFor("VN", "ko")).toBe("vietnamese");
    expect(lunarCalendarFor("US", "ko")).toBe("korean");
    expect(lunarCalendarFor("US", "zh-hant")).toBe("chinese");
    expect(offersLunar("ko")).toBe(true);
    expect(offersLunar("en")).toBe(false);
  });
});

describe("출생지를 넣은 입력", () => {
  const place = (over: Partial<PlaceFields> = {}): PlaceFields => ({
    country: "KR",
    city: "1835848",
    name: "서울특별시",
    lat: "37.5665",
    lon: "126.978",
    tz: "Asia/Seoul",
    ...over,
  });

  it("서울을 고르면 출생지를 받기 전과 같은 계산 값이 나온다", () => {
    const r = parseBirthFields({ date: "19940315", time: "0720", unknownTime: false, place: place() });
    expect(r.ok && r.input).toMatchObject({
      date: "1994-03-15",
      time: "07:20",
      lat: 37.5665,
      lon: 126.978,
      tzOffsetMinutes: 540,
    });
    expect(r.ok && r.input.dstMinutes).toBeUndefined();
  });

  it("서머타임 기간이면 시차와 서머타임 몫을 함께 담는다", () => {
    const r = parseBirthFields({ date: "19870715", time: "0030", unknownTime: false, place: place() });
    expect(r.ok && [r.input.tzOffsetMinutes, r.input.dstMinutes]).toEqual([600, 60]);
  });

  it("뉴욕에서 태어났으면 뉴욕 좌표와 시차를 쓴다", () => {
    const r = parseBirthFields({
      date: "19900104",
      time: "1000",
      unknownTime: false,
      place: place({ country: "US", city: "5128581", name: "New York City", lat: "40.7143", lon: "-74.006", tz: "America/New_York" }),
    });
    expect(r.ok && r.input).toMatchObject({ lat: 40.7143, lon: -74.006, tzOffsetMinutes: -300 });
    expect(r.ok && r.input.place?.country).toBe("US");
  });

  it("출생지 값이 망가져 있으면 다시 고르게 한다", () => {
    const r = parseBirthFields({ date: "19940315", time: "", unknownTime: true, place: place({ tz: "" }) });
    expect(r).toEqual({ ok: false, error: "badPlace" });
  });

  it("베트남 음력 생일은 베트남 달력으로 바꾼다", () => {
    const vn = place({ country: "VN", city: "1581130", name: "Hà Nội", lat: "21.0245", lon: "105.8412", tz: "Asia/Bangkok" });
    const r = parseBirthFields({ date: "19850101", time: "", unknownTime: true, calendar: "lunar", place: vn });
    expect(r.ok && r.input.date).toBe("1985-01-21");
  });
});

it("번체 화면은 타이베이와 신베이의 도시에 지금 쓰지 않는 성 이름이나 다른 시 이름을 붙이지 않는다", () => {
  const cities = citiesOf(taiwan as unknown as CityBase, taiwanZhHant);
  expect(cities.filter(({ keys }) => /^(?:taipei|new taipei city|banqiao district)\b/.test(keys[1] ?? "")).map(({ admin }) => admin)).toEqual(["", "", ""]);
});

// 차례대로 타이베이, 타이중, 타이난, 타이둥이다. 대만 사람은 첫 글자를 두 가지로 적는다.
it.each([["\u5317", "Taipei"], ["\u4e2d", "Taichung"], ["\u5357", "Tainan"], ["\u6771", "Taitung"]])("번체로 친 대만 큰 도시는 첫 글자를 어느 꼴로 적어도 찾는다: %s", (rest, english) => {
  const cities = citiesOf(taiwan as unknown as CityBase, taiwanZhHant);
  for (const first of ["\u53f0", "\u81fa"]) {
    expect(searchCities(cities, first + rest)[0]?.keys[1], first + rest).toMatch(new RegExp(`^${english}`, "i"));
  }
});

/** Big5 에 없지만 일본·홍콩·마카오·베트남·중국의 땅 이름에 그대로 쓰는 글자다. 앞에서부터 일본 아홉, 홍콩 넷, 마카오 하나, 베트남 하나, 중국 넷, 음역 하나다. */
const PLACE_CHARS = new Set("\u5742\u6803\u583a\u5d8b\u7ac8\u8107\u97ee\u7560\u96eb\u9c3a\u90a8\u57d7\u9c02\u53a6\u6c39\u{23d13}\u52d0\u5c9e\u85c1\u5034\u5421");
/** Big5 에 있어도 땅 이름에서는 간체인 글자다. */
const SIMPLIFIED_IN_BIG5 = /[\u5723\u5b81\u4e07\u4e30\u6770\u5e84\u6000\u5cad\u80dc]/u;

it("번체 도시 이름에 간체 글자가 없다", () => {
  const big5 = big5Chars();
  const dir = new URL("../../public/geo/zh-hant/", import.meta.url);
  const strange = readdirSync(dir).flatMap((file) => {
    const { names, admin } = JSON.parse(readFileSync(new URL(file, dir), "utf8")) as { names: Record<string, string>; admin: Record<string, string> };
    const all = [...Object.values(names), ...Object.values(admin)];
    return all.filter((name) => SIMPLIFIED_IN_BIG5.test(name) || (name.match(/\p{Script=Han}/gu) ?? []).some((char) => !big5.has(char) && !PLACE_CHARS.has(char))).map((name) => `${file} ${name}`);
  });
  expect(strange).toEqual([]);
});
