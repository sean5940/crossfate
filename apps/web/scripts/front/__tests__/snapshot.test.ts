import { afterEach, describe, expect, it, vi } from "vitest";

import { partAt } from "../../../front/table";
import { legalDocAt, legalDocs, termsNotice } from "../../../lib/legal";
import { crawlerNameOf } from "../../../server/landing/crawl";
import { workerCount } from "../capture";
import { isRouted, SNAPSHOT_KINDS, snapshotPaths } from "../pages";
import {
  asksFor, buildTable, judgePage, SNAPSHOT_USER_AGENT, snapshotDays, stylesheetsOf, unfitReason, withInlineStyles, type Ask, type Rendered,
} from "../snapshot";

afterEach(() => void vi.unstubAllEnvs());

const at = (text: string) => Date.parse(text);
const DAYS = snapshotDays(at("2027-01-03T12:00:00+09:00"));
const page = (body: string, more: Partial<Rendered> = {}): Rendered => ({
  status: 200,
  headers: [["Content-Type", "text/html; charset=utf-8"], ["vary", "rsc"]],
  body: `<html>${body}</html>`,
  touched: [],
  ...more,
});
/** 물음마다 글을 정하는 그림쟁이로 한 쪽을 끝까지 본다. */
const judge = (draw: (ask: Ask) => Rendered) => judgePage(DAYS, asksFor("/x", DAYS).map(draw));

describe("저장본을 뜨는 날", () => {
  it("한국 날짜로 이레이고 첫날은 지금부터다", () => {
    expect(DAYS).toHaveLength(7);
    expect(DAYS[0]!.from).toBe(at("2027-01-03T12:00:00+09:00"));
    expect(DAYS[0]!.until).toBe(at("2027-01-04T00:00:00+09:00"));
    expect(DAYS[6]!.until).toBe(at("2027-01-10T00:00:00+09:00"));
    for (const [i, day] of DAYS.entries()) if (i > 0) expect(day.from).toBe(DAYS[i - 1]!.until);
  });

  it("자정 바로 앞에 떠도 물음이 그날을 벗어나지 않는다", () => {
    const [first] = snapshotDays(at("2027-01-03T23:59:58+09:00"));
    expect(first!.asks.every((ask) => ask < first!.until)).toBe(true);
  });
});

describe("실을 수 있는지 정하기", () => {
  it("이레 내내 같으면 한 벌이다", () => {
    const got = judge(() => page("a"));
    expect("parts" in got && got.parts).toMatchObject([{ from: DAYS[0]!.from, until: DAYS[6]!.until }]);
  });

  it("날마다 다르면 날마다 한 벌이고 그날에만 맞는다", () => {
    const got = judge((ask) => page(new Date(ask.now + 9 * 3_600_000).toISOString().slice(0, 10)));
    if (!("parts" in got)) throw new Error(got.reason);
    expect(got.parts).toHaveLength(7);
    expect(got.parts.find((part) => part.from <= at("2027-01-05T08:00:00+09:00") && at("2027-01-05T08:00:00+09:00") < part.until)?.body).toContain("2027-01-05");
  });

  it("적용 다음 날 내려가는 약관 알림이 1월 9일 0시에 갈린다", () => {
    const now = (ask: Ask) => new Date(ask.now);
    const got = judge((ask) => page(JSON.stringify(termsNotice("ko", now(ask)))));
    if (!("parts" in got)) throw new Error(got.reason);
    expect(got.parts.map((part) => part.from)).toEqual([DAYS[0]!.from, at("2027-01-09T00:00:00+09:00")]);
  });

  it("1월 8일에 바뀌는 처리방침이 그날 0시에 갈린다", () => {
    const doc = legalDocs("ko").find(({ slug }) => slug === "privacy")!;
    const got = judge((ask) => page(JSON.stringify(legalDocAt(doc, new Date(ask.now), "ko"))));
    if (!("parts" in got)) throw new Error(got.reason);
    expect(got.parts.map((part) => part.from)).toEqual([DAYS[0]!.from, at("2027-01-08T00:00:00+09:00")]);
  });

  it("하루 가운데 바뀌는 날은 빼고 다른 날은 싣는다", () => {
    const noon = at("2027-01-08T12:00:00+09:00");
    const got = judge((ask) => page(ask.now < noon ? "앞" : "뒤"));
    if (!("parts" in got)) throw new Error(got.reason);
    expect(got.missing).toEqual({ "2027-01-08": "하루 사이에 바뀜" });
    expect(got.parts.map((part) => [part.from, part.until])).toEqual([
      [DAYS[0]!.from, at("2027-01-08T00:00:00+09:00")],
      [at("2027-01-09T00:00:00+09:00"), DAYS[6]!.until],
    ]);
  });

  it.each<[string, (ask: Ask, index: number) => Rendered, string]>([
    ["나라", (ask) => page(ask.country === "TH" ? "b" : "a"), "나라에 따라 다름 (TH)"],
    ["쿠키", (ask) => page(ask.headers.cookie ? "b" : "a"), "쿠키나 언어에 따라 다름"],
    ["저장소", () => page("a", { touched: ["DB"] }), "바깥을 부름: DB"],
  ])("%s 에 따라 다르거나 닿으면 싣지 않는다", (_name, draw, reason) => {
    expect(judgePage(DAYS, asksFor("/x", DAYS).map(draw))).toEqual({ reason });
  });

  it("그릴 때마다 다르면 싣지 않는다", () => {
    let n = 0;
    expect(judge(() => page(String((n += 1))))).toEqual({ reason: "그릴 때마다 다름" });
  });

  it("답이 모자라면 싣지 않는다", () => {
    expect(judgePage(DAYS, asksFor("/x", DAYS).slice(0, 10).map(() => page("a")))).toEqual({ reason: "끝까지 그리지 않음" });
  });

  it.each<[Partial<Rendered>, string]>([
    [{ status: 404 }, "상태 404"],
    [{ headers: [["content-type", "text/html"], ["set-cookie", "a=1"]] }, "쿠키를 구움"],
    [{ headers: [["content-type", "text/html"], ["x-new", "1"]] }, "모르는 머리글 x-new"],
    [{ body: '<html><meta name="robots" content="noindex"/></html>' }, "색인 막기 표지"],
    [{ body: "<html>" }, "글이 끝까지 오지 않음"],
  ])("한 번 그린 답이 %j 면 못 쓴다", (more, reason) => {
    expect(unfitReason(page("a", more))).toBe(reason);
  });

  it("뜨는 이름은 우리 로봇 목록에 걸리지 않아 사람과 같은 글을 받는다", () => {
    expect(crawlerNameOf(SNAPSHOT_USER_AGENT)).toBeNull();
  });
});

