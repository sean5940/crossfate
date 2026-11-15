// @vitest-environment node
/**
 * 착지 기록 인수 시험이다(TC-epic-20261115-2-008·009·010, ADR-0034 2.2·2.3).
 * Worker 감싸개 `withLanding`·`recordLanding`·판정 `landingDecision` 을 대역 처리기와 데이터셋으로 프로세스 안에서 부른다.
 * `worker.ts` 는 빌드된 `.open-next` 를 import 해야 해서 시험이 부르지 않는다.
 */
import { describe, expect, it, vi } from "vitest";

import { ANALYTICS_CONSENT_COOKIE } from "@/lib/analytics/consent";
import { LANDING_BLOB_FIELDS, landingPointFor, toDataPoint } from "@/lib/traffic/landing-classify";
import { LANDING_SKIP_HEADERS, landingDecision } from "@/server/landing/decide";
import { type FetchHandler, type LandingSink, recordLanding, withLanding } from "@/server/landing/landing-fetch";
import { capturingLandingDataset, htmlResponse, landingRequest, throwingLandingDataset } from "@/test-support/landing";

// 모노레포 루트에는 server-only 가 없어 원문 형 줄만으로는 풀리지 않는다(docs/conventions.md 5번 섹션).
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const PROD_HOST = "crossfate.app";
const UA_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const UA_KAKAO_INAPP = `${UA_IPHONE} KAKAOTALK 10.8.0`;
const UA_GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const GOOGLE_REFERER = "https://www.google.com/";
const SMOKE_RUN_ID = "smoke-20261115T000000Z-a1b2c3";

const isLandingHost = (host: string) => host === PROD_HOST;

type Env = { LANDING?: LandingSink; LANDING_MODE?: string };

/** 부를 때마다 `make()` 로 응답을 새로 만들고 받은 요청과 낸 응답을 기록하는 안쪽 처리기 대역이다. */
function stubInner(make: () => Response) {
  const received: Request[] = [];
  const produced: Response[] = [];
  const handler: FetchHandler<Env> = async (request) => {
    received.push(request);
    const response = make();
    produced.push(response);
    return response;
  };
  return { handler, received, produced };
}

/** `waitUntil` 로 넘어온 약속을 기록하는 실행 문맥 대역이다. */
function recordingCtx() {
  const waited: Promise<unknown>[] = [];
  return { ctx: { waitUntil: (promise: Promise<unknown>) => void waited.push(promise) }, waited };
}

function defaultRequest(options: { headers?: Record<string, string>; url?: string; method?: string; cf?: Record<string, unknown> } = {}) {
  return landingRequest({
    url: options.url ?? `https://${PROD_HOST}/type/x`,
    method: options.method,
    headers: { referer: GOOGLE_REFERER, "user-agent": UA_IPHONE, ...options.headers },
    cf: options.cf,
  });
}

/** 같은 요청·응답으로 감싼 처리기를 한 번 부르고 늘어난 점 수와 돌려준 응답이 안쪽 응답과 같은 객체인지 본다. */
async function callWrapped(
  dataset: ReturnType<typeof capturingLandingDataset>,
  request: Request,
  make: () => Response,
) {
  const { handler, produced } = stubInner(make);
  const log: string[] = [];
  const wrapped = withLanding(handler, { dataset, mode: "prod", isLandingHost, log: (line) => log.push(line) });
  const before = dataset.points().length;
  const returned = await wrapped(request, {}, recordingCtx().ctx);
  return {
    added: dataset.points().length - before,
    sameResponse: produced.length === 1 && returned === produced[0],
    produced: produced[0] as Response,
  };
}

function decisionOf(request: Request, response: Response) {
  return landingDecision(request, response, { checkHost: true, isLandingHost });
}

function reasonOf(decision: ReturnType<typeof landingDecision>): string | undefined {
  return decision.record === false ? decision.reason : undefined;
}

interface SkipCase {
  label: string;
  reasons: string[];
  build(): { request: Request; make(): Response };
}

const html = (status = 200) => () => htmlResponse({ status });
const typed = (contentType: string) => () => htmlResponse({ contentType });

