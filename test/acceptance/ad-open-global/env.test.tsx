// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * ad-open-global 위젯 인수 시험(jsdom)이 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.tsx` 파일에 있다.
 * 화면이나 서버 응답 내용에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 * SSV 서명 대역(`createTestSsvSigner`)은 테스트 계획 4절대로 node 루트에서만 쓰므로 여기서 부르지 않는다.
 */

import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import { adModeEnv, fakeRewardedAdDriver } from "@/test-support/ad-unlock";

import { AD_REQUESTS_PATH, T0 } from "./support/constants";
import { holdSessionStorage, installIntersectionObserver, pushSpy, refreshSpy, resetBrowserDoubles, reveal } from "./support/doubles";
import { fakeAdServer } from "./support/fake-server";
import {
  advance,
  bodyText,
  flush,
  installGa4,
  installGtagProbe,
  norm,
  parseHtml,
  React,
  renderWithConsent,
  resetAdWorld,
  resetAnalyticsForTest,
  settle,
  useAdClock,
  userParams,
} from "./support/helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/doubles")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

afterEach(() => {
  resetAdWorld();
});

describe("env: 모듈 대체와 import", () => {
  it("env: server-only 대체가 서서 server-only 를 불러오는 페이지 상태 모듈을 import 할 수 있다", async () => {
    const loaded = await settle(() => import("@/server/ad-unlock/page-state"));

    expect(loaded.ok, loaded.ok ? "" : String(loaded.error)).toBe(true);
  });

  it("env: 광고 드라이버 대역·모드 환경·메모리 저장소·동의 렌더·GA4 대역·분석 초기화를 import 할 수 있다", () => {
    expect(typeof fakeRewardedAdDriver).toBe("function");
    expect(typeof adModeEnv).toBe("function");
    expect(typeof createMemoryAdUnlockStore).toBe("function");
    expect(typeof renderWithConsent).toBe("function");
    expect(typeof installGtagProbe).toBe("function");
    expect(typeof resetAnalyticsForTest).toBe("function");
  });

  it("env: 광고 드라이버 대역의 prepare 는 받은 입력을 쌓고 배열로 준 결과를 차례로 내며 준비된 광고의 show 횟수를 shows 로 센다", async () => {
    const driver = fakeRewardedAdDriver(["no_fill", "closed_after_grant"]);

    const first = await driver.prepare({ unitPath: "/1/a", customData: "x" });
    const second = await driver.prepare({ unitPath: "/1/a", customData: "y" });

    expect(first).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(second.kind).toBe("prepared");
    expect(driver.shows).toBe(0);
    const outcome = second.kind === "prepared" ? await second.show() : null;
    expect(outcome).toEqual({ kind: "closed_after_grant" });
    expect(driver.shows).toBe(1);
    expect(driver.calls.map((call) => call.customData)).toEqual(["x", "y"]);
  });

  it("env: next/navigation 대체의 useRouter 는 늘 같은 객체이고 push·refresh 호출을 기록한다", async () => {
    const { useRouter } = await import("@/node_modules/next/navigation.js");

    useRouter().push("/result/x/checkout");
    useRouter().refresh();

    expect(useRouter()).toBe(useRouter());
    expect(pushSpy.mock.calls).toEqual([["/result/x/checkout"]]);
    expect(refreshSpy).toHaveBeenCalledTimes(1);
  });

  it("env: 동의 문맥으로 링크를 그리면 그 링크가 문서에 있다", () => {
    const { container } = renderWithConsent(React.createElement("a", { href: "/birth" }, "생년월일 입력"), { locale: "ko", initialConsent: "granted" });

    expect(container.querySelector("a")?.getAttribute("href")).toBe("/birth");
  });
});

