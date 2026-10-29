import { describe, expect, it } from "vitest";

import {
  ACCESS_COUNTRY_HEADER,
  TEST_COUNTRY_HEADER,
  readAccessCountry,
  withAccessCountryHeader,
} from "../geo/access-country";
import { classifyAccess, normalizeCountry } from "../geo/sale-region";

function requestWith(headers: Record<string, string>, init: RequestInit = {}): Request {
  return new Request("https://example.test/", { ...init, headers });
}

describe("접속 나라 헤더", () => {
  it("시험 나라 헤더가 비었거나 공백뿐이면 환경 값이 '1' 이어도 Cloudflare 나라를 넣는다", () => {
    for (const blank of ["", "   "]) {
      const forwarded = withAccessCountryHeader(requestWith({ [TEST_COUNTRY_HEADER]: blank }), "jp", {
        ALLOW_TEST_COUNTRY: "1",
      });
      expect(readAccessCountry(forwarded.headers), JSON.stringify(blank)).toBe("JP");
    }
  });

  it("환경 값이 정확히 '1' 이 아니면 시험 나라 헤더를 읽지 않고 지운다", () => {
    for (const flag of ["true", "0", "", " 1"]) {
      const forwarded = withAccessCountryHeader(requestWith({ [TEST_COUNTRY_HEADER]: "GB" }), "KR", {
        ALLOW_TEST_COUNTRY: flag,
      });
      expect(readAccessCountry(forwarded.headers), flag).toBe("KR");
      expect(forwarded.headers.get(TEST_COUNTRY_HEADER), flag).toBeNull();
    }
  });

  it("시험 나라 헤더 값도 대문자로 넣는다", () => {
    const forwarded = withAccessCountryHeader(requestWith({ [TEST_COUNTRY_HEADER]: " fr " }), "KR", {
      ALLOW_TEST_COUNTRY: "1",
    });
    expect(readAccessCountry(forwarded.headers)).toBe("FR");
  });

  it("손님이 보낸 나라 헤더만 있고 Cloudflare 나라가 없으면 헤더를 남기지 않는다", () => {
    const forwarded = withAccessCountryHeader(requestWith({ [ACCESS_COUNTRY_HEADER]: "KR" }), undefined, {
      ALLOW_TEST_COUNTRY: "1",
    });
    expect(forwarded.headers.has(ACCESS_COUNTRY_HEADER)).toBe(false);
  });

  it("다시 만든 요청도 메서드·본문·다른 헤더를 그대로 잇는다", async () => {
    const original = requestWith({ "content-type": "text/plain", "next-action": "abc" }, { method: "POST", body: "payload" });
    const forwarded = withAccessCountryHeader(original, "US", {});

    expect(forwarded.method).toBe("POST");
    expect(forwarded.headers.get("next-action")).toBe("abc");
    expect(await forwarded.text()).toBe("payload");
  });

  it("나라 헤더가 빈 값이면 나라 없음으로 읽는다", () => {
    expect(readAccessCountry(new Headers({ [ACCESS_COUNTRY_HEADER]: "" }))).toBeNull();
  });
});

describe("접속 갈래 판정 순서", () => {
  it("앞뒤 공백을 떼고 대문자로 바꾸며 나라 모름 코드는 null 이다", () => {
    expect([" de ", "gb", "t1", "Xx", "D3"].map(normalizeCountry)).toEqual(["DE", "GB", null, null, null]);
  });

  it("막는 나라가 소문자·공백으로 와도 blocked 이고 GB 는 eu_uk 다", () => {
    expect([" cn ", "sa", "gb", " Kr"].map(classifyAccess)).toEqual(["blocked", "blocked", "eu_uk", "kr"]);
  });
});
