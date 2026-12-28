// @vitest-environment node
import { describe, expect, it } from "vitest";

import { capturingLandingDataset, htmlResponse, landingRequest, throwingLandingDataset } from "@/test-support/landing";

import { LANDING_SKIP_HEADERS } from "../decide";
import { type LandingSink, withLanding } from "../landing-fetch";
import { deviceOf, isOwnDevice, VISIT_BLOB_FIELDS } from "../visit";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1";
const PERSON = {
  "user-agent": IPHONE,
  "accept-language": "ko-KR",
  "sec-fetch-mode": "navigate",
  "sec-fetch-dest": "document",
  "cf-connecting-ip": "203.0.113.7",
  "x-forwarded-for": "203.0.113.7",
  "x-real-ip": "203.0.113.7",
  cookie: "cf_locale=ko; probe=cookie_marker_9",
};
const KT = { asn: 4766, asOrganization: "Korea Telecom", country: "KR" };
const AWS = { asn: 14618, asOrganization: "Amazon.com, Inc.", country: "US" };

/** 운영처럼 바인딩 둘을 준 채 화면 하나를 열고 적힌 줄과 응답을 돌려준다. 요청이 바로 뒤따른 것으로 친다(가르는 일은 follow.test.ts). */
async function open(
  path: string,
  options: { headers?: Record<string, string>; cf?: Record<string, unknown>; landing?: LandingSink; visit?: LandingSink; host?: string; mode?: string } = {},
) {
  const landing = capturingLandingDataset();
  const visit = capturingLandingDataset();
  const log: string[] = [];
  const marks: string[] = [];
  const waited: Promise<unknown>[] = [];
  const answer = htmlResponse({ body: "<!doctype html><p>글</p>" });
  const env = { LANDING: options.landing ?? landing, VISIT: options.visit ?? visit, LANDING_MODE: options.mode };
  const follow = { put: async () => {}, has: async (url: string) => marks.push(url) > 0 };
  const response = await withLanding<typeof env>(async () => answer, { log: (line) => log.push(line), follow, wait: async () => {} })(
    landingRequest({ url: `https://${options.host ?? "crossfate.app"}${path}`, headers: { ...PERSON, ...options.headers }, cf: options.cf ?? KT }),
    env,
    { waitUntil: (promise) => void waited.push(promise) },
  );
  await Promise.all(waited);
  return { landing: landing.points(), visit: visit.points(), log, marks, same: response === answer };
}

describe("방문 한 줄의 칸", () => {
  it("대시보드가 읽는 열두 칸의 차례를 지킨다", () => {
    expect(VISIT_BLOB_FIELDS).toEqual([
      "kind", "why", "src_class", "path_group", "locale", "path", "ref_host", "utm_source", "utm_medium", "utm_campaign", "country", "device",
    ]);
  });

  it("사람은 까닭을 비우고 출처를 착지와 같게 적는다", async () => {
    const { landing, visit, same } = await open("/en/age?utm_source=threads&utm_medium=post&utm_campaign=dec&birth=1990", {
      headers: { referer: "https://www.google.com/search?q=x" },
    });
    expect(visit).toEqual([
      {
        blobs: ["person", "", "post", "other", "en", "/en/age", "www.google.com", "threads", "post", "dec", "KR", "phone"],
        indexes: ["person"],
        doubles: [],
      },
    ]);
    expect(landing).toEqual([{ blobs: ["post", "threads", "post", "dec", "other", "en", "www.google.com"], indexes: ["post"], doubles: [] }]);
    expect(same).toBe(true);
  });

  it("숨은 봇은 까닭 하나를 적고 착지는 그대로 적는다", async () => {
    const { landing, visit } = await open("/", { cf: AWS });
    expect(visit).toEqual([
      { blobs: ["hidden_bot", "datacenter", "unknown", "home", "ko", "/", "", "", "", "", "US", "phone"], indexes: ["hidden_bot"], doubles: [] },
    ]);
    expect(landing).toHaveLength(1);
  });

  it.each([undefined, "", "Korea", "kr", 82])("나라가 두 글자가 아니면(%j) 비운다", async (country) => {
    const { visit } = await open("/", { cf: { ...KT, country } });
    expect(visit[0]?.blobs[10]).toBe("");
  });

  it.each([
    [IPHONE, "phone"],
    ["Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36", "phone"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "computer"],
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15", "computer"],
    ["Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36", "computer"],
    ["curl/8.7.1", ""],
    ["", ""],
  ])("%s 의 기기는 %j 다", (userAgent, device) => {
    expect(deviceOf(userAgent)).toBe(device);
  });
});