describe("env: 브라우저 대역", () => {
  it("env: reveal 은 관찰 중인 요소의 콜백에 비율을 보내고 걷으면 IntersectionObserver 가 놓기 전으로 돌아온다", () => {
    const hadObserver = "IntersectionObserver" in window;
    installIntersectionObserver();
    const target = document.createElement("p");
    const seen: number[] = [];
    new IntersectionObserver((entries) => seen.push(...entries.map((entry) => entry.intersectionRatio))).observe(target);

    reveal(target, 0.4);
    reveal(target, 0.6);
    resetBrowserDoubles();

    expect(seen).toEqual([0.4, 0.6]);
    expect("IntersectionObserver" in window).toBe(hadObserver);
  });

  it("env: sessionStorage 값을 적어 두고 비운 뒤 걷으면 앞의 값이 돌아온다", () => {
    window.sessionStorage.setItem("env-key", "before");

    const held = holdSessionStorage();
    expect(window.sessionStorage.length).toBe(0);
    window.sessionStorage.setItem("during", "1");
    held.restore();

    expect(window.sessionStorage.getItem("env-key")).toBe("before");
    expect(window.sessionStorage.getItem("during")).toBeNull();
    window.sessionStorage.clear();
  });

  it("env: GA4 대역은 동의한 문맥에서 직접 부른 gtag 이벤트를 모으고 기본 칸을 뺀 매개변수를 낸다", () => {
    const ga4 = installGa4();

    (window as unknown as { gtag: (...args: unknown[]) => void }).gtag("event", "home_view", { layout: "dashboard", page_location: "https://crossfate.example/" });

    expect(ga4.eventsNamed("home_view")).toHaveLength(1);
    expect(userParams(ga4.eventsNamed("home_view")[0])).toEqual({ layout: "dashboard" });
  });
});

describe("env: 가짜 서버", () => {
  it("env: 요청 API 를 부르면 fetch 가 바뀐 채로 요청이 method·path 로 쌓이고 상태 코드가 숫자인 Response 가 온다", async () => {
    const original = globalThis.fetch;
    const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
    expect(globalThis.fetch).not.toBe(original);

    const response = await fetch(AD_REQUESTS_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ product: "luck-deep", subjectId: "Renv0001", locale: "ko" }),
    });

    expect(response).toBeInstanceOf(Response);
    expect(typeof response.status).toBe("number");
    expect(server.requests).toEqual([{ method: "POST", path: AD_REQUESTS_PATH }]);
  });

  it("env: offline 이면 처리기를 부르지 않고 Failed to fetch TypeError 로 reject 하며 요청은 기록에 남는다", async () => {
    const store = createMemoryAdUnlockStore();
    const server = fakeAdServer({ store });
    server.mode = "offline";

    const failure = await fetch(`${AD_REQUESTS_PATH}/${"c".repeat(32)}`).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(TypeError);
    expect((failure as Error).message).toBe("Failed to fetch");
    expect(server.requests).toEqual([{ method: "GET", path: `${AD_REQUESTS_PATH}/${"c".repeat(32)}` }]);
    expect(await store.listRequestRows()).toEqual([]);
  });

  it("env: 광고 열기 밖 주소는 원래 fetch 로 넘기고 기록하지 않으며 걷으면 fetch 가 돌아온다", async () => {
    const original = globalThis.fetch;
    const passed: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      passed.push(String(input));
      return new Response(null, { status: 204 });
    }) as typeof fetch;
    const below = globalThis.fetch;

    const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
    await fetch("https://www.google-analytics.com/g/collect");
    server.restore();

    expect(passed).toEqual(["https://www.google-analytics.com/g/collect"]);
    expect(server.requests).toEqual([]);
    expect(globalThis.fetch).toBe(below);
    globalThis.fetch = original;
  });
});

describe("env: 글·HTML·시간 도우미", () => {
  it("env: norm 은 공백 문자 연속을 하나로 접고 앞뒤를 뗀다", () => {
    expect(norm("  광고   보고\n\t열기 ")).toBe("광고 보고 열기");
  });

  it("env: bodyText 는 header·footer 글을 빼고 본문 글만 접어 낸다", () => {
    const doc = parseHtml("<html><body><header>머리</header><main> 본문 \n 글 </main><footer>환불 정책</footer></body></html>");

    expect(bodyText(doc)).toBe("본문 글");
  });

  it("env: 가짜 타이머는 T0 에서 시작하고 앞당긴 만큼만 setTimeout 이 돌며 flush 는 멈추지 않는다", async () => {
    useAdClock();
    let fired = 0;
    setTimeout(() => {
      fired += 1;
    }, 1000);

    expect(new Date().toISOString()).toBe(T0);
    await flush();
    expect(fired).toBe(0);
    await advance(999);
    expect(fired).toBe(0);
    await advance(1);
    expect(fired).toBe(1);
  });

  it("env: 동의 없이 그린 빈 요소도 render 로 문서에 붙는다", () => {
    const { container } = render(React.createElement("div", { "data-ux-key": "ux.ad_open_global.env" }));

    expect(container.querySelectorAll('[data-ux-key="ux.ad_open_global.env"]')).toHaveLength(1);
  });
});
