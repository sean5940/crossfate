import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ACCESS_COUNTRY_HEADER } from "../geo/access-country";
import { decideEntry, decideEntryWithRelay, withLocaleOutcome, type EntryGateEnv } from "../geo/entry-gate";

const ON: EntryGateEnv = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" };
const EN_HEADERS = { "accept-language": "en-US,en;q=0.9" };

function request(path: string, init?: RequestInit): Request {
  return new Request(`https://example.test${path}`, init);
}

describe("첫 진입 이동은 문서 요청에만 난다", () => {
  it("GET / 는 Accept-Language 에 맞춰 307 로 이동하고 위치는 절대 주소다", () => {
    const decision = decideEntry(request("/?ref=x", { headers: EN_HEADERS }), "US", ON);
    expect(decision.kind).toBe("respond");
    if (decision.kind !== "respond") return;
    expect(decision.response.status).toBe(307);
    expect(decision.response.headers.get("location")).toBe("https://example.test/en?ref=x");
    expect(decision.response.headers.get("vary")).toBe("Accept-Language, Cookie");
    expect(decision.response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("Next 정적 파일과 api 와 정적 자산 요청은 이동 없이 넘긴다", () => {
    for (const path of ["/_next/static/x.js", "/api/open-step/open", "/robots.txt", "/types/a.webp"]) {
      expect(decideEntry(request(path, { headers: EN_HEADERS }), "US", ON).kind, path).toBe("forward");
    }
  });

  it("RSC·프리패치 머리가 있는 뿌리 요청은 문서 요청과 같은 곳으로 조각 없이 이동한다", () => {
    for (const header of ["rsc", "next-router-prefetch", "next-router-state-tree"]) {
      // Accept 만 보면 문서 요청이다. 라우터 머리를 읽어야 조각이 빠진다.
      const headers = { ...EN_HEADERS, accept: "text/html", [header]: "1" };
      const decision = decideEntry(request("/", { headers }), "US", ON);
      expect(decision.kind, header).toBe("respond");
      if (decision.kind !== "respond") return;
      expect(decision.response.status, header).toBe(307);
      expect(decision.response.headers.get("location"), header).toBe("https://example.test/en");
    }
  });

  it("문서로 연 뿌리 요청의 이동 주소에만 자동 판정 조각이 붙는다", () => {
    const decision = decideEntry(request("/", { headers: { ...EN_HEADERS, accept: "text/html" } }), "US", ON);
    expect(decision.kind).toBe("respond");
    if (decision.kind !== "respond") return;
    expect(decision.response.headers.get("location")).toBe("https://example.test/en#cf-lr=en.en");
  });

  it("뿌리 밖 주소의 RSC·프리패치 요청과 모든 서버 액션 요청은 쿠키가 있어도 이동 없이 넘긴다", () => {
    const headers = { ...EN_HEADERS, cookie: "cf_locale=en" };
    for (const header of ["rsc", "next-action", "next-router-prefetch", "next-router-state-tree"]) {
      expect(decideEntry(request("/birth", { headers: { ...headers, [header]: "1" } }), "US", ON).kind, header).toBe("forward");
    }
    expect(decideEntry(request("/", { headers: { ...headers, "next-action": "1" } }), "US", ON).kind).toBe("forward");
  });

  it("언어 주소의 문서 요청만 넘기면서 쿠키와 신호를 함께 낸다", () => {
    const headers = { cookie: "cf_locale=en", accept: "text/html" };
    expect(decideEntry(request("/ko/birth", { headers }), "US", ON)).toMatchObject({
      kind: "forward",
      setCookie: "cf_locale=ko; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
      signal: { kind: "switch", from: "en", to: "ko" },
    });
    const post = decideEntry(request("/ko/birth", { method: "POST", headers }), "US", ON);
    expect(post.kind === "forward" && (post.setCookie ?? post.signal ?? null)).toBeNull();
  });

  it("POST 요청은 이동 없이 넘긴다", () => {
    expect(decideEntry(request("/", { method: "POST", headers: EN_HEADERS }), "US", ON).kind).toBe("forward");
  });

  it("스위치가 꺼졌으면 / 도 이동 없이 넘긴다", () => {
    expect(decideEntry(request("/", { headers: EN_HEADERS }), "US", {}).kind).toBe("forward");
  });

  it("ENABLED_LOCALES 에 en 이 없으면 GLOBAL_LAUNCH 가 on 이어도 이동 없이 넘긴다", () => {
    expect(decideEntry(request("/", { headers: EN_HEADERS }), "US", { GLOBAL_LAUNCH: "on" }).kind).toBe("forward");
    expect(
      decideEntry(request("/", { headers: EN_HEADERS }), "US", { ENABLED_LOCALES: "ko", GLOBAL_LAUNCH: "on" }).kind,
    ).toBe("forward");
  });

  it("GLOBAL_LAUNCH 없이 ENABLED_LOCALES 만 있으면 이동 없이 넘긴다", () => {
    expect(decideEntry(request("/", { headers: EN_HEADERS }), "US", { ENABLED_LOCALES: "ko,en" }).kind).toBe("forward");
  });

  it("ENABLED_LOCALES=ko,en,ja 에서 /ja 접두어 주소는 이동 없이 넘긴다", () => {
    const env: EntryGateEnv = { ENABLED_LOCALES: "ko,en,ja", GLOBAL_LAUNCH: "on" };
    expect(decideEntry(request("/ja/birth", { headers: EN_HEADERS }), "US", env).kind).toBe("forward");
    expect(decideEntry(request("/birth", { headers: EN_HEADERS }), "US", env).kind).toBe("respond");
  });

  it("Worker 의 ENABLED_LOCALES 값이 틀리면 던지지 않고 스위치를 꺼진 것으로 읽어 넘긴다", () => {
    for (const raw of ["ko,xx", "en"]) {
      const env: EntryGateEnv = { ENABLED_LOCALES: raw, GLOBAL_LAUNCH: "on" };
      expect(decideEntry(request("/birth", { headers: EN_HEADERS }), "US", env).kind, raw).toBe("forward");
    }
  });
});

describe("넘긴 요청의 응답에 쿠키와 언어 신호를 더한다", () => {
  const html = "<html><head><title>a</title></head><body>b</body></html>";
  const page = (type = "text/html; charset=utf-8") =>
    new Response(html, { headers: { "content-type": type, "content-length": String(html.length), "set-cookie": "a=1" } });
  const meta = '<meta name="cf-locale-signal" content="switch.en.ko">';
  const headers = { cookie: "cf_locale=en", accept: "text/html" };

  async function switchDecision() {
    const env: EntryGateEnv = { ...ON, OWNER_SECRET: "test-owner-secret" };
    const decision = await decideEntryWithRelay(request("/ko/birth", { headers }), "US", env);
    if (decision.kind !== "forward") throw new Error("넘기지 않고 응답했습니다");
    return decision;
  }

  afterEach(() => vi.unstubAllGlobals());

  it("Worker 진입점을 지난 HTML 응답에 원래 쿠키를 남기고 언어 쿠키와 meta 를 더한다", async () => {
    const response = withLocaleOutcome(page(), await switchDecision());
    expect(response.headers.getSetCookie()).toEqual(["a=1", "cf_locale=ko; Path=/; Max-Age=31536000; SameSite=Lax; Secure"]);
    expect(response.headers.has("content-length")).toBe(false);
    expect(await response.text()).toBe(html.replace("</head>", `${meta}</head>`));
  });

  it("HTMLRewriter 가 있으면 head 끝에 같은 meta 를 HTML 로 넣는다", async () => {
    const calls: unknown[] = [];
    class FakeRewriter {
      on(selector: string, handlers: { element(head: unknown): void }) {
        handlers.element({ append: (...args: unknown[]) => calls.push([selector, ...args]) });
        return this;
      }
      transform(response: Response) {
        return response;
      }
    }
    vi.stubGlobal("HTMLRewriter", FakeRewriter);
    withLocaleOutcome(page(), await switchDecision());
    expect(calls).toEqual([["head", meta, { html: true }]]);
  });

  it("worker.ts 가 Next 응답에 withLocaleOutcome 을 건다", () => {
    // worker.ts 는 빌드 산출물을 import 해 부를 수 없어 소스 글자로 본다.
    const source = readFileSync(fileURLToPath(new URL("../../worker.ts", import.meta.url)), "utf8");
    expect(source).toContain("const response = withLocaleOutcome(answered, decision);");
    expect(source).toContain("return noindexOffProduction(request.url, response);");
  });

  it("HTML 이 아니면 본문을 바꾸지 않고 더할 것이 없으면 받은 응답 그대로다", async () => {
    expect(await withLocaleOutcome(page("application/json"), await switchDecision()).text()).toBe(html);
    const original = page();
    expect(withLocaleOutcome(original, { kind: "forward", request: request("/ko") })).toBe(original);
  });
});

describe("진입 판정 순서", () => {
  it("막는 나라는 이동보다 먼저 451 차단 응답을 낸다", () => {
    const decision = decideEntry(request("/", { headers: EN_HEADERS }), "SA", ON);
    expect(decision.kind).toBe("respond");
    if (decision.kind === "respond") expect(decision.response.status).toBe(451);
  });

  it("넘기는 요청에는 접속 나라 헤더를 다시 써서 손님이 보낸 값을 버린다", () => {
    const decision = decideEntry(request("/ko", { headers: { [ACCESS_COUNTRY_HEADER]: "ZZ" } }), "us", ON);
    expect(decision.kind).toBe("forward");
    if (decision.kind === "forward") expect(decision.request.headers.get(ACCESS_COUNTRY_HEADER)).toBe("US");
  });
});

describe("암호화하지 않은 운영 주소", () => {
  const secureOf = (url: string, country = "KR", init?: RequestInit) => decideEntry(new Request(url, init), country, ON);

  it("언어를 정하거나 Next 로 넘기기 전에 https 로 보낸다", () => {
    for (const init of [{ headers: EN_HEADERS }, { method: "POST", body: "a=1", headers: { "next-action": "1" } }, undefined]) {
      const decision = secureOf("http://crossfate.app/?ref=x", "US", init);
      expect(decision.kind).toBe("respond");
      if (decision.kind !== "respond") return;
      expect(decision.response.status).toBe(308);
      expect(decision.response.headers.get("location")).toBe("https://crossfate.app/?ref=x");
      // 언어마다 갈리는 이동이 아니라서 언어 머리와 쿠키를 싣지 않는다.
      expect(decision.response.headers.has("vary")).toBe(false);
      expect(decision.response.headers.has("set-cookie")).toBe(false);
    }
  });

  it("막는 나라는 옮기지 않고 안내를 바로 준다", () => {
    const decision = secureOf("http://crossfate.app/", "CN");
    expect(decision.kind).toBe("respond");
    if (decision.kind !== "respond") return;
    expect(decision.response.status).toBe(451);
  });

  it("나라 서명을 읽는 진입점도 같은 답을 낸다", async () => {
    const decision = await decideEntryWithRelay(new Request("http://crossfate.app/bell"), "KR", { ...ON, OWNER_SECRET: "test-only" });
    expect(decision.kind).toBe("respond");
    if (decision.kind !== "respond") return;
    expect(decision.response.headers.get("location")).toBe("https://crossfate.app/bell");
  });
});