const SKIP_GROUPS: Record<string, SkipCase[]> = {
  "(가) Referer 가 우리 사이트면": [
    {
      label: "Referer https://crossfate.app/",
      reasons: ["internal_referer"],
      build: () => ({ request: defaultRequest({ headers: { referer: "https://crossfate.app/" } }), make: html() }),
    },
    {
      label: "Referer https://www.crossfate.app/birth",
      reasons: ["internal_referer"],
      build: () => ({ request: defaultRequest({ headers: { referer: "https://www.crossfate.app/birth" } }), make: html() }),
    },
  ],
  "(나) 응답이 실패면": [
    { label: "응답 404 HTML", reasons: ["status"], build: () => ({ request: defaultRequest(), make: html(404) }) },
  ],
  "(다) 문서가 아니면": [
    {
      label: "/_next/static/chunks/app.js (application/javascript)",
      reasons: ["not_html", "rsc"],
      build: () => ({
        request: defaultRequest({ url: `https://${PROD_HOST}/_next/static/chunks/app.js` }),
        make: typed("application/javascript"),
      }),
    },
    {
      label: "/og/result.png (image/png)",
      reasons: ["not_html", "rsc"],
      build: () => ({ request: defaultRequest({ url: `https://${PROD_HOST}/og/result.png` }), make: typed("image/png") }),
    },
    {
      label: "/api/health (application/json)",
      reasons: ["not_html", "rsc"],
      build: () => ({ request: defaultRequest({ url: `https://${PROD_HOST}/api/health` }), make: typed("application/json") }),
    },
    {
      label: "/api/health (text/html)",
      reasons: ["not_html", "rsc"],
      build: () => ({ request: defaultRequest({ url: `https://${PROD_HOST}/api/health` }), make: html() }),
    },
    {
      label: "요청 헤더 rsc: 1, 응답 text/x-component",
      reasons: ["not_html", "rsc"],
      build: () => ({ request: defaultRequest({ headers: { rsc: "1" } }), make: typed("text/x-component") }),
    },
    {
      label: "요청 헤더 rsc: 1, 응답 text/html",
      reasons: ["not_html", "rsc"],
      build: () => ({ request: defaultRequest({ headers: { rsc: "1" } }), make: html() }),
    },
    {
      label: "요청 헤더 next-router-prefetch: 1, 응답 text/html",
      reasons: ["not_html", "rsc"],
      build: () => ({ request: defaultRequest({ headers: { "next-router-prefetch": "1" } }), make: html() }),
    },
    {
      label: "쿼리 ?_rsc=abc, 응답 text/html",
      reasons: ["not_html", "rsc"],
      build: () => ({ request: defaultRequest({ url: `https://${PROD_HOST}/type/x?_rsc=abc` }), make: html() }),
    },
  ],
  "(라) GET 이 아니면": [
    {
      label: "POST (응답 200 HTML)",
      reasons: ["method"],
      build: () => ({ request: defaultRequest({ method: "POST" }), make: html() }),
    },
    {
      label: "HEAD",
      reasons: ["method"],
      build: () => ({ request: defaultRequest({ method: "HEAD" }), make: html() }),
    },
  ],
  "(마) 확인된 봇이면": [
    {
      label: "User-Agent Googlebot/2.1",
      reasons: ["bot"],
      build: () => ({ request: defaultRequest({ headers: { "user-agent": UA_GOOGLEBOT } }), make: html() }),
    },
    {
      label: "cf.botManagement.verifiedBot true",
      reasons: ["bot"],
      build: () => ({ request: defaultRequest({ cf: { botManagement: { verifiedBot: true } } }), make: html() }),
    },
    {
      label: "cf.verifiedBotCategory Search Engine Crawler",
      reasons: ["bot"],
      build: () => ({ request: defaultRequest({ cf: { verifiedBotCategory: "Search Engine Crawler" } }), make: html() }),
    },
  ],
  "(바) 연기 테스트 표지가 있으면": [
    {
      label: "헤더 x-crossfate-smoke: 1",
      reasons: ["smoke"],
      build: () => ({ request: defaultRequest({ headers: { "x-crossfate-smoke": "1" } }), make: html() }),
    },
    {
      label: `헤더 x-crossfate-smoke-run: ${SMOKE_RUN_ID}`,
      reasons: ["smoke"],
      build: () => ({ request: defaultRequest({ headers: { "x-crossfate-smoke-run": SMOKE_RUN_ID } }), make: html() }),
    },
  ],
  "(사) 운영 호스트가 아니면": [
    {
      label: "호스트 crossfate-preview.example.workers.dev",
      reasons: ["host"],
      build: () => ({
        request: defaultRequest({ url: "https://crossfate-preview.example.workers.dev/type/x" }),
        make: html(),
      }),
    },
  ],
};

