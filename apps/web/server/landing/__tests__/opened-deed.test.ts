// @vitest-environment node
/** 우리 화면에서 눌러 띠 하나의 운세를 연 횟수를 세는지 본다. */
import { describe, expect, it } from "vitest";

import { capturingLandingDataset, htmlResponse, landingRequest, throwingLandingDataset } from "@/test-support/landing";

import { LANDING_SKIP_HEADERS } from "../decide";
import { type LandingSink, withLanding } from "../landing-fetch";

const HOST = "https://crossfate.app";
const AD = `${HOST}/newyear/ddi?utm_source=naver&utm_medium=cpc&utm_campaign=ddi`;
const PERSON = {
  "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1",
  "accept-language": "ko-KR",
};
const KT = { asn: 4766, asOrganization: "Korea Telecom", country: "KR" };
const AWS = { asn: 14618, asOrganization: "Amazon.com, Inc.", country: "US" };
const MOVE = { rsc: "1", referer: AD };
const CLICK = { "sec-fetch-site": "same-origin", "sec-fetch-mode": "navigate", "sec-fetch-dest": "document", referer: AD };

type Env = { LANDING?: LandingSink; VISIT?: LandingSink; LANDING_MODE?: string };
interface Ask {
  path?: string;
  host?: string;
  method?: string;
  cf?: Record<string, unknown>;
  env?: Env;
  status?: number;
}

/** 운영 Worker 에 요청 하나를 보내고 적힌 방문 줄을 낸다. */
async function ask(headers: Record<string, string>, { path = "/newyear/ddi/dragon", host = HOST, method, cf = KT, env, status }: Ask = {}) {
  const visit = capturingLandingDataset();
  const log: string[] = [];
  const answer = htmlResponse({ status });
  const handler = withLanding<Env>(async () => answer, { log: (line) => log.push(line), follow: null });
  const request = landingRequest({ url: `${host}${path}`, method, headers: { ...PERSON, ...headers }, cf });
  const response = await handler(request, { VISIT: visit, ...env }, { waitUntil: () => {} });
  return { same: response === answer, log, lines: visit.points().map(({ blobs }) => blobs) };
}

const LINE = ["deed", "ddi_read", "unknown", "other", "ko", "/newyear/ddi", "", "naver", "cpc", "ddi", "KR", "phone"];

describe("띠 하나의 운세를 연 횟수", () => {
  it.each([
    ["화면 안에서 옮겨 갈 때", MOVE],
    ["스크립트가 붙기 전에 눌러 통째로 열 때", CLICK],
  ])("%s 누른 화면의 광고 표지와 함께 한 줄 적는다", async (_name, headers) => {
    expect(await ask(headers)).toEqual({ same: true, log: [], lines: [LINE] });
  });

  it.each([
    ["다른 띠에서", `${HOST}/newyear/ddi/rat`, "/newyear/ddi/dragon", "ko", "/newyear/ddi/rat"],
    ["신년 운세에서", `${HOST}/newyear`, "/newyear/ddi/dragon", "ko", "/newyear"],
    ["영어 화면에서", `${HOST}/en/newyear/ddi`, "/en/newyear/ddi/dragon", "en", "/en/newyear/ddi"],
  ])("%s 눌러도 센다", async (_name, referer, path, locale, from) => {
    const { lines } = await ask({ rsc: "1", referer }, { path });
    expect(lines.map((line) => [line[1], line[4], line[5]])).toEqual([["ddi_read", locale, from]]);
  });

  it("어느 띠를 골랐는지는 적지 않는다", async () => {
    expect(JSON.stringify((await ask(MOVE)).lines)).not.toContain("dragon");
  });
});

describe("세지 않는 것", () => {
  it.each<[string, Record<string, string>, Ask]>([
    ["미리 받기", { ...MOVE, "next-router-prefetch": "1" }, {}],
    ["띠를 고르는 화면", { rsc: "1", referer: `${HOST}/newyear` }, { path: "/newyear/ddi" }],
    ["띠별 화면 아래의 그림", CLICK, { path: "/newyear/ddi/dragon/opengraph-image" }],
    ["같은 띠를 다시 받은 것", { rsc: "1", referer: `${HOST}/newyear/ddi/dragon?utm_medium=cpc` }, {}],
    ["언어만 바꾼 것", { rsc: "1", referer: `${HOST}/newyear/ddi/dragon` }, { path: "/en/newyear/ddi/dragon" }],
    ["누른 화면을 모르는 것", { rsc: "1" }, {}],
    ["다른 사이트에서 누른 것", { rsc: "1", referer: "https://example.com/newyear/ddi" }, {}],
    ["앞 주소만 우리 것으로 꾸민 도구", { referer: AD }, {}],
    ["크롬인 척하는 도구", { ...CLICK, "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" }, {}],
    ["서버를 빌려 쓰는 망에서 통째로 연 것", CLICK, { cf: AWS }],
    ["서버를 빌려 쓰는 망의 자동 브라우저가 누른 것", MOVE, { cf: AWS }],
    ["브라우저가 아닌 프로그램", { ...MOVE, "user-agent": "curl/8.7.1" }, {}],
    ["GET 이 아닌 것", MOVE, { method: "POST" }],
    ["없는 화면", MOVE, { status: 404 }],
    ["시험 서버", { rsc: "1", referer: "https://crossfate-preview.example.workers.dev/newyear/ddi" }, { host: "https://crossfate-preview.example.workers.dev" }],
    ["운영자 기기", { ...MOVE, cookie: "visit_mine=1" }, {}],
    ["이름을 밝힌 봇", { ...MOVE, "user-agent": "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)" }, {}],
    ["Cloudflare 가 확인한 봇", MOVE, { cf: { ...KT, verifiedBotCategory: "Search Engine Crawler" } }],
    ["기록을 끈 때", MOVE, { env: { LANDING_MODE: "off" } }],
    ["시험용 capture 모드", MOVE, { env: { LANDING_MODE: "capture" } }],
    ...LANDING_SKIP_HEADERS.map((name): [string, Record<string, string>, Ask] => [`우리 점검(${name})`, { ...MOVE, [name]: "1" }, {}]),
  ])("%s", async (_name, headers, options) => {
    const { same, lines } = await ask(headers, options);
    expect(same).toBe(true);
    expect(lines.filter(([kind]) => kind === "deed")).toEqual([]);
  });
});

describe("셀 수 없어도 화면은 그대로 나간다", () => {
  it("쓰기가 던지면 로그만 남긴다", async () => {
    expect(await ask(MOVE, { env: { VISIT: throwingLandingDataset() } })).toEqual({ same: true, log: ["visit_write_failed"], lines: [] });
  });

  it("앞 주소를 읽을 수 없으면 세지 않는다", async () => {
    for (const referer of ["about:client", "https://", "/newyear/ddi"]) {
      expect(await ask({ rsc: "1", referer }), referer).toEqual({ same: true, log: [], lines: [] });
    }
  });
});
