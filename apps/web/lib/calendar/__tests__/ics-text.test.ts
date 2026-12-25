// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { SUPPORTED_LOCALES, isAppLocale } from "@/i18n/config";
import { feedText } from "@/server/calendar/ics";

import { escapeText, icsText, nextDay } from "../ics-text";
import { CALENDAR_FEEDS, feedPath } from "../paths";

const PUBLIC = fileURLToPath(new URL("../../../public", import.meta.url));

describe("달력 파일의 글", () => {
  // 글을 다루는 함수를 옮겨도 이미 구독한 사람의 파일은 한 글자도 바뀌지 않아야 한다.
  it.each(SUPPORTED_LOCALES.filter(isAppLocale).flatMap((locale) => CALENDAR_FEEDS.map((feed) => [feed, locale] as const)))(
    "2027년 %s 파일의 %s 판은 저장소에 있는 파일과 같다",
    (feed, locale) => {
      expect(feedText(feed, locale)).toBe(readFileSync(`${PUBLIC}${feedPath(feed, locale)}`, "utf8"));
    },
  );

  it("쉼표와 쌍반점과 줄바꿈을 바꿔 적는다", () => {
    expect(escapeText("큰집, 작은집; 외가\\친가\n끝")).toBe("큰집\\, 작은집\\; 외가\\\\친가\\n끝");
  });

  it("75바이트를 넘는 줄은 글자 가운데를 자르지 않고 접는다", () => {
    const text = icsText([`SUMMARY:${"가".repeat(60)}`]);
    const lines = text.split("\r\n");
    expect(lines.pop()).toBe("");
    expect(lines.every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
    expect(lines.map((line, i) => (i === 0 ? line : line.slice(1))).join("")).toBe(`SUMMARY:${"가".repeat(60)}`);
  });

  it("다음 날은 해와 달을 넘긴다", () => {
    expect([nextDay("2027-12-31"), nextDay("2028-02-28")]).toEqual(["2028-01-01", "2028-02-29"]);
  });
});
