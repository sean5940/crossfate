// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { LANDING_SKIP_HEADERS, isVerifiedBot, landingDecision } from "../decide";
import { htmlResponse, landingRequest } from "@/test-support/landing";

const PROD_URL = "https://crossfate.app/type/x";
const UA_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const UA_GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const isLandingHost = (host: string) => host === "crossfate.app";

function decide(request: Request, response: Response, checkHost = true) {
  return landingDecision(request, response, { checkHost, isLandingHost });
}

describe("까닭 우선순위", () => {
  it("여러 조건이 어긋나면 ADR 순서로 첫 까닭을 낸다", () => {
    const previewUrl = "https://crossfate-preview.example.workers.dev/type/x";
    const internalReferer = { referer: "https://www.crossfate.app/" };
    const googleReferer = { referer: "https://www.google.com/" };
    const bot = { "user-agent": UA_GOOGLEBOT };
    const human = { "user-agent": UA_IPHONE };
    const smoke = { "x-crossfate-smoke": "1" };
    const rsc = { rsc: "1" };
    const json = () => htmlResponse({ contentType: "application/json" });
    const reasonFor = (request: Request, response: Response) => {
      const decision = decide(request, response);
      return decision.record ? "기록" : decision.reason;
    };

    const everyWrong = { ...internalReferer, ...bot, ...smoke, ...rsc };
    const noRsc = { ...internalReferer, ...bot, ...smoke };
    const noInternalReferer = { ...googleReferer, ...bot, ...smoke };
    const noBot = { ...googleReferer, ...human, ...smoke };
    const noSmoke = { ...googleReferer, ...human };

    expect(reasonFor(landingRequest({ url: previewUrl, method: "POST", headers: everyWrong }), htmlResponse({ status: 404 }))).toBe("method");
    expect(reasonFor(landingRequest({ url: previewUrl, headers: everyWrong }), htmlResponse({ status: 404 }))).toBe("status");
    expect(reasonFor(landingRequest({ url: previewUrl, headers: everyWrong }), json())).toBe("rsc");
    expect(reasonFor(landingRequest({ url: previewUrl, headers: noRsc }), json())).toBe("not_html");
    expect(reasonFor(landingRequest({ url: previewUrl, headers: noRsc }), htmlResponse())).toBe("internal_referer");
    expect(reasonFor(landingRequest({ url: previewUrl, headers: noInternalReferer }), htmlResponse())).toBe("host");
    expect(reasonFor(landingRequest({ url: PROD_URL, headers: noInternalReferer }), htmlResponse())).toBe("bot");
    expect(reasonFor(landingRequest({ url: PROD_URL, headers: noBot }), htmlResponse())).toBe("smoke");
    expect(reasonFor(landingRequest({ url: PROD_URL, headers: noSmoke }), htmlResponse())).toBe("기록");
  });

  it("checkHost 가 거짓이면 호스트를 보지 않는다", () => {
    const hostCheck = vi.fn(() => false);
    const request = landingRequest({ url: "https://crossfate-preview.example.workers.dev/type/x" });

    const unchecked = landingDecision(request, htmlResponse(), { checkHost: false, isLandingHost: hostCheck });
    expect(unchecked).toEqual({ record: true });
    expect(hostCheck).not.toHaveBeenCalled();

    const checked = landingDecision(request, htmlResponse(), { checkHost: true, isLandingHost: hostCheck });
    expect(checked).toEqual({ record: false, reason: "host" });
    expect(hostCheck).toHaveBeenCalledWith("crossfate-preview.example.workers.dev");
  });
});

describe("확인된 봇", () => {
  it("verifiedBot 거짓과 빈 verifiedBotCategory 는 봇이 아니고 User-Agent 목록은 늘 돈다", () => {
    const notBot = landingRequest({
      url: PROD_URL,
      headers: { "user-agent": UA_IPHONE },
      cf: { botManagement: { verifiedBot: false }, verifiedBotCategory: "" },
    });
    const botByAgentOnly = landingRequest({ url: PROD_URL, headers: { "user-agent": "HeadlessChrome/120.0" } });
    const botByVerifiedFlag = landingRequest({
      url: PROD_URL,
      headers: { "user-agent": UA_IPHONE },
      cf: { botManagement: { verifiedBot: true } },
    });

    expect(isVerifiedBot(notBot)).toBe(false);
    expect(isVerifiedBot(botByAgentOnly)).toBe(true);
    expect(isVerifiedBot(botByVerifiedFlag)).toBe(true);
  });
});

describe("표지 헤더와 Referer", () => {
  it("표지 헤더는 값이 달라도 smoke 다", () => {
    expect([...LANDING_SKIP_HEADERS]).toEqual(["x-crossfate-smoke", "x-crossfate-smoke-run"]);
    for (const name of LANDING_SKIP_HEADERS) {
      for (const value of ["1", "0", ""]) {
        const request = landingRequest({ url: PROD_URL, headers: { "user-agent": UA_IPHONE, [name]: value } });
        expect(decide(request, htmlResponse()), `${name}=${value}`).toEqual({ record: false, reason: "smoke" });
      }
    }
  });

  it("읽지 못하는 Referer 는 없는 것으로 본다", () => {
    const request = landingRequest({ url: PROD_URL, headers: { "user-agent": UA_IPHONE, referer: "not a url" } });

    expect(decide(request, htmlResponse())).toEqual({ record: true });
  });
});

describe("문서가 아닌 응답", () => {
  it("204·304 와 XHTML 은 기록하지 않는다", () => {
    const request = () => landingRequest({ url: PROD_URL, headers: { "user-agent": UA_IPHONE } });

    expect(decide(request(), htmlResponse({ status: 304 }))).toEqual({ record: false, reason: "status" });
    expect(decide(request(), new Response(null, { status: 204 }))).toEqual({ record: false, reason: "not_html" });
    expect(decide(request(), htmlResponse({ contentType: "application/xhtml+xml" }))).toEqual({
      record: false,
      reason: "not_html",
    });
    expect(decide(request(), htmlResponse())).toEqual({ record: true });
  });
});
