import { describe, expect, it } from "vitest";

import { getStartIntentMessages } from "../../components/start-intent/messages";
import { SUPPORTED_LOCALES, isAppLocale } from "../../i18n/config";
import { isFortuneCalendarLocale } from "../../i18n/fortune-calendar-locales";
import { publicPath } from "../../i18n/public-path";
import { birthMatchHref, birthMatchPath } from "../pair-match/href";
import { asAppLocale, parseStartIntent, stripStartIntent, withStartIntent } from "../start-intent";

const APP_LOCALES = SUPPORTED_LOCALES.filter(isAppLocale);

describe("시작 표시를 주소에 붙이기", () => {
  it("해시가 있는 주소에 붙이면 start 가 해시 앞에 들어간다", () => {
    expect(withStartIntent("/result/r1#top", "group")).toBe("/result/r1?start=group#top");
  });

  it("쿼리와 해시가 함께 있는 주소에 붙이면 start 가 쿼리 끝에 & 로 이어지고 해시는 뒤에 남는다", () => {
    expect(withStartIntent("/result/r1?a=1#top", "match")).toBe("/result/r1?a=1&start=match#top");
  });
});

describe("시작 표시를 주소에서 지우기", () => {
  it("start 가 유일한 쿼리면 물음표까지 지우고 해시는 남긴다", () => {
    expect(stripStartIntent("/result/r1?start=group#top")).toBe("/result/r1#top");
  });

  it("start 가 쿼리 끝에 있으면 앞 쿼리 뒤의 & 도 남기지 않는다", () => {
    expect(stripStartIntent("/result/r1?a=1&start=match")).toBe("/result/r1?a=1");
  });

  it("start 가 둘이거나 값이 비어도 모두 지운다", () => {
    expect(stripStartIntent("/result/r1?start=&a=1&start=group")).toBe("/result/r1?a=1");
  });

  it("이름이 비슷한 다른 인자는 지우지 않는다", () => {
    expect(stripStartIntent("/result/r1?startx=1&restart=2&start=group")).toBe(
      "/result/r1?startx=1&restart=2",
    );
  });

  it("절대 주소는 절대 주소 그대로 돌아온다", () => {
    expect(stripStartIntent("https://crossfate.app/result/r1?start=group&utm_source=x")).toBe(
      "https://crossfate.app/result/r1?utm_source=x",
    );
  });
});

describe("다른 화면에서 사주 궁합으로 가는 주소", () => {
  it("두 생일 궁합이 있는 언어는 그 쪽으로 가고 없는 언어는 생년월일 입력 화면에 궁합 시작 표시를 붙인다", () => {
    expect(APP_LOCALES.map((locale) => birthMatchHref(locale))).toEqual([
      "/match",
      "/en/match",
      "/ja/match",
      "/zh-hant/birth?start=match",
      "/th/birth?start=match",
      "/vi/birth?start=match",
    ]);
  });

  it("앞머리 없는 주소는 같은 곳을 가리킨다", () => {
    for (const locale of APP_LOCALES) expect(publicPath(locale, birthMatchPath(locale)), locale).toBe(birthMatchHref(locale));
  });
});

describe("시작 표시의 로캘과 문구", () => {
  it("화면이 없는 로캘은 null 이다", () => {
    expect(asAppLocale("id")).toBeNull();
    expect(asAppLocale("ja")).toBe("ja");
    expect(asAppLocale("en")).toBe("en");
  });

  it("그룹 화면이 없는 언어는 그룹 시작 표시를 버리고 문구를 조회하면 예외가 난다", () => {
    for (const locale of APP_LOCALES.filter((one) => !isFortuneCalendarLocale(one))) {
      expect(parseStartIntent("group", locale), locale).toBeNull();
      expect(() => getStartIntentMessages(locale, "group"), locale).toThrow();
    }
  });

  it("그룹 화면이 있는 언어는 그룹 시작 표시를 읽고 문구가 있다", () => {
    for (const locale of APP_LOCALES.filter((one) => isFortuneCalendarLocale(one))) {
      expect(parseStartIntent("group", locale), locale).toBe("group");
      expect(getStartIntentMessages(locale, "group").slotHeading, locale).not.toBe("");
    }
  });
});
