/**
 * Worker 진입점(`decideEntryWithRelay`)이 서버 액션 redirect 뒤 Next 의 내부 요청에 처음 요청과 같은 접속 나라를 쓰는지 본다.
 *
 * Next 는 서버 액션이 같은 앱 주소로 redirect 하면 원래 요청 머리를 실어 그 주소로 내부 fetch 를 보낸다.
 * 이 요청은 진입점을 다시 지나고 `cf.country` 는 손님이 아니라 Worker 가 도는 곳이다. 고치기 전에는 진입점이 나라 머리를
 * 지우고 그 값으로 다시 써서 결과 만들기 뒤 첫 화면이 다른 나라 판매 제안(국내 ₩1,000)으로 그려졌다.
 * 결제 시작은 브라우저 요청이라 손님 나라(US, US$1.99)를 써서 화면과 청구가 어긋났다(2026-10-31 개발 서버).
 *
 * 시험은 두 번 지나는 길을 그대로 흉내 낸다. 첫 요청을 진입점에 넣고, 나온 요청 머리에서 Next 가 버리는 것만 빼 내부 요청을
 * 만든 뒤 다른 `cf.country` 로 진입점에 다시 넣는다.
 */
import { describe, expect, it } from "vitest";

import { ACCESS_COUNTRY_HEADER, TEST_COUNTRY_HEADER, readAccessCountry } from "../geo/access-country";
import { ACCESS_COUNTRY_RELAY_HEADER, RELAY_MAX_AGE_MS, signAccessCountryRelay } from "../geo/access-country-relay";
import { decideEntryWithRelay, type EntryGateEnv } from "../geo/entry-gate";

const SECRET = "test-owner-secret";
const NOW = 1_800_000_000_000;
const ENV: EntryGateEnv = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on", OWNER_SECRET: SECRET };

/** 브라우저가 보낸 서버 액션 요청(POST /en/birth). */
function actionPost(extra: Record<string, string> = {}): Request {
  return new Request("https://example.test/en/birth", {
    method: "POST",
    headers: { "next-action": "abc", "accept-language": "en-US", ...extra },
    body: "x",
  });
}

/** Next 가 redirect 뒤 보내는 내부 요청이다. 원래 요청 머리를 싣고 `next-action` 을 빼고 `rsc` 를 더한다. */
function internalRedirectFetch(forwarded: Request, path = "/en/result/abc"): Request {
  const headers = new Headers(forwarded.headers);
  headers.delete("next-action");
  headers.set("rsc", "1");
  return new Request(`https://example.test${path}`, { method: "GET", headers });
}

async function forwardedOf(request: Request, cfCountry: string | undefined, env: EntryGateEnv = ENV, now = NOW): Promise<Request> {
  const decision = await decideEntryWithRelay(request, cfCountry, env, now);
  if (decision.kind !== "forward") throw new Error(`넘기지 않고 응답했습니다: ${decision.response.status}`);
  return decision.request;
}

describe("서버 액션 redirect 뒤 내부 요청의 접속 나라", () => {
  it("US 손님의 내부 요청이 KR 에서 다시 들어와도 US 를 쓴다", async () => {
    const first = await forwardedOf(actionPost(), "US");
    expect(readAccessCountry(first.headers)).toBe("US");

    const second = await forwardedOf(internalRedirectFetch(first), "KR", ENV, NOW + 500);
    expect(readAccessCountry(second.headers)).toBe("US");
  });

  it("시험 나라 머리(US)로 연 서버 액션의 내부 요청도 US 를 쓴다", async () => {
    const env: EntryGateEnv = { ...ENV, ALLOW_TEST_COUNTRY: "1" };
    const first = await forwardedOf(actionPost({ [TEST_COUNTRY_HEADER]: "US" }), "KR", env);
    expect(first.headers.has(TEST_COUNTRY_HEADER)).toBe(false);

    const second = await forwardedOf(internalRedirectFetch(first), "KR", env, NOW + 500);
    expect(readAccessCountry(second.headers)).toBe("US");
  });

  it("나라를 모르는 손님의 내부 요청은 Worker 위치 나라로 바뀌지 않고 모르는 채로 간다", async () => {
    const first = await forwardedOf(actionPost(), undefined);
    expect(readAccessCountry(first.headers)).toBeNull();

    const second = await forwardedOf(internalRedirectFetch(first), "KR", ENV, NOW + 500);
    expect(readAccessCountry(second.headers)).toBeNull();
  });

  it("다시 넘기는 요청에도 같은 나라의 새 서명을 붙인다", async () => {
    const first = await forwardedOf(actionPost(), "US");
    const second = await forwardedOf(internalRedirectFetch(first), "KR", ENV, NOW + 500);
    const third = await forwardedOf(internalRedirectFetch(second), "JP", ENV, NOW + 1000);
    expect(readAccessCountry(third.headers)).toBe("US");
  });
});

