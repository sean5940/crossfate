import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { bellCopy, bellLines, bellReading } from "@/content/bell";
import { BELL_LOCALES } from "@/i18n/bell-locales";
import { BELL_ENTRY_SRC, BELL_LAYERS, STRIKER_SRC, bellPreviewSrc, bellStepSrc } from "@/lib/bell/art";
import { fillBell } from "@/lib/bell/fill";
import { BELL_GOAL, BELL_PIECES, piecesOf, readPassedStrikes } from "@/lib/bell/pieces";
import { bellClock, crossedNewYear } from "@/lib/bell/when";
import { isBellSeason, isCeremonyAhead, lunarNewYearsFor } from "@/server/bell/season";

const PUBLIC = path.resolve(__dirname, "../../../public");

describe("자개 조각 수", () => {
  it("33번 치는 종은 한 번에 한 조각씩 붙는다", () => {
    expect([0, 1, 12, 32, 33].map((n) => piecesOf(n, 33))).toEqual([0, 1, 12, 32, 33]);
  });

  it.each(Object.values(BELL_GOAL))("%i번 치는 종도 줄지 않고 차오르며 마지막 타종에만 서른셋이 된다", (goal) => {
    const pieces = Array.from({ length: goal + 1 }, (_, n) => piecesOf(n, goal));
    expect(pieces[0]).toBe(0);
    expect(pieces.at(-1)).toBe(BELL_PIECES);
    expect(pieces.at(-2)).toBeLessThan(BELL_PIECES);
    expect(pieces.every((p, i) => i === 0 || p >= (pieces[i - 1] ?? 0))).toBe(true);
  });

  it("다 찬 종을 더 쳐도 서른셋이다", () => {
    expect(piecesOf(40, 33)).toBe(33);
  });

  it("주소의 n 은 숫자만 받고 다 차는 횟수를 넘지 않는다", () => {
    expect(["12", "0", "999", "-3", "1.5", "<b>", "", undefined, ["3"]].map((v) => readPassedStrikes(v, 33))).toEqual([12, 0, 33, 0, 0, 0, 0, 0, 0]);
  });
});

describe("남은 시간", () => {
  const korea = lunarNewYearsFor("ko", new Date("2026-12-26T00:00:00Z"));

  it("2027년 설은 한국 2월 7일, 홍콩과 베트남 2월 6일이다", () => {
    const at = new Date("2026-12-26T00:00:00Z");
    expect(korea).toContainEqual({ year: 2027, month: 2, day: 7 });
    expect(lunarNewYearsFor("zh-hant", at)).toContainEqual({ year: 2027, month: 2, day: 6 });
    expect(lunarNewYearsFor("vi", at)).toContainEqual({ year: 2027, month: 2, day: 6 });
    expect(lunarNewYearsFor("en", at)).toEqual([]);
    expect(lunarNewYearsFor("ja", at)).toEqual([]);
  });

  it("새해 전, 12월 31일, 마지막 10초를 가른다", () => {
    expect(bellClock(new Date(2026, 11, 26, 21, 0, 0), korea)).toEqual({ kind: "newYear", days: 5, hours: 3 });
    expect(bellClock(new Date(2026, 11, 31, 21, 30, 15), korea)).toEqual({ kind: "eve", hours: 2, minutes: 29, seconds: 45 });
    expect(bellClock(new Date(2026, 11, 31, 23, 59, 50), korea)).toEqual({ kind: "final", seconds: 10 });
    expect(bellClock(new Date(2026, 11, 31, 23, 59, 59, 500), korea)).toEqual({ kind: "final", seconds: 1 });
  });

  it("새해 첫날에는 인사를 보이고 막 바뀐 10초만 크게 보인다", () => {
    for (const lunar of [korea, []]) {
      expect(bellClock(new Date(2027, 0, 1, 0, 0, 0), lunar)).toEqual({ kind: "firstDay", fresh: true });
      expect(bellClock(new Date(2027, 0, 1, 0, 0, 9, 999), lunar)).toEqual({ kind: "firstDay", fresh: true });
      expect(bellClock(new Date(2027, 0, 1, 0, 0, 10), lunar)).toEqual({ kind: "firstDay", fresh: false });
      expect(bellClock(new Date(2027, 0, 1, 23, 59, 59), lunar)).toEqual({ kind: "firstDay", fresh: false });
    }
  });

  it("첫날이 지나면 설까지, 설날, 설 뒤에는 다음 제야까지 센다", () => {
    expect(bellClock(new Date(2027, 0, 2, 0, 0, 0), korea)).toEqual({ kind: "lunar", days: 36 });
    expect(bellClock(new Date(2027, 1, 7, 9), korea)).toEqual({ kind: "lunarToday" });
    expect(bellClock(new Date(2027, 1, 8, 9), korea)).toEqual({ kind: "nextEve", days: 326 });
    expect(bellClock(new Date(2027, 0, 2, 0, 0, 5), [])).toEqual({ kind: "nextEve", days: 363 });
  });

  it("소원지가 걸려 있는 동안에는 설 뒤에 정월대보름까지 센다", () => {
    const last = { year: 2027, month: 2, day: 21 };
    expect(bellClock(new Date(2027, 1, 6, 9), korea, last)).toEqual({ kind: "lunar", days: 1 });
    expect(bellClock(new Date(2027, 1, 8, 9), korea, last)).toEqual({ kind: "wishes", days: 13 });
    expect(bellClock(new Date(2027, 1, 21, 23), korea, last)).toEqual({ kind: "wishes", days: 0 });
    expect(bellClock(new Date(2027, 1, 22), korea, last)).toEqual({ kind: "nextEve", days: 312 });
    expect(bellClock(new Date(2027, 0, 2, 0, 0, 5), [], last)).toEqual({ kind: "wishes", days: 50 });
    expect(bellClock(new Date(2026, 11, 26, 21), [], last).kind).toBe("newYear");
  });

  it("해가 바뀐 직후에만 저절로 울리고 늦게 깨어난 탭에서는 울리지 않는다", () => {
    const eve = new Date(2026, 11, 31, 23, 59, 59);
    expect(crossedNewYear(eve, new Date(2027, 0, 1, 0, 0, 0, 20))).toBe(true);
    expect(crossedNewYear(eve, new Date(2027, 0, 1, 8))).toBe(false);
    expect(crossedNewYear(new Date(2027, 0, 1, 0, 0, 1), new Date(2027, 0, 1, 0, 0, 2))).toBe(false);
  });

  it("첫 화면 입구는 한국 날짜로 12월 25일부터 정월대보름까지다", () => {
    const at = (iso: string) => isBellSeason(new Date(iso));
    expect(at("2026-12-24T23:59:59+09:00")).toBe(false);
    expect(at("2026-12-25T00:00:00+09:00")).toBe(true);
    expect(at("2027-01-15T12:00:00+09:00")).toBe(true);
    expect(at("2027-02-21T23:59:59+09:00")).toBe(true);
    expect(at("2027-02-22T00:00:00+09:00")).toBe(false);
  });

  it("올해 타종 안내는 행사가 끝나면 감춘다", () => {
    expect(isCeremonyAhead(new Date("2027-01-01T00:24:00+09:00"))).toBe(true);
    expect(isCeremonyAhead(new Date("2027-01-01T00:25:00+09:00"))).toBe(false);
  });
});

