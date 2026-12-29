// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import type { NewyearFormInput } from "@/server/newyear/input";
import { capturingLandingDataset, throwingLandingDataset } from "@/test-support/landing";

import { LANDING_SKIP_HEADERS } from "../decide";
import { notePayRefused } from "../deed";
import type { LandingSink } from "../landing-fetch";
import { VISIT_BLOB_FIELDS } from "../visit";

const given = vi.hoisted(() => ({ headers: {} as Record<string, string>, context: null as unknown }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(given.headers) }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => {
    if (given.context === null) throw new Error("Worker 밖");
    return given.context;
  },
}));

const AD = "https://crossfate.app/newyear?utm_source=naver&utm_medium=cpc&utm_campaign=newyear";
const PERSON = {
  "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1",
  "cf-connecting-ip": "203.0.113.7",
  cookie: "cf_locale=ko; probe=cookie_marker_9",
};
const KT = { asn: 4766, asOrganization: "Korea Telecom", country: "KR" };
const INPUT: NewyearFormInput = { mode: "date", calendar: "solar", year: "1987", month: "3", day: "29", leap: false };

/** 운영 Worker 안에서 「결과 보기」 를 누른 것처럼 서버 액션을 부른다. */
async function press(
  headers: Record<string, string>,
  { input = INPUT, env = {}, cf = KT }: { input?: NewyearFormInput; env?: Record<string, unknown>; cf?: Record<string, unknown> } = {},
) {
  const visit = capturingLandingDataset();
  given.headers = { ...PERSON, ...headers };
  given.context = { env: { VISIT: visit, ...env }, cf };
  const result = await submitNewyearInput("ko", input);
  return { ok: result.ok, points: visit.points() };
}

beforeEach(() => {
  given.context = null;
});

describe("신년 운세를 본 횟수", () => {
  it("광고로 연 화면에서 누르면 광고 표지와 함께 한 줄 적는다", async () => {
    const { ok, points } = await press({ referer: AD });
    expect(ok).toBe(true);
    expect(points).toEqual([
      {
        blobs: ["deed", "newyear_result", "unknown", "other", "ko", "/newyear", "", "naver", "cpc", "newyear", "KR", "phone"],
        indexes: ["deed"],
        doubles: [],
      },
    ]);
    expect(points[0]?.blobs).toHaveLength(VISIT_BLOB_FIELDS.length);
  });

  it.each([
    ["https://crossfate.app/ko/newyear", "ko", "/ko/newyear"],
    ["https://crossfate.app/en/newyear", "en", "/en/newyear"],
    ["https://crossfate.app/newyear/tojeong", "ko", "/newyear/tojeong"],
  ])("%s 에서 눌러도 센다", async (referer, locale, path) => {
    const { points } = await press({ referer });
    expect(points.map(({ blobs }) => [blobs[4], blobs[5]])).toEqual([[locale, path]]);
  });

  it("넣은 생일, IP, 쿠키, User-Agent, 망은 적지 않는다", async () => {
    const written = JSON.stringify((await press({ referer: `${AD}&birth=1987-03-29` })).points);
    for (const word of ["1987", "solar", "203.0.113.7", "cookie_marker_9", "Mozilla", "iPhone", "4766", "Korea Telecom"]) {
      expect(written, word).not.toContain(word);
    }
  });
});

describe("세지 않는 것", () => {
  it("결과 화면이 같은 입력으로 다시 셈한 것", async () => {
    expect(await press({ referer: "https://crossfate.app/newyear/me" })).toEqual({ ok: true, points: [] });
    expect(await press({ referer: "https://crossfate.app/en/newyear/me" })).toEqual({ ok: true, points: [] });
  });

  it("틀린 생일이라 결과가 나오지 않은 것", async () => {
    expect(await press({ referer: AD }, { input: { ...INPUT, month: "13" } })).toEqual({ ok: false, points: [] });
  });

  it.each<[string, Record<string, string>]>([
    ["누른 화면을 모를 때", {}],
    ["주소로 읽을 수 없을 때", { referer: "about:client" }],
    ["시험 서버", { referer: "https://crossfate-preview.example.workers.dev/newyear" }],
    ["운영자 기기", { referer: AD, cookie: "visit_mine=1" }],
    ["이름을 밝힌 봇", { referer: AD, "user-agent": "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)" }],
    ...LANDING_SKIP_HEADERS.map((name): [string, Record<string, string>] => [`우리 점검(${name})`, { referer: AD, [name]: "1" }]),
  ])("%s", async (_name, headers) => {
    expect(await press(headers)).toEqual({ ok: true, points: [] });
  });

  it("Cloudflare 가 확인한 봇과 서버를 빌려 쓰는 망", async () => {
    for (const cf of [{ ...KT, verifiedBotCategory: "Search Engine Crawler" }, { asn: 14618, asOrganization: "Amazon.com, Inc.", country: "US" }]) {
      expect(await press({ referer: AD }, { cf })).toEqual({ ok: true, points: [] });
    }
  });

  it("기록을 끈 때", async () => {
    expect(await press({ referer: AD }, { env: { LANDING_MODE: "off" } })).toEqual({ ok: true, points: [] });
  });
});

describe("막힌 결제", () => {
  /** 운영 Worker 가 포트원의 웹훅을 받은 때처럼 부른다. */
  function refuse(env: Record<string, unknown> = {}) {
    const visit = capturingLandingDataset();
    given.headers = { "user-agent": "PortOne", "cf-connecting-ip": "203.0.113.7" };
    given.context = { env: { VISIT: visit, ...env }, cf: { country: "KR" } };
    notePayRefused("luck-deep", "00HH");
    return visit.points();
  }

  it("무엇을 사다 어느 코드로 막혔는지만 한 줄 적는다", () => {
    expect(refuse()).toEqual([
      { blobs: ["deed", "pay_refused", "", "", "", "/pay/luck-deep/00HH", "", "", "", "", "", ""], indexes: ["deed"], doubles: [] },
    ]);
  });

  it("기록을 껐거나 적을 곳이 없으면 적지 않고 던지지 않는다", () => {
    expect(refuse({ LANDING_MODE: "off" })).toEqual([]);
    expect(refuse({ VISIT: undefined })).toEqual([]);
    expect(refuse({ VISIT: throwingLandingDataset() })).toEqual([]);
    given.context = null;
    expect(() => notePayRefused("luck-deep", "00HH")).not.toThrow();
  });
});

describe("셀 수 없어도 결과는 그대로다", () => {
  it.each<[string, LandingSink | undefined]>([
    ["바인딩이 없을 때", undefined],
    ["쓰기가 던질 때", throwingLandingDataset()],
  ])("%s", async (_name, VISIT) => {
    expect((await press({ referer: AD }, { env: { VISIT } })).ok).toBe(true);
  });

  it("Worker 밖일 때", async () => {
    given.headers = { referer: AD };
    expect((await submitNewyearInput("ko", INPUT)).ok).toBe(true);
  });
});