const WRITE_CASES = [
  {
    label: "(A) 기본 요청(쿠키 없음)",
    request: () => defaultRequest(),
    blobs: ["search_google", "", "", "", "type", "ko", "www.google.com"],
  },
  {
    label: "(B) 기본 요청 + 동의 허용 쿠키",
    request: () => defaultRequest({ headers: { cookie: `${ANALYTICS_CONSENT_COOKIE}=granted` } }),
    blobs: ["search_google", "", "", "", "type", "ko", "www.google.com"],
  },
  {
    label: "(C) 기본 요청 + 동의 거절 쿠키",
    request: () => defaultRequest({ headers: { cookie: `${ANALYTICS_CONSENT_COOKIE}=denied` } }),
    blobs: ["search_google", "", "", "", "type", "ko", "www.google.com"],
  },
  {
    label: "(D) Referer 없음 + 카카오톡 인앱 User-Agent",
    request: () =>
      landingRequest({ url: `https://${PROD_HOST}/type/x`, headers: { "user-agent": UA_KAKAO_INAPP } }),
    blobs: ["unknown", "", "", "", "type", "ko", ""],
  },
];

function expectSkipHeaders() {
  expect([...LANDING_SKIP_HEADERS]).toEqual(["x-crossfate-smoke", "x-crossfate-smoke-run"]);
}

describe("TC-epic-20261115-2-008 착지 판정", () => {
  it("TC-epic-20261115-2-008 외부에서 온 문서 요청 네 경우는 쿠키와 상관없이 각각 착지 한 건이 쓰이고 칸 값이 맞다", async () => {
    expectSkipHeaders();
    const ds = capturingLandingDataset();

    for (const writeCase of WRITE_CASES) {
      const request = writeCase.request();
      const { added, sameResponse, produced } = await callWrapped(ds, request, () => htmlResponse({ status: 200 }));
      expect(added, `${writeCase.label} 쓰인 수`).toBe(1);
      expect(sameResponse, `${writeCase.label} 같은 응답 객체`).toBe(true);
      expect(ds.points().at(-1)?.blobs, `${writeCase.label} blobs`).toEqual(writeCase.blobs);
      expect(decisionOf(writeCase.request(), produced), `${writeCase.label} 판정`).toEqual({ record: true });
    }
    expect(ds.points()).toHaveLength(4);
  });

  for (const [group, cases] of Object.entries(SKIP_GROUPS)) {
    it(`TC-epic-20261115-2-008 ${group} 착지가 쓰이지 않고 까닭이 판정에 남는다`, async () => {
      expectSkipHeaders();
      const ds = capturingLandingDataset();

      for (const skipCase of cases) {
        const { request, make } = skipCase.build();
        const { added, sameResponse, produced } = await callWrapped(ds, request, make);
        expect(added, `${skipCase.label} 쓰인 수`).toBe(0);
        expect(sameResponse, `${skipCase.label} 같은 응답 객체`).toBe(true);
        const decision = decisionOf(skipCase.build().request, produced);
        expect(decision.record, `${skipCase.label} record`).toBe(false);
        expect(skipCase.reasons, `${skipCase.label} 까닭 ${String(reasonOf(decision))}`).toContain(reasonOf(decision));
      }
      expect(ds.points()).toHaveLength(0);
    });
  }

  it("TC-epic-20261115-2-008 쓰여야 할 네 경우와 쓰이지 않아야 할 경우를 한 데이터셋에 모두 부르면 쓰인 수가 4 다", async () => {
    expectSkipHeaders();
    const ds = capturingLandingDataset();

    for (const writeCase of WRITE_CASES) {
      await callWrapped(ds, writeCase.request(), () => htmlResponse({ status: 200 }));
    }
    for (const cases of Object.values(SKIP_GROUPS)) {
      for (const skipCase of cases) {
        const { request, make } = skipCase.build();
        const { sameResponse } = await callWrapped(ds, request, make);
        expect(sameResponse, `${skipCase.label} 같은 응답 객체`).toBe(true);
      }
    }

    expect(ds.points()).toHaveLength(4);
  });
});