describe("모양을 글 안에 넣기", () => {
  const LINK = '<link rel="stylesheet" href="/_next/static/chunks/a.css" data-precedence="next"/>';

  it("링크 앞에 모양을 넣고 링크는 적용되지 않게 남긴다", () => {
    const got = withInlineStyles(`<head>${LINK}</head>`, () => "@font-face{src:url(../media/f.woff2)}a{b:url(data:x)}");
    expect(got).toBe(
      '<head><style data-precedence="next" data-href="/_next/static/chunks/a.css">@font-face{src:url(/_next/static/chunks/../media/f.woff2)}a{b:url(data:x)}</style>' +
        '<link rel="stylesheet" href="/_next/static/chunks/a.css" data-precedence="next" media="print"/></head>',
    );
  });

  it("모양을 읽지 못하거나 글을 끊는 모양이면 넣지 않는다", () => {
    expect(withInlineStyles(LINK, () => null)).toBeNull();
    expect(withInlineStyles(LINK, () => "a{content:'</style>'}")).toBeNull();
    expect(withInlineStyles(LINK, () => '@import "b.css";a{}')).toBeNull();
    expect(withInlineStyles("<p>", () => "")).toBeNull();
  });
});

describe("표 만들기", () => {
  it("글이 같으면 파일 하나를 함께 쓰고 날에 맞는 것을 고른다", () => {
    const headers: [string, string][] = [["vary", "rsc"]];
    const pages = [
      { path: "/a", parts: [{ from: 0, until: 10, body: "x", headers }, { from: 10, until: 20, body: "y", headers }] },
      { path: "/b", parts: [{ from: 0, until: 20, body: "x", headers }] },
    ];
    const { table, files } = buildTable(pages, { build: "B", key: "K", expiresAt: 20, hosts: ["h"], switches: {} }, () => null);
    expect(files.size).toBe(2);
    expect(table.headers).toEqual([headers]);
    expect(partAt(table.pages["/a"]!, 5)!.file).toBe(partAt(table.pages["/b"]!, 15)!.file);
    expect(partAt(table.pages["/a"]!, 10)!.file).not.toBe(partAt(table.pages["/a"]!, 9)!.file);
    expect(partAt(table.pages["/a"]!, 20)).toBeNull();
    expect(stylesheetsOf(pages)).toEqual([]);
  });
});

describe("뜰 주소", () => {
  const env = { ENABLED_LOCALES: "ko,en,ja,zh-hant,th", GLOBAL_LAUNCH: "on" };

  it("기본은 붙일 길에 걸리는 주소뿐이고 종과 궁합은 전체를 봐도 없다", () => {
    // 읽을거리 목록은 이 스위치를 `process.env` 에서 읽는다.
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
    const routed = snapshotPaths(env);
    const all = snapshotPaths(env, true);
    expect(routed).toEqual(expect.arrayContaining(["/", "/ko", "/guides", "/santong", "/birth"]));
    expect(routed.every(isRouted)).toBe(true);
    expect(all.length).toBeGreaterThan(routed.length);
    expect(all.filter((path) => /\/(bell|match|wish)(\/|$)/.test(path))).toEqual([]);
    expect([SNAPSHOT_KINDS.bell, SNAPSHOT_KINDS.pair_match]).toEqual(["never", "never"]);
  });
});

it("메모리와 코어가 허락하는 만큼만 띄운다", () => {
  expect(workerCount(4, 38e9, 14)).toBe(4);
  expect(workerCount(4, 16e9, 8)).toBe(2);
  expect(workerCount(4, 4e9, 2)).toBe(1);
});
