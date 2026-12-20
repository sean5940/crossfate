// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import type { DrawStore } from "../draw-store";
import { OMIKUJI_DAILY_LIMIT } from "../grades";
import { drawResponse, handleDrawRequest, parseDrawRequest } from "../handle-draw";
import { createMemoryDrawStore } from "../memory-draw-store";
import { drawSlipOutcome } from "../draw";
import type { RandomSource } from "../random";
import { DRAW_TOKEN_COOKIE } from "../token";

/**
 * 주어진 값을 차례로 되풀이해 내는 난수다. 운영 소스 디렉토리에 시드 난수 이름을 두지 않으려고(ADR-0069 2.3)
 * 시험 지원의 시드 난수 대신 이 파일에서 쓴다. 값은 모두 2^32 미만이라 `uniformInt` 가 버리지 않는다.
 */
function cyclingRandom(...values: number[]): RandomSource {
  let i = 0;
  return () => values[i++ % values.length] ?? 0;
}

const TOKEN_A = "a".repeat(32);
const NOW = new Date("2026-12-01T01:00:00.000Z");
const DAY = "2026-12-01";
const clock = { now: () => NOW };

const rk = (n: number): string => `rk-${String(n).padStart(16, "0")}`;

interface ReqOptions {
  body?: unknown;
  rawBody?: string;
  contentType?: string;
  cookie?: string;
  url?: string;
}

function req(options: ReqOptions = {}): Request {
  const headers: Record<string, string> = { "content-type": options.contentType ?? "application/json" };
  if (options.cookie !== undefined) headers.cookie = options.cookie;
  return new Request(options.url ?? "https://crossfate.app/api/omikuji/draws", {
    method: "POST",
    headers,
    body: options.rawBody ?? JSON.stringify(options.body ?? { requestKey: rk(1) }),
  });
}

const cookieHeader = (token: string): string => `${DRAW_TOKEN_COOKIE}=${token}`;
const valueOf = (setCookie: string | null): string => setCookie?.split(";")[0]?.split("=")[1] ?? "";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseDrawRequest", () => {
  it("본문에 requestKey 밖의 칸이 있어도 requestKey 하나만 남긴다", () => {
    expect(parseDrawRequest({ requestKey: rk(1), grade: "daeun", verseNo: 3, input: "shake" })).toEqual({
      requestKey: rk(1),
    });
  });

  it("요청 키 길이 16자와 64자는 받고 15자와 65자는 거절한다", () => {
    const of = (length: number) => parseDrawRequest({ requestKey: "k".repeat(length) });

    expect([of(16) !== null, of(64) !== null, of(15), of(65)]).toEqual([true, true, null, null]);
  });

  it("허용 밖 글자가 있거나 키가 없거나 문자열이 아니거나 본문이 배열이면 null 이다", () => {
    expect([
      parseDrawRequest({ requestKey: "k".repeat(15) + "!" }),
      parseDrawRequest({}),
      parseDrawRequest({ requestKey: 12345678901234567 }),
      parseDrawRequest([{ requestKey: rk(1) }]),
      parseDrawRequest(null),
    ]).toEqual([null, null, null, null, null]);
  });
});

describe("handleDrawRequest 요청 검사", () => {
  it("content-type 이 json 이 아니면 저장소에 쓰지 않고 415 에 쿠키가 없다", async () => {
    const store = createMemoryDrawStore();

    const result = await handleDrawRequest(req({ contentType: "text/plain" }), { store, clock });

    expect([result.status, result.body, result.setCookie]).toEqual([
      415,
      { status: "error", code: "unsupported_media_type" },
      null,
    ]);
    expect(await store.listDrawRows()).toEqual([]);
  });

  it("content-type 에 charset 이 붙어도 json 으로 받는다", async () => {
    const result = await handleDrawRequest(req({ contentType: "application/json; charset=utf-8" }), {
      store: createMemoryDrawStore(),
      clock,
    });

    expect(result.status).toBe(200);
  });

  it("깨진 JSON 과 배열 본문과 형식에 맞지 않는 요청 키는 400 이고 쿠키가 없다", async () => {
    const store = createMemoryDrawStore();
    const sent = [
      await handleDrawRequest(req({ rawBody: "{ 깨진" }), { store, clock }),
      await handleDrawRequest(req({ body: [rk(1)] }), { store, clock }),
      await handleDrawRequest(req({ body: { requestKey: "짧음" } }), { store, clock }),
    ];

    expect(sent.map((result) => [result.status, result.setCookie])).toEqual([
      [400, null],
      [400, null],
      [400, null],
    ]);
    expect(await store.listDrawRows()).toEqual([]);
  });
});