describe("TC-epic-20261115-2-009 착지 데이터 포인트 칸", () => {
  const FORBIDDEN = ["203.0.113.7", "cookie_marker_9", "ProbeAgent", "probe_id_42"];
  const PROBE_URL = `https://${PROD_HOST}/result/probe_id_42`;
  const SEVEN_FIELDS = ["src_class", "utm_source", "utm_medium", "utm_campaign", "path_group", "locale", "ref_host"];

  const probeRequest = () =>
    landingRequest({
      url: PROBE_URL,
      headers: {
        "cf-connecting-ip": "203.0.113.7",
        "x-forwarded-for": "203.0.113.7",
        "x-real-ip": "203.0.113.7",
        cookie: "probe=cookie_marker_9",
        "user-agent": "ProbeAgent/9.1",
        referer: "https://disquiet.io/",
      },
    });

  const expectNoForbidden = (text: string, where: string) => {
    for (const word of FORBIDDEN) expect(text.includes(word), `${where} 에 ${word}`).toBe(false);
  };

  async function runProbe(options: { mode: "prod" | "capture"; dataset: LandingSink | null }) {
    const log: string[] = [];
    const { handler } = stubInner(() => htmlResponse({ status: 200 }));
    const wrapped = withLanding(handler, { dataset: options.dataset, mode: options.mode, isLandingHost, log: (line) => log.push(line) });
    await wrapped(probeRequest(), {}, recordingCtx().ctx);
    return log;
  }

  it("TC-epic-20261115-2-009 운영 모드로 탐침 요청을 부르면 일곱 칸 데이터 포인트 하나만 쓰이고 IP·쿠키·User-Agent·경로 아이디가 없다", async () => {
    expect([...LANDING_BLOB_FIELDS]).toEqual(SEVEN_FIELDS);
    const ds = capturingLandingDataset();

    const log = await runProbe({ mode: "prod", dataset: ds });

    const points = ds.points();
    expect(points).toHaveLength(1);
    const point = points[0];
    expect(point?.blobs).toHaveLength(7);
    expect(point?.blobs).toEqual(["referral", "", "", "", "result", "ko", "disquiet.io"]);
    expect(point?.indexes).toEqual(["referral"]);
    expect(point?.doubles).toEqual([]);
    expect(Object.keys(point ?? {}).sort()).toEqual(["blobs", "doubles", "indexes"]);
    expectNoForbidden(JSON.stringify(point), "데이터 포인트");
    expectNoForbidden(log.join("\n"), "운영 실행 로그");
  });

  it("TC-epic-20261115-2-009 캡처 모드로 탐침 요청을 부르면 landing_point 줄 하나에 일곱 칸 JSON 만 남고 금지 문자열이 없다", async () => {
    expect([...LANDING_BLOB_FIELDS]).toEqual(SEVEN_FIELDS);

    const log = await runProbe({ mode: "capture", dataset: null });

    const lines = log.filter((line) => line.startsWith("landing_point "));
    expect(lines).toHaveLength(1);
    const parsed = JSON.parse((lines[0] ?? "").slice("landing_point ".length)) as Record<string, unknown>;
    expect(Object.keys(parsed).sort()).toEqual([...SEVEN_FIELDS].sort());
    expectNoForbidden(log.join("\n"), "캡처 실행 로그");
  });

  it("TC-epic-20261115-2-009 landingPointFor 는 일곱 칸 이름만 내고 toDataPoint 가 운영 모드로 쓰인 데이터 포인트와 깊게 같다", async () => {
    expect([...LANDING_BLOB_FIELDS]).toEqual(SEVEN_FIELDS);
    const ds = capturingLandingDataset();
    await runProbe({ mode: "prod", dataset: ds });

    const point = landingPointFor(new URL(PROBE_URL), "https://disquiet.io/");

    // 원문은 키 이름 일곱이 같은지만 요구한다. 칸 순서는 toDataPoint 의 blobs 단언이 본다.
    expect(Object.keys(point).sort()).toEqual([...LANDING_BLOB_FIELDS].sort());
    expect(ds.points()).toHaveLength(1);
    expect(toDataPoint(point)).toEqual(ds.points()[0]);
    expectNoForbidden(JSON.stringify(point), "landingPointFor 결과");
    expectNoForbidden(JSON.stringify(toDataPoint(point)), "toDataPoint 결과");
  });
});

