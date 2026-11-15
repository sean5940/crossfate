// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  LANDING_SKIP_HEADER,
  SMOKE_RUN_HEADER,
  SMOKE_TOKEN_HEADER,
  newSmokeContext,
  smokeBrowserContextOptions,
  smokeContextOptions,
  smokeMarkerHeaders,
  stripSmokeHeadersForOrigin,
} from "../../../../../scripts/smoke-lib.mjs";
import { LANDING_SKIP_HEADERS } from "../decide";

const BASE = "https://smoke-target.test";
const TOKEN = "t-secret";
const RUN_ID = "smoke-20261115T000000Z-a1b2c3";

describe("연기 테스트 착지 제외 헤더", () => {
  it("LANDING_SKIP_HEADER 는 서버 LANDING_SKIP_HEADERS 첫 항목과 같다", () => {
    expect(LANDING_SKIP_HEADER).toBe(LANDING_SKIP_HEADERS[0]);
  });

  it("다른 origin 으로 가는 요청에서는 x-crossfate-smoke 를 대소문자와 상관없이 빼고 나머지 헤더를 남긴다", () => {
    const sent = {
      "X-Crossfate-Smoke": "1",
      [SMOKE_TOKEN_HEADER]: TOKEN,
      [SMOKE_RUN_HEADER]: RUN_ID,
      accept: "text/css",
    };

    expect(stripSmokeHeadersForOrigin("https://fonts.example.com/a.css", BASE, sent)).toEqual({ accept: "text/css" });
    expect(sent["X-Crossfate-Smoke"]).toBe("1");
  });

  it("같은 origin 으로 가는 요청에서는 받은 헤더 객체를 그대로 낸다", () => {
    const sent = { [LANDING_SKIP_HEADER]: "1", accept: "text/html" };

    expect(stripSmokeHeadersForOrigin(`${BASE}/birth`, BASE, sent)).toBe(sent);
  });
});

describe("연기 테스트 브라우저 문맥 인자", () => {
  it("smokeBrowserContextOptions 는 smokeContextOptions(smokeMarkerHeaders(..)) 와 깊게 같다", () => {
    expect(smokeBrowserContextOptions(TOKEN, RUN_ID)).toEqual(smokeContextOptions(smokeMarkerHeaders(TOKEN, RUN_ID)));
    expect(smokeBrowserContextOptions(null, RUN_ID)).toEqual(smokeContextOptions(smokeMarkerHeaders(null, RUN_ID)));
  });

  it("newSmokeContext 는 extra 헤더(accept-language)를 표지 헤더와 함께 한 번 넘긴다", async () => {
    const calls: object[] = [];
    const browser = {
      newContext: async (options: object) => {
        calls.push(options);
        return {};
      },
    };

    await newSmokeContext(browser, { ...smokeMarkerHeaders(TOKEN, RUN_ID), "accept-language": "ko-KR" });

    expect(calls).toEqual([
      {
        extraHTTPHeaders: {
          [LANDING_SKIP_HEADER]: "1",
          [SMOKE_TOKEN_HEADER]: TOKEN,
          [SMOKE_RUN_HEADER]: RUN_ID,
          "accept-language": "ko-KR",
        },
      },
    ]);
  });
});
