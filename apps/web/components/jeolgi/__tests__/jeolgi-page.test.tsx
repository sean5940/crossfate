// @vitest-environment jsdom
/** 24절기 쪽의 서버 HTML 이다. 스크립트 없이 읽는 사람이 받는 글이 이 글이다. */
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { answerLines } from "@/components/jeolgi/Answer";
import { JeolgiPage } from "@/components/jeolgi/JeolgiPage";
import { CALENDAR_2027, calendarCopy } from "@/content/calendar";
import { COLD, NOTES } from "@/content/jeolgi/ko";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { jeolgiSeo } from "@/server/jeolgi/seo";
import { termNow } from "@/server/jeolgi/terms";
import { publicPageListName } from "@/server/seo/page-seo";
import { listPublicPages } from "@/server/seo/public-pages";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/jeolgi",
}));

const kst = (at: string) => new Date(`${at}:00+09:00`);
const lines = (at: string) => {
  const { big, small } = answerLines(termNow(kst(at).getTime()));
  return [big, ...small];
};
const doc = (page: ReactElement) =>
  new DOMParser().parseFromString(renderToStaticMarkup(<I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>{page}</I18nProvider>), "text/html");
const at = (time: string) => doc(<JeolgiPage locale="ko" now={kst(time)} />);
const part = (page: Document, name: string) => page.querySelector(`[data-ux-key="ux.jeolgi.01.${name}"]`);
const textOf = (node: Element | null | undefined) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
const names = calendarCopy("ko").termNames;
const KEYS = CALENDAR_2027.terms.map(({ key }) => key);

describe("맨 위의 답", () => {
  it.each([
    ["2026-12-25T22:00", ["소한까지 11일 남았어요", "1월 5일 화요일 오후 11시 10분에 들어요.", "동지가 지난 지 3일 됐어요."]],
    ["2027-01-04T09:00", ["내일이 소한이에요", "오후 11시 10분에 들어요."]],
    ["2027-01-05T23:09", ["오늘이 소한이에요", "오후 11시 10분에 들어요."]],
    ["2027-01-05T23:10", ["오늘이 소한이에요", "오후 11시 10분에 들었어요."]],
    ["2027-01-06T00:00", ["대한까지 14일 남았어요", "1월 20일 수요일 오후 4시 30분에 들어요.", "어제 소한이 들었어요."]],
    ["2027-10-20T09:00", ["상강까지 4일 남았어요", "10월 24일 일요일, 자정을 33분 넘겨 들어요.", "한로가 지난 지 12일 됐어요."]],
    ["2027-11-08T08:00", ["오늘이 입동이에요", "자정을 39분 넘겨 들었어요."]],
    ["2028-12-25T09:00", ["2028년 절기가 모두 지났어요", "2029년 시각은 아직 싣지 못했어요."]],
  ])("%s", (time, expected) => {
    expect(lines(time)).toEqual(expected);
  });

  it("어느 날에도 빈자리나 틀린 조사가 남지 않는다", () => {
    // 받침이 없는 이름이다.
    const open = "우수 곡우 입하 하지 소서 대서 입추 처서 백로 한로 동지".split(" ");
    for (let ms = kst("2026-12-25T00:30").getTime(); ms < kst("2029-03-01T00:00").getTime(); ms += 12 * 3_600_000) {
      const { big, small } = answerLines(termNow(ms));
      const all = [big, ...small].join(" ");
      const when = new Date(ms).toISOString();
      expect(all, when).not.toMatch(/[{}]|undefined|NaN/);
      expect(all, when).not.toMatch(new RegExp(`(?:${open.join("|")})(?:이에요|이 )`));
      for (const [, name = "", josa] of all.matchAll(/(\S{2})(이|가) (?:지난|들었)/g)) expect(josa, all).toBe(open.includes(name) ? "가" : "이");
    }
  });
});

