// @vitest-environment node
import { describe, expect, it } from "vitest";

import { capturingLandingDataset, htmlResponse, landingRequest, throwingLandingDataset } from "../landing";

describe("capturingLandingDataset", () => {
  it("점을 둘 쓰면 쓴 순서대로 두 점을 돌려준다", () => {
    const dataset = capturingLandingDataset();

    dataset.writeDataPoint({ blobs: ["share"], indexes: ["share"], doubles: [] });
    dataset.writeDataPoint({ blobs: ["unknown"], indexes: ["unknown"], doubles: [] });

    expect(dataset.points()).toEqual([
      { blobs: ["share"], indexes: ["share"], doubles: [] },
      { blobs: ["unknown"], indexes: ["unknown"], doubles: [] },
    ]);
  });
});

describe("throwingLandingDataset", () => {
  it("점을 쓰면 던진다", () => {
    expect(() => throwingLandingDataset().writeDataPoint({ blobs: ["share"] })).toThrow();
  });
});

describe("landingRequest", () => {
  it("cf 칸과 헤더를 넘기면 요청에 그대로 남는다", () => {
    const request = landingRequest({
      url: "https://crossfate.app/result/abc",
      headers: { "user-agent": "Mozilla/5.0", referer: "https://www.google.com/" },
      cf: { verifiedBotCategory: "Search Engine Crawler" },
    });

    expect({
      cf: (request as { cf?: unknown }).cf,
      userAgent: request.headers.get("user-agent"),
      referer: request.headers.get("referer"),
    }).toEqual({
      cf: { verifiedBotCategory: "Search Engine Crawler" },
      userAgent: "Mozilla/5.0",
      referer: "https://www.google.com/",
    });
  });
});

describe("htmlResponse", () => {
  it("아무것도 넘기지 않으면 200 이고 content-type 이 text/html; charset=utf-8 이다", () => {
    const response = htmlResponse();

    expect({ status: response.status, contentType: response.headers.get("content-type") }).toEqual({
      status: 200,
      contentType: "text/html; charset=utf-8",
    });
  });

  it("상태를 204 로 넘기면 던지지 않고 본문 없는 응답을 만든다", async () => {
    const response = htmlResponse({ status: 204 });

    expect({ status: response.status, body: await response.text() }).toEqual({ status: 204, body: "" });
  });
});
