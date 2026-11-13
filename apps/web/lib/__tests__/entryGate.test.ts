import { describe, expect, it } from "vitest";

import { ACCESS_COUNTRY_HEADER } from "../geo/access-country";
import { decideEntry, type EntryGateEnv } from "../geo/entry-gate";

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
    expect(decision.response.headers.get("vary")).toBe("Accept-Language");
    expect(decision.response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("Next 정적 파일과 api 와 정적 자산 요청은 이동 없이 넘긴다", () => {
    for (const path of ["/_next/static/x.js", "/api/open-step/open", "/robots.txt", "/types/a.webp"]) {
      expect(decideEntry(request(path, { headers: EN_HEADERS }), "US", ON).kind, path).toBe("forward");
    }
  });

  it("RSC·서버 액션·프리패치 머리가 있는 요청은 이동 없이 넘긴다", () => {
    for (const header of ["rsc", "next-action", "next-router-prefetch", "next-router-state-tree"]) {
      const decision = decideEntry(request("/", { headers: { ...EN_HEADERS, [header]: "1" } }), "US", ON);
      expect(decision.kind, header).toBe("forward");
    }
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