describe("조각보와 표", () => {
  const page = at("2026-12-25T22:00");

  it("스물네 조각이 달력 차례로 있고 저마다 아래의 자기 글로 간다", () => {
    const links = [...(part(page, "quilt")?.querySelectorAll("a") ?? [])];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(KEYS.map((key) => `#${key}`));
    for (const key of KEYS) expect(textOf(page.getElementById(key)?.querySelector("h3"))).toBe(`${names[key].name} ${NOTES[key].hanja}`);
    links.forEach((link) => link.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove()));
    expect(links.map(textOf).slice(0, 3)).toEqual(["다음 소한 1월 5일", "대한 1월 20일", "입춘 2월 4일"]);
  });

  it("표의 날짜와 시각이 자료와 같고 사주의 달은 두 줄에 한 번이다", () => {
    const rows = [...(part(page, "table")?.querySelectorAll("tbody tr") ?? [])];
    expect(rows.map((row) => textOf(row.children[2]))).toEqual(CALENDAR_2027.terms.map((term) => term.at.slice(11)));
    expect(rows.map((row) => row.children.length)).toEqual(KEYS.map((_, index) => (index % 2 === 0 ? 4 : 3)));
    expect(textOf(rows[2])).toBe("입춘2월 4일 (목)10:46임인월정미년 시작");
  });

  it("그날에는 「오늘」 이라고 적는다", () => {
    expect(textOf(part(at("2027-01-05T12:00"), "quilt")?.querySelector("a"))).toContain("오늘");
  });
});

describe("해가 바뀐 뒤", () => {
  it("2027년 동지 이튿날부터 2028년을 보이고 사주의 달을 빼고 공식 값이 아니라고 밝힌다", () => {
    const page = at("2027-12-23T09:00");
    expect(textOf(page.querySelector("h1"))).toBe("2028년 24절기 날짜와 시간");
    const table = part(page, "table");
    expect(table?.querySelectorAll("thead th")).toHaveLength(3);
    expect(table?.querySelectorAll("[rowspan]")).toHaveLength(0);
    expect(textOf(page.querySelector("main"))).toContain("공식 달력이 나오기 전의 값이에요.");
    // 달력 파일과 2027년에만 맞는 말은 함께 빠진다.
    expect(page.querySelector('a[href*=".ics"]')).toBeNull();
    expect(textOf(page.getElementById("sanggang"))).not.toContain("33분");
    expect(textOf(part(page, "counted"))).toContain("한식 4월 5일");
  });

  it("자료가 끝난 뒤에도 화면이 나오고 다음 표시를 붙이지 않는다", () => {
    const page = at("2029-02-01T09:00");
    expect(textOf(part(page, "answer"))).toContain("2028년 절기가 모두 지났어요");
    expect(textOf(part(page, "quilt"))).not.toMatch(/다음|오늘/);
  });
});

describe("글", () => {
  it.each(["2026-12-25T22:00", "2027-12-23T09:00", "2029-02-01T09:00"])("%s 에 빈자리와 쓰지 않기로 한 말이 없다", (time) => {
    const text = textOf(at(time).querySelector("main"));
    expect(text.length).toBeGreaterThan(2000);
    expect(text).not.toMatch(/[{}]|undefined|NaN/);
    for (const word of ["효험", "액운", "기운", "정해진 법", "며칠째"]) expect(text, word).not.toContain(word);
  });

  it("절기마다 두 글자 한자 이름과 서로 다른 출처가 있다", () => {
    expect(new Set(KEYS.map((key) => NOTES[key].source)).size).toBe(24);
    expect(new Set(KEYS.map((key) => NOTES[key].hanja)).size).toBe(24);
    for (const key of KEYS) expect(NOTES[key].hanja).toMatch(/^[\u3400-\u9fff]{2}$/);
  });

  it("소한과 대한의 기온은 보도자료에서 옮긴 값이다", () => {
    expect(COLD.rows.map(({ sohan, daehan }) => [sohan, daehan])).toEqual([["영하 1.2도", "영하 2.1도"], ["0.8도", "0.9도"]]);
  });
});

describe("검색에 나가는 글", () => {
  it("해와 날짜가 때를 따라간다", () => {
    const now = jeolgiSeo("ko", kst("2026-12-25T22:00"));
    expect(now).toMatchObject({ title: "2027년 24절기 날짜와 시간, 오늘 절기", heading: "2027년 24절기 날짜와 시간" });
    expect(now.description).toContain("소한은 1월 5일, 대한은 1월 20일, 입춘은 2월 4일이에요.");
    expect(jeolgiSeo("ko", kst("2027-12-23T00:00")).description).toContain("소한은 1월 6일, 대한은 1월 20일, 입춘은 2월 4일이에요.");
  });

  it("빌드 때 한 번 만드는 이름에는 해가 없다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    const page = listPublicPages().find(({ kind }) => kind === "jeolgi");
    vi.unstubAllEnvs();
    if (!page) throw new Error("등록표에 24절기 쪽이 없다");
    expect(publicPageListName(page, "ko")).toBe("24절기 날짜와 시간");
    const { name, shareTitle, shareLine, entry } = jeolgiTexts("ko");
    expect([name, shareTitle, shareLine, entry].join(" ")).not.toMatch(/20\d\d/);
  });
});
