import { describe, expect, it } from "vitest";

import { buildNotice, englishDate, type NoticeText } from "../notice";

describe("englishDate", () => {
  it.each([
    ["2026-10-23", "October 23, 2026"],
    ["2026-11-06", "November 6, 2026"],
    ["2027-01-01", "January 1, 2027"],
  ])("%s 는 %s 다", (date, text) => {
    expect(englishDate(date)).toBe(text);
  });
});

const TEXT: NoticeText = {
  message: "{date}부터 약관이 바뀝니다.",
  linkLabel: "바뀐 약관 보기",
};

/** 적용일 7일 전부터 알리는 공지에 한국 시각 iso 를 넣어 본다. */
function noticeAt(iso: string, effectiveDate = "2026-10-23") {
  return buildNotice(new Date(iso), {
    text: TEXT,
    href: "/legal/terms",
    effectiveDate,
    leadDays: 7,
  });
}

describe("공지 기간 판정 (적용일 2026-10-23, 7일 전부터)", () => {
  it("적용일 8일 전 한국 시각 23시 59분 59초에는 공지가 없다", () => {
    expect(noticeAt("2026-10-15T23:59:59+09:00")).toBeNull();
  });

  // UTC 로는 전날 15시라, 한국 날짜로 바꾸지 않으면 날짜가 하루 어긋나는 시각이다
  it("적용일 7일 전 한국 시각 0시 0분 0초에는 공지가 나온다", () => {
    expect(noticeAt("2026-10-16T00:00:00+09:00")).not.toBeNull();
  });

  it("적용일 한국 시각 23시 59분 59초에는 공지가 나온다", () => {
    expect(noticeAt("2026-10-23T23:59:59+09:00")).not.toBeNull();
  });

  // UTC 로는 아직 적용일 15시라, 한국 날짜로 바꾸지 않으면 공지가 하루 더 남는 시각이다
  it("적용일 다음 날 한국 시각 0시 0분 0초에는 공지가 없다", () => {
    expect(noticeAt("2026-10-24T00:00:00+09:00")).toBeNull();
  });

  it("공지 문구에 적용일이 0 을 채우지 않은 한국어 날짜로 들어가고 링크 문구와 주소는 그대로 나온다", () => {
    expect(noticeAt("2026-03-05T10:00:00+09:00", "2026-03-05")).toEqual({
      message: "2026년 3월 5일부터 약관이 바뀝니다.",
      linkLabel: "바뀐 약관 보기",
      href: "/legal/terms",
    });
  });

  it.each(["2026-10-2", ""])("적용일 '%s' 은 날짜 형식이 아니라 예외 없이 공지가 없다", (effectiveDate) => {
    expect(noticeAt("2026-10-01T12:00:00+09:00", effectiveDate)).toBeNull();
  });

  // Date.parse 는 이 날을 3월 2일로 계산한다. 그대로 쓰면 시작일(2월 23일)과 적용일 문자열 사이에 2월 27일이 들어와 공지가 나온다
  it("적용일이 달력에 없는 2월 30일이면 공지가 없다", () => {
    expect(noticeAt("2026-02-27T12:00:00+09:00", "2026-02-30")).toBeNull();
  });

  it("시각을 읽을 수 없으면 예외 없이 공지가 없다", () => {
    expect(noticeAt("not-a-date")).toBeNull();
  });
});