describe("TC-epic-20261115-2-010 착지 쓰기 실패", () => {
  const BODY = "<!doctype html><html><body><main><h1>유형</h1></main></body></html>";

  /** 던지는 데이터셋을 감싸 `writeDataPoint` 가 불린 수를 센다. */
  function countingThrower() {
    const inner = throwingLandingDataset();
    const counter = { calls: 0 };
    const sink: LandingSink = {
      writeDataPoint(point) {
        counter.calls += 1;
        inner.writeDataPoint(point);
      },
    };
    return { sink, counter };
  }

  const readPage = async (response: Response) => ({
    status: response.status,
    contentType: response.headers.get("content-type"),
    text: await response.text(),
  });

  const failedLines = (log: string[]) => log.filter((line) => line.includes("landing_write_failed"));
  const expectNoRequestValue = (log: string[]) => {
    for (const word of ["www.google.com", "/type/x", "iPhone"]) {
      expect(
        log.some((line) => line.includes(word)),
        `로그에 ${word}`,
      ).toBe(false);
    }
  };

  it("TC-epic-20261115-2-010 쓰기가 던져도 감싼 처리기는 reject 하지 않고 성공할 때와 같은 응답을 같은 객체로 돌려준다", async () => {
    const okInner = stubInner(() => htmlResponse({ status: 200, body: BODY }));
    const okWrapped = withLanding(okInner.handler, {
      dataset: capturingLandingDataset(),
      mode: "prod",
      isLandingHost,
      log: () => {},
    });
    const okPage = await readPage(await okWrapped(defaultRequest(), {}, recordingCtx().ctx));

    const { sink, counter } = countingThrower();
    const log: string[] = [];
    const failInner = stubInner(() => htmlResponse({ status: 200, body: BODY }));
    const failWrapped = withLanding(failInner.handler, {
      dataset: sink,
      mode: "prod",
      isLandingHost,
      log: (line) => log.push(line),
    });
    const returned = await failWrapped(defaultRequest(), {}, recordingCtx().ctx);

    expect(returned).toBe(failInner.produced[0]);
    expect(await readPage(returned)).toEqual(okPage);
    expect(okPage.status).toBe(200);
    expect(counter.calls).toBe(1);
    expect(failedLines(log)).toHaveLength(1);
    expectNoRequestValue(log);
  });

  it("TC-epic-20261115-2-010 recordLanding 을 직접 불러도 던지지 않고 undefined 를 내며 실패 줄 하나만 남긴다", () => {
    const { sink, counter } = countingThrower();
    const log: string[] = [];
    let result: unknown = "호출 전";

    expect(() => {
      result = recordLanding(defaultRequest(), htmlResponse(), {
        dataset: sink,
        mode: "prod",
        isLandingHost,
        log: (line) => log.push(line),
      });
    }).not.toThrow();

    expect(counter.calls).toBe(1);
    expect(result).toBeUndefined();
    expect(failedLines(log)).toHaveLength(1);
    expectNoRequestValue(log);
  });
});
