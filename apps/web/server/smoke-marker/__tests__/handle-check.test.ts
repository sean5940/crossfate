// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SMOKE_RUN_HEADER, SMOKE_TOKEN_HEADER } from "../marker";
import {
  handleSmokeMarkerCheck,
  SMOKE_MARKER_CHECK_MAX_IDS,
  type SmokeMarkerCheckDeps,
} from "../handle-check";

// 시험용으로 지어낸 값이다. 운영 시크릿이 아니다.
const SECRET = "test-only-secret-0123456789abcdef"; // 32자
const SECRET_31 = SECRET.slice(0, 31);
const RUN_A = "smoke-20261114T120000Z-a1b2c3";

interface RequestOptions {
  token?: string | null;
  runId?: string | null;
  contentType?: string | null;
  body?: string;
}

function checkRequest(options: RequestOptions = {}): Request {
  const { token = SECRET, runId = RUN_A, contentType = "application/json", body = '{"resultIds":["r1"]}' } = options;
  const headers = new Headers();
  if (token !== null) headers.set(SMOKE_TOKEN_HEADER, token);
  if (runId !== null) headers.set(SMOKE_RUN_HEADER, runId);
  if (contentType !== null) headers.set("content-type", contentType);
  return new Request("https://smoke-target.test/api/smoke-markers/check", { method: "POST", headers, body });
}

function bodyOf(resultIds: unknown): string {
  return JSON.stringify({ resultIds });
}

function idList(count: number): string[] {
  return Array.from({ length: count }, (_, index) => `r${index}`);
}

function fakeDeps(overrides: Partial<SmokeMarkerCheckDeps["store"]> = {}, secret: string | null = SECRET) {
  const findUnmarked = vi.fn(async (ids: readonly string[]) => [...ids]);
  const store: SmokeMarkerCheckDeps["store"] = {
    listMarkedResultIds: vi.fn(async () => new Set<string>()),
    findUnmarked,
    addMarkers: vi.fn(async () => ({ added: 0 })),
    listMarkers: vi.fn(async () => []),
    removeBackfillMarkers: vi.fn(async () => ({ removed: [] })),
    ...overrides,
  };
  return { deps: { store, secret } satisfies SmokeMarkerCheckDeps, findUnmarked };
}

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("표지 확인 경로의 토큰 판정", () => {
  it("시크릿이 없으면 맞는 값을 보내도 저장소를 부르지 않고 404 를 낸다", async () => {
    const { deps, findUnmarked } = fakeDeps({}, null);

    expect(await handleSmokeMarkerCheck(checkRequest(), deps)).toEqual({ status: 404 });
    expect(findUnmarked).not.toHaveBeenCalled();
  });

  it("틀린 토큰이면 저장소를 부르지 않고 404 를 낸다", async () => {
    const { deps, findUnmarked } = fakeDeps();

    expect(await handleSmokeMarkerCheck(checkRequest({ token: `${SECRET}x` }), deps)).toEqual({ status: 404 });
    expect(findUnmarked).not.toHaveBeenCalled();
  });

  it("시크릿이 31자이면 시크릿과 같은 토큰을 보내도 404 이고 32자이면 200 이다", async () => {
    const short = fakeDeps({}, SECRET_31);
    const enough = fakeDeps();

    expect(await handleSmokeMarkerCheck(checkRequest({ token: SECRET_31 }), short.deps)).toEqual({ status: 404 });
    expect(short.findUnmarked).not.toHaveBeenCalled();
    expect((await handleSmokeMarkerCheck(checkRequest(), enough.deps)).status).toBe(200);
  });

  it("실행 아이디 꼴이 틀리면 토큰이 맞아도 저장소를 부르지 않고 404 를 낸다", async () => {
    const { deps, findUnmarked } = fakeDeps();

    expect(await handleSmokeMarkerCheck(checkRequest({ runId: "bad run id" }), deps)).toEqual({ status: 404 });
    expect(findUnmarked).not.toHaveBeenCalled();
  });

  it("틀린 토큰에 깨진 본문을 함께 보내면 400 이 아니라 404 를 낸다", async () => {
    const { deps } = fakeDeps();

    const result = await handleSmokeMarkerCheck(checkRequest({ token: "wrong-token", body: "{" }), deps);

    expect(result).toEqual({ status: 404 });
  });
});

describe("표지 확인 경로의 본문 꼴", () => {
  const badBodies: [string, RequestOptions][] = [
    ["아이디 목록이 배열이 아니면", { body: bodyOf("r1") }],
    ["아이디가 0개이면", { body: bodyOf([]) }],
    [`아이디가 ${SMOKE_MARKER_CHECK_MAX_IDS + 1}개이면`, { body: bodyOf(idList(SMOKE_MARKER_CHECK_MAX_IDS + 1)) }],
    ["문자열이 아닌 아이디가 하나라도 있으면", { body: bodyOf(["r1", 2]) }],
    ["본문이 깨진 JSON 이면", { body: "{" }],
    ["content-type 이 json 이 아니면", { contentType: "text/plain" }],
  ];

  it.each(badBodies)("%s 저장소를 부르지 않고 400 을 낸다", async (_title, options) => {
    const { deps, findUnmarked } = fakeDeps();

    expect(await handleSmokeMarkerCheck(checkRequest(options), deps)).toEqual({ status: 400 });
    expect(findUnmarked).not.toHaveBeenCalled();
  });

  it("아이디가 1개이거나 200개이면 저장소에 그대로 묻는다", async () => {
    const { deps, findUnmarked } = fakeDeps();

    expect((await handleSmokeMarkerCheck(checkRequest({ body: bodyOf(["only"]) }), deps)).status).toBe(200);
    const max = idList(SMOKE_MARKER_CHECK_MAX_IDS);
    expect((await handleSmokeMarkerCheck(checkRequest({ body: bodyOf(max) }), deps)).status).toBe(200);
    expect(findUnmarked).toHaveBeenLastCalledWith(max);
  });
});

describe("표지 확인 경로의 조회 결과", () => {
  it("맞는 요청이면 저장소가 낸 표지 없는 아이디를 받은 순서 그대로 200 으로 낸다", async () => {
    const findUnmarked = vi.fn(async (ids: readonly string[]) => ids.filter((id) => id !== "marked"));
    const { deps } = fakeDeps({ findUnmarked });

    const result = await handleSmokeMarkerCheck(checkRequest({ body: bodyOf(["c", "marked", "a", "b"]) }), deps);

    expect(findUnmarked).toHaveBeenCalledWith(["c", "marked", "a", "b"]);
    expect(result).toEqual({ status: 200, unmarked: ["c", "a", "b"] });
  });

  it("저장소가 던지면 500 을 낸다", async () => {
    const { deps } = fakeDeps({
      findUnmarked: vi.fn(async () => {
        throw new Error("저장소 오류");
      }),
    });

    expect(await handleSmokeMarkerCheck(checkRequest(), deps)).toEqual({ status: 500 });
  });
});