describe("손님이 보낸 나라 머리와 서명은 믿지 않는다", () => {
  it("서명 없이 보낸 나라 머리는 버리고 cf 나라를 쓴다", async () => {
    const forwarded = await forwardedOf(actionPost({ [ACCESS_COUNTRY_HEADER]: "US" }), "KR");
    expect(readAccessCountry(forwarded.headers)).toBe("KR");
  });

  it("틀린 열쇠로 만든 서명은 버리고 cf 나라를 쓴다", async () => {
    const forged = await signAccessCountryRelay("US", "wrong-secret", NOW);
    const forwarded = await forwardedOf(actionPost({ [ACCESS_COUNTRY_RELAY_HEADER]: forged }), "KR");
    expect(readAccessCountry(forwarded.headers)).toBe("KR");
  });

  it("나라만 바꿔 끼운 서명은 버린다", async () => {
    const signed = await signAccessCountryRelay("KR", SECRET, NOW);
    const tampered = signed.replace(/^KR\./, "US.");
    const forwarded = await forwardedOf(actionPost({ [ACCESS_COUNTRY_RELAY_HEADER]: tampered }), "KR");
    expect(readAccessCountry(forwarded.headers)).toBe("KR");
  });

  it("오래된 서명은 버린다", async () => {
    const old = await signAccessCountryRelay("US", SECRET, NOW - RELAY_MAX_AGE_MS - 1);
    const forwarded = await forwardedOf(actionPost({ [ACCESS_COUNTRY_RELAY_HEADER]: old }), "KR");
    expect(readAccessCountry(forwarded.headers)).toBe("KR");
  });

  it("손님이 보낸 서명 머리는 넘기는 요청에서 진입점 서명으로 바뀐다", async () => {
    const forwarded = await forwardedOf(actionPost({ [ACCESS_COUNTRY_RELAY_HEADER]: "junk" }), "KR");
    expect(forwarded.headers.get(ACCESS_COUNTRY_RELAY_HEADER)).toMatch(/^KR\.\d+\.[0-9a-f]{64}$/);
  });
});

describe("열쇠가 없으면 이 수정 전과 같다", () => {
  it("서명 머리를 붙이지 않고 내부 요청은 그 요청의 cf 나라를 쓴다", async () => {
    const env: EntryGateEnv = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" };
    const first = await forwardedOf(actionPost(), "US", env);
    expect(first.headers.has(ACCESS_COUNTRY_RELAY_HEADER)).toBe(false);

    const second = await forwardedOf(internalRedirectFetch(first), "KR", env, NOW + 500);
    expect(readAccessCountry(second.headers)).toBe("KR");
  });

  it("열쇠가 있어도 막는 나라와 첫 진입 이동은 decideEntry 그대로 응답한다", async () => {
    const blocked = await decideEntryWithRelay(new Request("https://example.test/en"), "CN", ENV, NOW);
    expect(blocked.kind).toBe("respond");
    const entry = await decideEntryWithRelay(
      new Request("https://example.test/", { headers: { "accept-language": "en-US" } }),
      "US",
      ENV,
      NOW,
    );
    expect(entry.kind).toBe("respond");
  });
});
