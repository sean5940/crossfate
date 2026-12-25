// @vitest-environment node
/** 저장소에 둔 인쇄본과 휴대폰 달력 파일이 지금 글과 날짜로 만든 것인지 본다. 어긋나면 `calendar:files` 를 다시 돌린다. */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { CALENDAR_2027 } from "@/content/calendar";
import { googleCalendarUrl, subscribeUrl } from "@/lib/calendar/paths";
import { SON_FREE_DAYS } from "@/server/calendar/year-calendar";

import { FILE_MAX_BYTES, listFeedFiles, listSheetFiles } from "../list.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));
const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8")) as Record<string, string>;
const sheets = listSheetFiles();
const feeds = listFeedFiles();

/** 접은 줄을 편다(RFC 5545 3.1). */
const unfold = (text: string): string[] => text.replaceAll("\r\n ", "").split("\r\n").filter(Boolean);
const valuesOf = (text: string, name: string): string[] => unfold(text).filter((line) => line.startsWith(name)).map((line) => line.slice(name.length));

it("파일이 빠짐없이 있고 남는 파일이 없다", () => {
  const wanted = [...sheets.flatMap(({ pdf, png }) => (png === null ? [pdf] : [pdf, png])), ...feeds.map(({ path }) => path)];
  expect(readdirSync(`${PUBLIC_DIR}/calendar/2027`).map((name) => `/calendar/2027/${name}`).sort()).toEqual([...wanted].sort());
});

describe("인쇄본", () => {
  it("지금 글과 날짜로 뽑은 것이다", () => {
    expect(manifest).toEqual(Object.fromEntries(sheets.map(({ pdf, hash }) => [pdf, hash])));
  });

  it("파일 하나가 1.5MB 를 넘지 않는다", () => {
    for (const { pdf, png } of sheets) {
      for (const path of [pdf, png]) if (path !== null) expect(statSync(`${PUBLIC_DIR}${path}`).size, path).toBeLessThan(FILE_MAX_BYTES);
    }
  });

  it("달마다 한 장짜리는 열두 쪽이고 쪽마다 우리 주소가 있다", () => {
    for (const { sheet, html, pdf } of sheets) {
      expect(html.split("<strong>crossfate.app</strong>").length - 1, pdf).toBe(sheet === "year" ? 1 : 12);
    }
  });
});

describe.each(feeds)("$path", ({ path, text }) => {
  it("저장소의 파일이 지금 만든 것과 같다", () => {
    expect(readFileSync(`${PUBLIC_DIR}${path}`, "utf8")).toBe(text);
  });

  it("줄은 CRLF 로 끝나고 75바이트를 넘지 않는다", () => {
    expect(text.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
    expect(text.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(text.split("\r\n").filter((line) => Buffer.byteLength(line) > 75)).toEqual([]);
  });

  it("일정마다 겹치지 않는 UID 와 하루짜리 날짜가 있다", () => {
    const count = path.includes("holidays") ? CALENDAR_2027.holidays.length : path.includes("sonnal") ? SON_FREE_DAYS.length : 35;
    const uids = valuesOf(text, "UID:");
    const starts = valuesOf(text, "DTSTART;VALUE=DATE:");
    const ends = valuesOf(text, "DTEND;VALUE=DATE:");
    expect(new Set(uids).size).toBe(count);
    expect(starts).toHaveLength(count);
    const iso = (day: string) => Date.parse(`${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}`);
    expect(starts.every((start, index) => iso(ends[index] ?? "") - iso(start) === 86_400_000)).toBe(true);
    expect(valuesOf(text, "DESCRIPTION:").every((note) => note.includes("https://crossfate.app/"))).toBe(true);
  });
});

it("언어가 달라도 같은 날의 UID 는 같다", () => {
  const uids = (name: string) => valuesOf(feeds.find(({ path }) => path.endsWith(name))?.text ?? "", "UID:");
  for (const feed of ["holidays", "lunar", "sonnal"]) expect(uids(`${feed}-en.ics`)).toEqual(uids(`${feed}-ko.ics`));
});

it("구독 주소는 webcal 이고 구글 주소는 그것을 담는다", () => {
  const url = "https://crossfate.app/calendar/2027/holidays-ko.ics";
  expect(subscribeUrl(url)).toBe("webcal://crossfate.app/calendar/2027/holidays-ko.ics");
  expect(new URL(googleCalendarUrl(url)).searchParams.get("cid")).toBe(subscribeUrl(url));
});
