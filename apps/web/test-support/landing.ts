// 시험 도움 모듈이라 운영 코드가 import 하지 않는다 (ADR-0034 6절).
// 착지 기록 시험이 쓰는 데이터셋 대역과 요청·응답 만들기를 모았다.
import type { LandingSink } from "@/server/landing/landing-fetch";

interface CapturedPoint {
  blobs: string[];
  indexes: string[];
  doubles: number[];
}

const NO_BODY_STATUSES = new Set([204, 205, 304]);

/** `writeDataPoint` 로 받은 점을 쓴 순서대로 모은다. 빠진 칸은 빈 배열로 채운다. */
export function capturingLandingDataset(): LandingSink & { points(): CapturedPoint[] } {
  const written: CapturedPoint[] = [];
  return {
    writeDataPoint(point) {
      written.push({
        blobs: [...(point.blobs ?? [])],
        indexes: [...(point.indexes ?? [])],
        doubles: [...(point.doubles ?? [])],
      });
    },
    points: () => written.map((point) => ({ blobs: [...point.blobs], indexes: [...point.indexes], doubles: [...point.doubles] })),
  };
}

/** `writeDataPoint` 가 늘 던지는 데이터셋이다. */
export function throwingLandingDataset(): LandingSink {
  return {
    writeDataPoint() {
      throw new Error("착지 데이터셋 쓰기 실패");
    },
  };
}

/** 운영 요청처럼 `cf` 칸을 단 Request 를 만든다. `cf` 는 넘긴 객체의 사본이다. */
export function landingRequest(options: {
  url: string;
  method?: string;
  headers?: Readonly<Record<string, string>>;
  cf?: Readonly<Record<string, unknown>>;
}): Request {
  const request = new Request(options.url, { method: options.method ?? "GET", headers: options.headers });
  if (options.cf !== undefined) {
    Object.defineProperty(request, "cf", { value: { ...options.cf }, enumerable: true });
  }
  return request;
}

/** 기본은 200 이고 `text/html; charset=utf-8` 인 HTML 응답이다. 204·205·304 는 본문 없이 만든다. */
export function htmlResponse(options: { status?: number; body?: string; contentType?: string } = {}): Response {
  const status = options.status ?? 200;
  const headers = { "content-type": options.contentType ?? "text/html; charset=utf-8" };
  if (NO_BODY_STATUSES.has(status)) return new Response(null, { status, headers });
  return new Response(options.body ?? "<!doctype html><html><body></body></html>", { status, headers });
}