/** 화면 문장에 나오면 안 되는 내부어와 AI 투 표현이다(docs/conventions.md 7절). */
const BANNED = {
  ko: ["체계", "갈림", "일치", "축 가운데", "수비학", "뜻입니다", "로 봅니다", "형태예요", "최대의 적", "관건", "번아웃", "능력치", "다만", "에너지", "여정"],
  en: ["unlock your potential", "embark on a journey", "delve into", "rich tapestry", "elevate your", "the stars align", "harness the power"],
  ja: [],
  "zh-hant": [],
  th: [],
} as const;

const EMOJI = /\p{Extended_Pictographic}/u;

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(strings);
}

describe.each(BELL_LOCALES)("%s 글", (locale) => {
  const lines = bellLines(locale);

  it("글 수가 다 차는 횟수와 같고 번째가 1부터 이어진다", () => {
    expect(lines.map(({ n }) => n)).toEqual(Array.from({ length: BELL_GOAL[locale] }, (_, i) => i + 1));
  });

  it("같은 글이 두 번 나오지 않는다", () => {
    const all = lines.flatMap(({ send, receive }) => (receive === undefined ? [send] : [send, receive]));
    expect(new Set(all).size).toBe(all.length);
  });

  it("1월부터 12월까지 거꾸로 가지 않고 열두 달이 다 있다", () => {
    const months = lines.map(({ month }) => month);
    expect(months.every((m, i) => i === 0 || m >= (months[i - 1] ?? 0))).toBe(true);
    expect(new Set(months).size).toBe(12);
  });

  it("금지어와 이모지가 없고 빈 글이 없다", () => {
    const all = strings([lines, bellCopy(locale), bellReading(locale).map(({ title, body }) => [title, body])]);
    expect(all.filter((text) => text.trim() === "")).toEqual([]);
    expect(all.filter((text) => EMOJI.test(text))).toEqual([]);
    expect(all.filter((text) => BANNED[locale].some((word) => text.toLowerCase().includes(word)))).toEqual([]);
  });

  it("읽을거리 셋에 모두 출처가 있다", () => {
    const reading = bellReading(locale);
    expect(reading).toHaveLength(3);
    expect(reading.every(({ sources }) => sources.length > 0 && sources.every(({ title, url }) => title !== "" && url.startsWith("https://")))).toBe(true);
  });

  it("틀을 채우면 빈자리가 남지 않는다", () => {
    const { play, share, seo } = bellCopy(locale);
    const values = { n: 12, next: 13, left: 21, limit: 3, days: 5, hours: 3, time: "01:02:03" };
    expect(strings([play, share, seo]).map((text) => fillBell(text, values)).filter((text) => /[{}]/.test(text))).toEqual([]);
  });
});

describe("미리 구운 그림", () => {
  const file = (src: string) => path.join(PUBLIC, src);
  const pieces = Array.from({ length: BELL_PIECES + 1 }, (_, n) => n);

  it("조각 수마다 단계 그림과 공유 미리보기가 있고 미리보기는 90KB 안쪽이다", () => {
    expect(pieces.filter((n) => !existsSync(file(bellStepSrc(n))))).toEqual([]);
    expect(pieces.filter((n) => statSync(file(bellPreviewSrc(n))).size > 90 * 1024)).toEqual([]);
  });

  it("화면이 겹쳐 그리는 층이 모두 있다", () => {
    expect([BELL_LAYERS.base, ...BELL_LAYERS.shells, BELL_LAYERS.map, STRIKER_SRC, BELL_ENTRY_SRC].filter((src) => !existsSync(file(src)))).toEqual([]);
  });
});
