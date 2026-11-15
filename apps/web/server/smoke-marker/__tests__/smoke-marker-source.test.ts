// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SMOKE_MARKER_SECRET_ENV, SMOKE_RUN_HEADER, SMOKE_TOKEN_HEADER } from "../marker";
import { getRequestSmokeMarker, getSmokeMarkerSecret } from "../smoke-marker-source";

const mocks = vi.hoisted(() => ({
  getCloudflareContext: vi.fn(),
  headers: vi.fn(),
}));

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: mocks.getCloudflareContext }));
vi.mock("next/headers", () => ({ headers: mocks.headers }));

// 시험용으로 지어낸 값이다. 운영 시크릿이 아니다.
const WORKER_SECRET = "worker-only-secret-0123456789abcd";
const PROCESS_SECRET = "process-only-secret-0123456789abc";
const RUN_A = "smoke-20261114T120000Z-a1b2c3";

function workerEnv(value: string | undefined) {
  mocks.getCloudflareContext.mockReturnValue({ env: value === undefined ? {} : { [SMOKE_MARKER_SECRET_ENV]: value } });
}

beforeEach(() => {
  mocks.getCloudflareContext.mockReset();
  mocks.headers.mockReset();
  vi.stubEnv(SMOKE_MARKER_SECRET_ENV, "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getSmokeMarkerSecret", () => {
  it("Worker 환경과 process.env 에 둘 다 값이 있으면 Worker 환경 값을 낸다", () => {
    workerEnv(WORKER_SECRET);
    vi.stubEnv(SMOKE_MARKER_SECRET_ENV, PROCESS_SECRET);

    expect(getSmokeMarkerSecret()).toBe(WORKER_SECRET);
  });

  it("Worker 환경을 읽다 던지면 process.env 값을 낸다", () => {
    mocks.getCloudflareContext.mockImplementation(() => {
      throw new Error("no context");
    });
    vi.stubEnv(SMOKE_MARKER_SECRET_ENV, PROCESS_SECRET);

    expect(getSmokeMarkerSecret()).toBe(PROCESS_SECRET);
  });

  it("Worker 환경 값이 빈 문자열이면 process.env 값을 낸다", () => {
    workerEnv("");
    vi.stubEnv(SMOKE_MARKER_SECRET_ENV, PROCESS_SECRET);

    expect(getSmokeMarkerSecret()).toBe(PROCESS_SECRET);
  });

  it("Worker 환경에 값이 없고 process.env 가 빈 문자열이면 null 이다", () => {
    workerEnv(undefined);

    expect(getSmokeMarkerSecret()).toBeNull();
  });
});

describe("getRequestSmokeMarker", () => {
  it("요청 헤더의 토큰이 시크릿과 맞으면 실행 아이디를 낸다", async () => {
    workerEnv(WORKER_SECRET);
    mocks.headers.mockResolvedValue(
      new Headers({ [SMOKE_TOKEN_HEADER]: WORKER_SECRET, [SMOKE_RUN_HEADER]: RUN_A }),
    );

    expect(await getRequestSmokeMarker()).toEqual({ runId: RUN_A });
  });

  it("요청 헤더를 읽다 던지면 null 이다", async () => {
    workerEnv(WORKER_SECRET);
    mocks.headers.mockRejectedValue(new Error("요청 범위 밖"));

    expect(await getRequestSmokeMarker()).toBeNull();
  });

  it("시크릿이 없으면 토큰 헤더가 와도 null 이다", async () => {
    workerEnv(undefined);
    mocks.headers.mockResolvedValue(
      new Headers({ [SMOKE_TOKEN_HEADER]: WORKER_SECRET, [SMOKE_RUN_HEADER]: RUN_A }),
    );

    expect(await getRequestSmokeMarker()).toBeNull();
  });
});