describe("handleDrawRequest 토큰과 쿠키", () => {
  it("쿠키가 없거나 꼴이 틀리면 새 토큰을 만들어 쿠키로 준다", async () => {
    const store = createMemoryDrawStore();
    const bare = await handleDrawRequest(req({ body: { requestKey: rk(1) } }), { store, clock });
    const bad = await handleDrawRequest(req({ body: { requestKey: rk(2) }, cookie: cookieHeader("XYZ") }), {
      store,
      clock,
    });

    const tokens = [valueOf(bare.setCookie), valueOf(bad.setCookie)];
    expect(tokens.every((token) => /^[0-9a-f]{32}$/.test(token))).toBe(true);
    expect(tokens[0]).not.toBe(tokens[1]);
  });

  it("발급과 소진 응답은 같은 토큰을 쿠키로 다시 쓰고 Secure 는 https 요청에만 붙인다", async () => {
    const store = createMemoryDrawStore();
    const https = await handleDrawRequest(req({ body: { requestKey: rk(1) }, cookie: cookieHeader(TOKEN_A) }), {
      store,
      clock,
    });
    const http = await handleDrawRequest(
      req({ body: { requestKey: rk(2) }, cookie: cookieHeader(TOKEN_A), url: "http://localhost:3000/api/omikuji/draws" }),
      { store, clock },
    );
    await handleDrawRequest(req({ body: { requestKey: rk(3) }, cookie: cookieHeader(TOKEN_A) }), { store, clock });
    const exhausted = await handleDrawRequest(req({ body: { requestKey: rk(4) }, cookie: cookieHeader(TOKEN_A) }), {
      store,
      clock,
    });

    expect(https.setCookie).toContain("; Secure");
    expect(http.setCookie).not.toContain("Secure");
    expect([exhausted.status, valueOf(exhausted.setCookie)]).toEqual([409, TOKEN_A]);
  });
});

describe("handleDrawRequest 발급 결과", () => {
  it("넷째 요청은 소진 409 이고 마지막 결과 경로와 남은 횟수 0 을 준다", async () => {
    const store = createMemoryDrawStore();
    for (const n of [1, 2, 3]) await handleDrawRequest(req({ body: { requestKey: rk(n) }, cookie: cookieHeader(TOKEN_A) }), { store, clock });

    const result = await handleDrawRequest(req({ body: { requestKey: rk(4) }, cookie: cookieHeader(TOKEN_A) }), { store, clock });

    expect([result.status, result.body]).toEqual([
      409,
      { status: "exhausted", kstDay: DAY, remaining: 0, lastResultPath: `/omikuji/result/${DAY}/${OMIKUJI_DAILY_LIMIT}` },
    ]);
  });

  it("같은 요청 키를 다시 보내면 replay 가 참이고 앞 발급의 회차와 남은 횟수를 그대로 준다", async () => {
    const store = createMemoryDrawStore();
    const cookie = cookieHeader(TOKEN_A);
    await handleDrawRequest(req({ body: { requestKey: rk(1) }, cookie }), { store, clock });
    await handleDrawRequest(req({ body: { requestKey: rk(2) }, cookie }), { store, clock });

    const again = await handleDrawRequest(req({ body: { requestKey: rk(1) }, cookie }), { store, clock });

    expect(again.body).toMatchObject({ status: "issued", drawIndex: 1, remaining: 1, replay: true, visit: "first" });
  });

  it("쪽지 등급·막대·시조는 본문과 상관없이 난수만으로 정해지고 응답에는 막대 번호만 싣는다", async () => {
    const store = createMemoryDrawStore();
    const extra = { requestKey: rk(1), grade: "daeun", verseNo: 0, stickNo: 1 };
    const values = [2_718_281_828, 314_159_265, 1_414_213_562];

    const result = await handleDrawRequest(req({ body: extra, cookie: cookieHeader(TOKEN_A) }), {
      store,
      clock,
      random: cyclingRandom(...values),
    });

    const expected = drawSlipOutcome(cyclingRandom(...values));
    const slip = await store.findSlipByDay(TOKEN_A, DAY, 1);
    expect([slip?.grade, slip?.stickNo, slip?.poemNo]).toEqual([expected.grade, expected.stickNo, expected.poemNo]);
    expect(await store.listDrawRows()).toEqual([]);
    expect(Object.keys(result.body).sort()).toEqual([
      "drawIndex",
      "kstDay",
      "remaining",
      "replay",
      "resultPath",
      "status",
      "stickNo",
      "visit",
    ]);
    expect(result.body).toMatchObject({ stickNo: expected.stickNo });
  });
});

