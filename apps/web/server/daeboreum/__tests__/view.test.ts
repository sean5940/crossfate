import { describe, expect, it } from "vitest";

import { DAEBOREUM_COPY, DAEBOREUM_DATE, PLACE_GROUPS } from "@/content/daeboreum";

import { daeboreumOf, daeboreumView, SEOUL } from "../view";

const PLACES = PLACE_GROUPS.flatMap(({ name: group, places }) => places.map((place) => ({ ...place, group })));
const byId = (id: number) => PLACES.find((place) => place.id === id);
const minutes = (clock: string): number => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(2));
const at = (kst: string): Date => new Date(`${kst}+09:00`);

describe("지역별 시각 자료", () => {
  it("167곳이고 번호가 1부터 167까지 한 번씩이다", () => {
    expect(PLACES.map(({ id }) => id).sort((a, b) => a - b)).toEqual(Array.from({ length: 167 }, (_, i) => i + 1));
  });

  it("네 시각이 모두 있고 보름이라 달 지는 때가 해 뜨기 2~3분 앞이다", () => {
    for (const { id, moonrise, sunset, moonset, sunrise } of PLACES) {
      for (const clock of [moonrise, sunset, moonset, sunrise]) expect(clock, String(id)).toMatch(/^[01]\d[0-5]\d$/);
      expect([2, 3], String(id)).toContain(minutes(sunrise) - minutes(moonset));
      // 달은 해가 지고 26~29분 뒤에 뜬다.
      expect(minutes(moonrise) - minutes(sunset), String(id)).toBeGreaterThan(24);
      expect(minutes(moonrise) - minutes(sunset), String(id)).toBeLessThan(31);
    }
  });

  // 한국천문연구원 「월별 해/달 출몰시각」(2027년 2월)에서 본 값이다.
  it.each<[number, string, string, string?]>([
    [1, "서울", "1845", "0712"],
    [162, "부산", "1838", "0701"],
    [36, "강릉시", "1837"],
    [141, "포항시", "1836"],
    [104, "목포시", "1850"],
    [167, "제주시", "1850"],
    [135, "울릉군", "1829"],
    [35, "백령도", "1854"],
    [6, "광주시", "1844"],
    [37, "고성군", "1838"],
    [146, "고성군", "1841"],
    [103, "담양군", "1847"],
  ])("%i번 %s 는 천문연구원 값과 같다", (id, name, moonrise, moonset) => {
    const place = byId(id);
    expect([place?.name, place?.moonrise]).toEqual([name, moonrise]);
    if (moonset !== undefined) expect(place?.moonset).toBe(moonset);
  });

  it("지금 행정구역으로 묶고 이름이 겹치는 곳은 보내는 이름이 다르다", () => {
    expect(byId(123)).toMatchObject({ name: "군위군", group: "대구" });
    expect(PLACE_GROUPS.find(({ name }) => name === "전남·광주")?.places[0]?.name).toBe("광주");
    expect([6, 37, 146, 96].map((id) => byId(id)?.sendName)).toEqual(["경기 광주", "강원 고성", "경남 고성", "광주"]);
    const names = PLACES.map(({ sendName }) => sendName);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("날짜", () => {
  it("글에 적은 날이 엔진의 한국 음력과 같다", () => {
    expect(daeboreumOf(2027)).toEqual({ year: 2027, month: 2, day: 21 });
    expect(daeboreumOf(2028)).toEqual({ year: 2028, month: 2, day: 10 });
    expect(DAEBOREUM_DATE).toBe("2027-02-21");
    expect(new Date("2027-02-21T00:00:00Z").getUTCDay()).toBe(0);
  });

  it.each<[string, string, boolean]>([
    ["2026-12-25T12:00:00", "before", false],
    ["2027-02-20T23:59:59", "before", false],
    ["2027-02-21T00:00:00", "day", false],
    ["2027-02-21T02:59:59", "day", false],
    ["2027-02-21T03:00:00", "day", true],
    ["2027-02-21T06:55:59", "day", true],
    ["2027-02-21T06:56:00", "day", false],
    ["2027-02-21T18:45:00", "day", false],
    ["2027-02-21T23:59:59", "day", false],
    ["2027-02-22T00:00:00", "past", false],
    ["2028-01-01T00:00:00", "past", false],
  ])("%s 는 %s 이고 새벽 달 줄은 %s 다", (kst, stage, dawn) => {
    expect(daeboreumView(at(kst))).toMatchObject({ stage, dawn });
  });

  it("새벽 달 줄은 어느 곳에서도 달이 지기 앞에 사라진다", () => {
    const earliest = PLACES.map(({ moonset }) => moonset).sort()[0] ?? "";
    expect(earliest).toBe("0656");
  });

  it("다음 정월대보름을 해마다 새로 센다", () => {
    expect(daeboreumView(at("2027-02-22T00:00:00"))).toMatchObject({ next: "2028년 2월 10일 목요일", sameYear: true });
    expect(daeboreumView(at("2028-01-01T00:00:00"))).toMatchObject({ next: "2028년 2월 10일 목요일", sameYear: false });
    expect(daeboreumView(at("2028-02-10T12:00:00")).next).toMatch(/^2029년 /);
  });
});

describe("도시 목록", () => {
  it("첫 화면 여섯 곳과 펼쳐 두는 열여덟 곳이 지시한 차례다", () => {
    const { heroCities, openCities } = daeboreumView(at("2026-12-25T12:00:00"));
    expect(heroCities.map(({ name, moonrise }) => `${name} ${moonrise}`)).toEqual(["인천 1846", "대전 1844", "대구 1839", "부산 1838", "광주 1847", "제주 1850"]);
    expect(openCities.map(({ name }) => name).join(" ")).toBe("서울 인천 수원 춘천 강릉 청주 세종 대전 전주 광주 목포 여수 대구 포항 울산 창원 부산 제주");
  });

  it("브라우저로는 이름과 달 뜨는 시각만 넘기고 글에 적은 서울·부산 시각이 자료와 같다", () => {
    const { regions } = daeboreumView(at("2026-12-25T12:00:00"));
    for (const { places } of regions) for (const place of places) expect(Object.keys(place).sort()).toEqual(["id", "moonrise", "name", "sendName"]);
    expect(byId(SEOUL)?.moonrise).toBe("1845");
    expect(DAEBOREUM_COPY.seo.description).toContain("서울은 저녁 6시 45분, 부산은 6시 38분");
    expect(DAEBOREUM_COPY.share.line).toContain("6시 45분");
  });
});
