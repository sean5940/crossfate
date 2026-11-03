import { describe, expect, it } from "vitest";

import { getStartIntentMessages } from "../../components/start-intent/messages";
import { asAppLocale, stripStartIntent, withStartIntent } from "../start-intent";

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

describe("시작 표시의 로캘과 문구", () => {
  it("한국어와 영어가 아닌 로캘은 null 이다", () => {
    expect(asAppLocale("ja")).toBeNull();
    expect(asAppLocale("en")).toBe("en");
  });

  it("영어에는 그룹 문구가 없어 조회하면 예외가 난다", () => {
    expect(() => getStartIntentMessages("en", "group")).toThrow();
  });
});
