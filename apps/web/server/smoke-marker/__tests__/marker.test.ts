// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  resolveSmokeMarker,
  SMOKE_RUN_HEADER,
  SMOKE_TOKEN_HEADER,
  tokenMatches,
} from "../marker";

// 시험용으로 지어낸 값이다. 운영 시크릿이 아니다.
const SECRET = "test-only-secret-0123456789abcdef"; // 32자
const SECRET_31 = SECRET.slice(0, 31);
const RUN_A = "smoke-20261114T120000Z-a1b2c3";

function request(token: string | null, runId: string | null = RUN_A): Headers {
  const headers = new Headers();
  if (token !== null) headers.set(SMOKE_TOKEN_HEADER, token);
  if (runId !== null) headers.set(SMOKE_RUN_HEADER, runId);
  return headers;
}

let logLines: string[];

beforeEach(() => {
  logLines = [];
  for (const method of ["log", "warn", "error"] as const) {
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      logLines.push(args.map(String).join(" "));
    });
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("tokenMatches", () => {
  it("같은 값 둘을 견주면 참이고 한 글자만 달라도 거짓이다", async () => {
    expect(await tokenMatches(SECRET, SECRET)).toBe(true);
    expect(await tokenMatches(`${SECRET.slice(0, -1)}X`, SECRET)).toBe(false);
  });

  it("길이가 다른 값은 앞부분이 같아도 거짓이다", async () => {
    expect(await tokenMatches(`${SECRET}extra`, SECRET)).toBe(false);
    expect(await tokenMatches(SECRET.slice(0, 31), SECRET)).toBe(false);
  });
});

describe("resolveSmokeMarker", () => {
  it("시크릿이 32자이고 토큰과 실행 아이디가 맞으면 실행 아이디를 낸다", async () => {
    expect(await resolveSmokeMarker(request(SECRET), SECRET)).toEqual({ runId: RUN_A });
    expect(logLines).toEqual([]);
  });

  it("시크릿이 31자이면 토큰이 맞아도 null 이고 로그도 남기지 않는다", async () => {
    expect(await resolveSmokeMarker(request(SECRET_31), SECRET_31)).toBeNull();
    expect(logLines).toEqual([]);
  });

  it("시크릿이 null 이면 토큰이 와도 null 이고 로그도 남기지 않는다", async () => {
    expect(await resolveSmokeMarker(request(SECRET), null)).toBeNull();
    expect(logLines).toEqual([]);
  });

  it("토큰 헤더가 없으면 null 이고 로그를 남기지 않는다", async () => {
    expect(await resolveSmokeMarker(request(null), SECRET)).toBeNull();
    expect(logLines).toEqual([]);
  });

  it("토큰 헤더가 빈 문자열이면 null 이고 이유가 token 인 로그를 한 줄 남긴다", async () => {
    expect(await resolveSmokeMarker(request(""), SECRET)).toBeNull();
    expect(logLines).toEqual(["smoke_marker_rejected reason=token"]);
  });

  it("토큰 길이가 시크릿과 다르면 null 이고 이유가 token 인 로그를 한 줄 남긴다", async () => {
    expect(await resolveSmokeMarker(request(`${SECRET}extra`), SECRET)).toBeNull();
    expect(logLines).toEqual(["smoke_marker_rejected reason=token"]);
  });

  it("실행 아이디가 64자이면 통과하고 65자이면 이유가 run_id 인 로그를 남기고 null 이다", async () => {
    const run64 = "a".repeat(64);

    expect(await resolveSmokeMarker(request(SECRET, run64), SECRET)).toEqual({ runId: run64 });
    expect(logLines).toEqual([]);
    expect(await resolveSmokeMarker(request(SECRET, "a".repeat(65)), SECRET)).toBeNull();
    expect(logLines).toEqual(["smoke_marker_rejected reason=run_id"]);
  });

  it("실행 아이디에 허용 밖 글자가 있으면 null 이고 이유가 run_id 인 로그를 남긴다", async () => {
    expect(await resolveSmokeMarker(request(SECRET, "smoke run"), SECRET)).toBeNull();
    expect(logLines).toEqual(["smoke_marker_rejected reason=run_id"]);
  });

  it("토큰 맞고 실행 아이디 헤더가 없으면 null 이고 이유가 run_id 인 로그를 남긴다", async () => {
    expect(await resolveSmokeMarker(request(SECRET, null), SECRET)).toBeNull();
    expect(logLines).toEqual(["smoke_marker_rejected reason=run_id"]);
  });

  it("토큰과 실행 아이디가 둘 다 틀리면 이유는 token 하나만 남긴다", async () => {
    expect(await resolveSmokeMarker(request("wrong-token", "bad run"), SECRET)).toBeNull();
    expect(logLines).toEqual(["smoke_marker_rejected reason=token"]);
  });

  it("실행 아이디가 backfill- 로 시작하면 null 이고 이유가 run_id 인 로그를 한 줄만 남기며 시크릿은 담지 않는다", async () => {
    expect(await resolveSmokeMarker(request(SECRET, "backfill-20261115T130000Z"), SECRET)).toBeNull();

    expect(logLines).toEqual(["smoke_marker_rejected reason=run_id"]);
    expect(logLines.join("\n")).not.toContain(SECRET);
  });

  it("실행 아이디가 대문자 Backfill- 로 시작하면 받는다", async () => {
    expect(await resolveSmokeMarker(request(SECRET, "Backfill-20261115T130000Z"), SECRET)).toEqual({
      runId: "Backfill-20261115T130000Z",
    });
    expect(logLines).toEqual([]);
  });

  it("토큰이 틀리면 실행 아이디가 backfill- 로 시작해도 이유는 token 하나만 남긴다", async () => {
    expect(await resolveSmokeMarker(request("wrong-token", "backfill-x"), SECRET)).toBeNull();
    expect(logLines).toEqual(["smoke_marker_rejected reason=token"]);
  });

  it("거부 로그에는 받은 토큰 값과 시크릿 값이 들어 있지 않다", async () => {
    const wrongToken = "wrong-token-value-0123456789abcdef";

    await resolveSmokeMarker(request(wrongToken), SECRET);
    await resolveSmokeMarker(request(SECRET, "bad run"), SECRET);

    expect(logLines).toHaveLength(2);
    const joined = logLines.join("\n");
    expect(joined).not.toContain(wrongToken);
    expect(joined).not.toContain(SECRET);
    expect(joined).not.toContain("bad run");
  });
});