describe("handleDrawRequest 저장소 실패", () => {
  it("발급이 던지면 500 이고 쿠키가 없다", async () => {
    const store = createMemoryDrawStore();
    store.failNext("issueSlip");

    const result = await handleDrawRequest(req(), { store, clock });

    expect([result.status, result.body, result.setCookie]).toEqual([500, { status: "error", code: "store_failed" }, null]);
  });

  it("방문 구분을 읽다가 던져도 500 이고 같은 요청 키로 다시 보내면 같은 행을 돌려준다", async () => {
    const store = createMemoryDrawStore();
    const cookie = cookieHeader(TOKEN_A);
    store.failNext("listTokenDraws");

    const failed = await handleDrawRequest(req({ cookie }), { store, clock });
    const retried = await handleDrawRequest(req({ cookie }), { store, clock });

    expect(failed.status).toBe(500);
    expect(retried.body).toMatchObject({ status: "issued", drawIndex: 1, replay: true });
  });
});

describe("handleDrawRequest 보관 기간 지우기", () => {
  /** 지우기 호출 인자를 기록하는 저장소다. */
  function recordingStore(failPurge = false): { store: DrawStore; cutoffs: Date[] } {
    const inner = createMemoryDrawStore();
    const cutoffs: Date[] = [];
    const store: DrawStore = {
      ...inner,
      purgeIssuedBefore: async (cutoff) => {
        cutoffs.push(cutoff);
        if (failPurge) throw new Error("지우기 실패");
        return inner.purgeIssuedBefore(cutoff);
      },
    };
    return { store, cutoffs };
  }

  it("새 발급 뒤에만 130일 전 시각으로 한 번 지우고 같은 요청 키 재요청과 소진에서는 부르지 않는다", async () => {
    const { store, cutoffs } = recordingStore();
    const cookie = cookieHeader(TOKEN_A);
    await handleDrawRequest(req({ body: { requestKey: rk(1) }, cookie }), { store, clock });
    await handleDrawRequest(req({ body: { requestKey: rk(1) }, cookie }), { store, clock });
    for (const n of [2, 3, 4]) await handleDrawRequest(req({ body: { requestKey: rk(n) }, cookie }), { store, clock });

    expect(cutoffs).toHaveLength(3);
    expect(cutoffs[0]).toEqual(new Date("2026-07-24T01:00:00.000Z"));
  });

  it("지우기가 던져도 발급 응답은 200 그대로이고 경고 로그 한 줄만 남긴다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { store } = recordingStore(true);

    const result = await handleDrawRequest(req(), { store, clock });

    expect(result.status).toBe(200);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe("발급 등급 머리글", () => {
  it("발급 응답은 저장한 행의 등급을 머리글에 싣고 같은 요청 키로 다시 받아도 같은 등급이다", async () => {
    const store = createMemoryDrawStore();
    const cookie = cookieHeader(TOKEN_A);

    const first = drawResponse(await handleDrawRequest(req({ body: { requestKey: rk(1) }, cookie }), { store, clock, random: cyclingRandom(123_456_789, 42) }));
    const again = drawResponse(await handleDrawRequest(req({ body: { requestKey: rk(1) }, cookie }), { store, clock, random: cyclingRandom(4_000_000_000, 7) }));

    const stored = (await store.findSlipByDay(TOKEN_A, DAY, 1))?.grade;
    expect(stored).toBeDefined();
    expect([first.headers.get("x-omikuji-grade"), again.headers.get("x-omikuji-grade")]).toEqual([stored, stored]);
  });

  it("소진·오류 응답에는 등급 머리글이 없다", async () => {
    const store = createMemoryDrawStore();
    const cookie = cookieHeader(TOKEN_A);
    for (const n of [1, 2, 3]) await handleDrawRequest(req({ body: { requestKey: rk(n) }, cookie }), { store, clock });

    const exhausted = drawResponse(await handleDrawRequest(req({ body: { requestKey: rk(4) }, cookie }), { store, clock }));
    const invalid = drawResponse(await handleDrawRequest(req({ contentType: "text/plain" }), { store, clock }));

    expect([exhausted.headers.get("x-omikuji-grade"), invalid.headers.get("x-omikuji-grade")]).toEqual([null, null]);
  });
});

describe("drawResponse", () => {
  it("본문을 JSON 으로 싣고 캐시 금지와 Set-Cookie 를 단다", async () => {
    const response = drawResponse({ body: { status: "error", code: "invalid_input" }, status: 400, setCookie: null });
    const withCookie = drawResponse({
      body: { status: "exhausted", kstDay: DAY, remaining: 0, lastResultPath: "/x" },
      status: 409,
      setCookie: "omikuji_token=abc; Path=/",
    });

    expect([response.status, response.headers.get("cache-control"), response.headers.get("content-type")]).toEqual([
      400,
      "no-store",
      "application/json",
    ]);
    expect(await response.json()).toEqual({ status: "error", code: "invalid_input" });
    expect([withCookie.status, response.headers.get("set-cookie"), withCookie.headers.get("set-cookie")]).toEqual([
      409,
      null,
      "omikuji_token=abc; Path=/",
    ]);
  });
});