describe("적지 않는 값", () => {
  const FORBIDDEN = [
    "203.0.113.7", "cookie_marker_9", "cf_locale", "Mozilla", "iPhone", "Safari", "4766", "14618", "Korea Telecom", "Amazon", "secret_id_42", "1990",
  ];

  it.each([
    ["/result/secret_id_42", "/result/*"],
    ["/en/match/secret_id_42", "/en/match/*"],
    ["/invite/secret_id_42", "/invite/*"],
    ["/group/secret_id_42", "/group/*"],
    ["/bell/secret_id_42", "/bell/*"],
    ["/zh-hant/wish/secret_id_42", "/zh-hant/wish/*"],
    ["/newyear/r/secret_id_42", "/newyear/r/*"],
    ["/santong/s/secret_id_42", "/santong/s/*"],
    ["/ja/santong/result/2026-12-25/secret_id_42", "/ja/santong/result/*"],
  ])("%s 는 %s 로 적고 IP·쿠키·User-Agent·망은 표시 주소와 로그에도 없다", async (path, expected) => {
    for (const cf of [KT, AWS]) {
      const { visit, landing, log, marks } = await open(`${path}?birth=1990-01-02`, { cf });
      expect(marks).toHaveLength(cf === KT ? 1 : 0);
      expect(visit).toHaveLength(1);
      expect(visit[0]?.blobs).toHaveLength(VISIT_BLOB_FIELDS.length);
      expect(visit[0]?.blobs[5]).toBe(expected);
      const written = JSON.stringify([visit, landing, log, marks]);
      for (const word of FORBIDDEN) expect(written, word).not.toContain(word);
    }
  });
});

describe("방문을 적지 않는 요청", () => {
  it.each(LANDING_SKIP_HEADERS)("우리 점검 머리글 %s 가 있으면 둘 다 적지 않는다", async (name) => {
    const { landing, visit } = await open("/age", { headers: { [name]: "1" } });
    expect(landing).toEqual([]);
    expect(visit).toEqual([]);
  });

  it.each([
    ["이름을 밝힌 봇", { headers: { "user-agent": "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)" } }],
    ["우리 화면 안에서 옮긴 요청", { headers: { referer: "https://crossfate.app/" } }],
    ["운영이 아닌 주소", { host: "crossfate-preview.example.workers.dev" }],
    ["기록을 끈 때", { mode: "off" }],
  ])("%s", async (_name, options) => {
    const { landing, visit, log } = await open("/age", options);
    expect(landing).toEqual([]);
    expect(visit).toEqual([]);
    expect(log).toEqual([]);
  });

  it("시험용 capture 모드는 착지 줄만 로그로 낸다", async () => {
    const { visit, log } = await open("/age", { mode: "capture" });
    expect(visit).toEqual([]);
    expect(log).toHaveLength(1);
  });

  it("운영자 기기는 방문만 빼고 착지는 그대로 적는다", async () => {
    const { landing, visit } = await open("/age", { headers: { cookie: "cf_locale=ko; visit_mine=1; _ga=1" } });
    expect(landing).toHaveLength(1);
    expect(visit).toEqual([]);
  });

  it("쿠키는 이름과 값이 똑같을 때만 운영자 기기로 본다", () => {
    expect(isOwnDevice("visit_mine=1")).toBe(true);
    expect(isOwnDevice("a=1; visit_mine=1")).toBe(true);
    for (const cookie of [null, "", "visit_mine=0", "visit_mine=", "not_visit_mine=1", "visit_mine=11", "a=visit_mine=1"]) {
      expect(isOwnDevice(cookie), String(cookie)).toBe(false);
    }
  });
});

describe("기록이 실패할 때", () => {
  it("방문 쓰기가 던져도 응답과 착지는 그대로다", async () => {
    const { landing, same, log } = await open("/age", { visit: throwingLandingDataset() });
    expect(same).toBe(true);
    expect(landing).toHaveLength(1);
    expect(log).toEqual(["visit_write_failed"]);
  });

  it("착지 쓰기가 던져도 방문은 적는다", async () => {
    const { visit, same, log } = await open("/age", { landing: throwingLandingDataset() });
    expect(same).toBe(true);
    expect(visit).toHaveLength(1);
    expect(log).toEqual(["landing_write_failed"]);
  });

  it("한쪽 바인딩이 없으면 있는 쪽만 적는다", async () => {
    const answer = htmlResponse();
    const request = () => landingRequest({ url: "https://crossfate.app/age", headers: PERSON, cf: KT });
    const only = capturingLandingDataset();
    const wrapped = withLanding<{ LANDING?: LandingSink; VISIT?: LandingSink }>(async () => answer);
    const ctx = { waitUntil: () => {} };

    expect(await wrapped(request(), {}, ctx)).toBe(answer);
    await wrapped(request(), { LANDING: only }, ctx);
    expect(only.points().map((point) => point.blobs.length)).toEqual([7]);
    await wrapped(request(), { VISIT: only }, ctx);
    expect(only.points().map((point) => point.blobs.length)).toEqual([7, 12]);
  });
});
