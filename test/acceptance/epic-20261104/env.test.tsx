// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * epic-20261104 위젯 인수 시험이 jsdom 환경에서 기대는 도구가 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않고 `env:` 로 시작한다. 실제 화면 코드의 동작은 단언하지 않는다.
 * TASK-0a 스텁 위에서도 green 이어야 해서 화면 렌더와 문구 머리 단언은 여기서 부르지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import { assertGa4HeadAlive, customParams, eventCalls, installGa4, installGa4Blocked, type Ga4Probe } from "./support/ga4";
import { installNetworkRecorder, resetNetworkRecorder } from "./support/network";
import { installIntersectionObserverStub, resetIntersectionObserverStub, thresholdsOf } from "./support/observer";
import { focusOn, press, pressEnter, pressSpace, pressTab } from "./support/press";
import { installClipboardStub, installKakaoStub, resetShareStubs, setNativeShare } from "./support/share";
import { sqliteD1ModuleForJsdom } from "./support/jsdom-sqlite";
import * as shared from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const probes: Ga4Probe[] = [];

afterEach(cleanup);
afterEach(() => {
  for (const probe of probes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetShareStubs();
  resetNetworkRecorder();
  document.body.innerHTML = "";
});

function gtagOf(): ((...args: unknown[]) => void) | undefined {
  return (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
}

describe("env: GA4 대역", () => {
  it("env: trackEvent 로 result_section_open 을 보내면 대역이 그 한 건을 이벤트로 센다", () => {
    const probe = installGa4();
    probes.push(probe);

    trackEvent("result_section_open", { section: "love" });

    expect(eventCalls(probe).map((call) => call.name)).toEqual(["result_section_open"]);
  });

  it("env: 대역을 거둔 뒤 보낸 result_section_open 은 거둔 대역에 쌓이지 않는다", () => {
    const probe = installGa4();
    probe.restore();

    trackEvent("result_section_open", { section: "love" });

    expect(eventCalls(probe)).toEqual([]);
  });

  it("env: gtag config 호출이 섞여도 이벤트로 세는 것은 trackEvent 가 보낸 한 건뿐이다", () => {
    const probe = installGa4();
    probes.push(probe);

    gtagOf()?.("config", "G-TEST1234");
    trackEvent("result_section_open", { section: "love" });

    expect(probe.calls.some((call) => call.command === "config")).toBe(true);
    expect(eventCalls(probe).map((call) => call.name)).toEqual(["result_section_open"]);
  });

  it("env: 이벤트 매개변수에서 GA4 기본 칸 여섯을 빼면 사용자 정의 매개변수 section 만 남는다", () => {
    const probe = installGa4();
    probes.push(probe);

    trackEvent("result_section_open", { section: "love" });

    const [call] = eventCalls(probe);
    expect(Object.keys(customParams(call as NonNullable<typeof call>))).toEqual(["section"]);
  });

  it("env: 기본 칸 여섯과 사용자 칸이 섞인 호출에서 customParams 는 사용자 칸만 남긴다", () => {
    const call = {
      command: "event",
      name: "invite_submit",
      params: {
        page_location: "https://crossfate.app/ko",
        page_referrer: "",
        page_title: "t",
        event_callback: () => undefined,
        event_timeout: 2000,
        transport_type: "beacon",
        role: "guest",
      },
    };

    expect(customParams(call)).toEqual({ role: "guest" });
  });

  it("env: 머리 단언은 대역이 result_section_open 한 건을 잡으면 통과한다", () => {
    expect(() => assertGa4HeadAlive()).not.toThrow();
  });
});

describe("env: GA4 차단 판", () => {
  it("env: gtag 없음 판에서는 window.gtag 가 없어도 trackEvent 가 던지지 않는다", () => {
    probes.push(installGa4Blocked("no-gtag"));

    expect(gtagOf()).toBeUndefined();
    expect(() => trackEvent("result_section_open", { section: "love" })).not.toThrow();
  });

  it("env: 콜백을 안 부르는 판에서는 event_callback 이 시간이 지나도 불리지 않는다", async () => {
    probes.push(installGa4Blocked("no-callback"));
    let called = 0;

    gtagOf()?.("event", "x", { event_callback: () => (called += 1) });
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(called).toBe(0);
  });

  it("env: 기본 판에서는 같은 event_callback 이 바로 이어 불린다", async () => {
    probes.push(installGa4());
    let called = 0;

    gtagOf()?.("event", "x", { event_callback: () => (called += 1) });
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(called).toBe(1);
  });

  it("env: 던지는 판에서는 gtag 를 부를 때마다 던진다", () => {
    probes.push(installGa4Blocked("throws"));

    expect(() => gtagOf()?.("event", "x")).toThrow("gtag blocked");
  });
});

describe("env: 관찰자 대역", () => {
  it("env: 관찰 중인 대상에 isIntersecting 참과 비율 0.6 으로 fire 하면 콜백이 한 번 불리고 인자가 그대로다", () => {
    const stub = installIntersectionObserverStub();
    const callback = vi.fn();
    const target = document.createElement("div");
    new IntersectionObserver(callback, { threshold: 0.5 }).observe(target);

    stub.fire(target, { isIntersecting: true, intersectionRatio: 0.6 });

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith([{ target, isIntersecting: true, intersectionRatio: 0.6 }], stub.instances[0]);
  });

  it("env: threshold 를 배열로 주거나 안 준 관찰자도 만든 순서대로 기록된 threshold 를 돌려준다", () => {
    const stub = installIntersectionObserverStub();
    new IntersectionObserver(vi.fn(), { threshold: 0.5 });
    new IntersectionObserver(vi.fn(), { threshold: [0.2, 0.8] });
    new IntersectionObserver(vi.fn());

    expect(thresholdsOf(stub)).toEqual([0.5, [0.2, 0.8], undefined]);
  });

  it("env: 되돌리면 IntersectionObserver 전역이 다시 없다", () => {
    installIntersectionObserverStub();
    expect(typeof IntersectionObserver).toBe("function");

    resetIntersectionObserverStub();

    expect(typeof IntersectionObserver).toBe("undefined");
  });
});

describe("env: 네트워크 기록 대역", () => {
  it("env: fetch('/x') 를 직접 부르면 fetch 한 건이 기록되고 실제 네트워크에는 닿지 않는다", async () => {
    const recorder = installNetworkRecorder();

    const response = await fetch("/x");

    expect(recorder.requests).toEqual([{ kind: "fetch", url: "/x", method: "GET" }]);
    expect(response.status).toBe(200);
  });

  it("env: fetch 에 method 를 주면 그 method 로 기록된다", async () => {
    const recorder = installNetworkRecorder();

    await fetch("/api/x", { method: "POST" });

    expect(recorder.requests).toEqual([{ kind: "fetch", url: "/api/x", method: "POST" }]);
  });

  it("env: XMLHttpRequest open 을 부르면 xhr 한 건이 기록된다", () => {
    const recorder = installNetworkRecorder();

    new XMLHttpRequest().open("POST", "/y");

    expect(recorder.requests).toEqual([{ kind: "xhr", url: "/y", method: "POST" }]);
  });

  it("env: sendBeacon 을 부르면 beacon 한 건이 기록되고 true 를 낸다", () => {
    const recorder = installNetworkRecorder();

    const accepted = navigator.sendBeacon("/beacon", "x");

    expect(accepted).toBe(true);
    expect(recorder.requests).toEqual([{ kind: "beacon", url: "/beacon" }]);
  });

  it("env: EventSource 를 만들면 eventsource 한 건이 기록된다", () => {
    const recorder = installNetworkRecorder();

    new EventSource("/stream");

    expect(recorder.requests).toEqual([{ kind: "eventsource", url: "/stream" }]);
  });

  it("env: 실패 판에서 fetch 는 TypeError 로 reject 하고 호출은 그대로 기록된다", async () => {
    const recorder = installNetworkRecorder("fail");

    await expect(fetch("/x")).rejects.toBeInstanceOf(TypeError);

    expect(recorder.requests).toEqual([{ kind: "fetch", url: "/x", method: "GET" }]);
  });

  it("env: 실패 판에서 XMLHttpRequest open 은 던지고 sendBeacon 은 false 를 낸다", () => {
    const recorder = installNetworkRecorder("fail");

    expect(() => new XMLHttpRequest().open("GET", "/y")).toThrow("네트워크 호출 실패");
    expect(navigator.sendBeacon("/beacon")).toBe(false);
    expect(recorder.requests.map((request) => request.kind)).toEqual(["xhr", "beacon"]);
  });

  it("env: 실패 판에서 EventSource 는 만든 직후 마이크로태스크에서 onerror 를 부른다", async () => {
    installNetworkRecorder("fail");
    const onerror = vi.fn();
    const source = new EventSource("/stream");
    source.onerror = onerror;

    expect(onerror).not.toHaveBeenCalled();
    await Promise.resolve();

    expect(onerror).toHaveBeenCalledTimes(1);
  });

  it("env: 되돌리면 fetch·XMLHttpRequest open 이 원래 함수이고 sendBeacon·EventSource 는 다시 없다", () => {
    const originalFetch = globalThis.fetch;
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;
    installNetworkRecorder();
    expect(globalThis.fetch).not.toBe(originalFetch);

    resetNetworkRecorder();

    expect(globalThis.fetch).toBe(originalFetch);
    expect(XMLHttpRequest.prototype.open).toBe(originalOpen);
    expect(XMLHttpRequest.prototype.send).toBe(originalSend);
    expect([typeof navigator.sendBeacon, typeof EventSource]).toEqual(["undefined", "undefined"]);
  });

  it("env: 대역을 겹쳐 놓고 되돌리면 맨 처음 fetch 로 돌아온다", () => {
    const originalFetch = globalThis.fetch;
    installNetworkRecorder();
    installNetworkRecorder("fail");

    resetNetworkRecorder();

    expect(globalThis.fetch).toBe(originalFetch);
  });
});

describe("env: 공유 대역", () => {
  it("env: 클립보드 기본 판에서 writeText 는 resolve 하고 받은 글을 기록한다", async () => {
    const clipboard = installClipboardStub();

    await expect(navigator.clipboard.writeText("https://crossfate.app/ko/match/m1")).resolves.toBeUndefined();

    expect(clipboard.writes).toEqual(["https://crossfate.app/ko/match/m1"]);
  });

  it("env: 클립보드 reject 판에서 writeText 는 reject 하고 reject 한 호출의 글도 기록한다", async () => {
    const clipboard = installClipboardStub();
    clipboard.rejectNext(new Error("거부"));

    await expect(navigator.clipboard.writeText("a")).rejects.toThrow("거부");
    await expect(navigator.clipboard.writeText("b")).resolves.toBeUndefined();

    expect(clipboard.writes).toEqual(["a", "b"]);
  });

  it("env: 항상 reject 하게 하면 모든 writeText 가 reject 한다", async () => {
    installClipboardStub().rejectAlways();

    await expect(navigator.clipboard.writeText("a")).rejects.toThrow("클립보드 쓰기 거부");
    await expect(navigator.clipboard.writeText("b")).rejects.toThrow("클립보드 쓰기 거부");
  });

  it("env: 카카오 대역에 sendDefault 를 부르면 호출 이름과 인자가 기록된다", () => {
    const kakao = installKakaoStub();
    const kakaoSdk = (window as unknown as { Kakao: { Share: { sendDefault: (args: unknown) => void } } }).Kakao;

    kakaoSdk.Share.sendDefault({ objectType: "feed" });

    expect(kakao.calls).toEqual([{ method: "sendDefault", args: [{ objectType: "feed" }] }]);
  });

  it("env: 카카오 대역은 init 을 부르기 전에는 isInitialized 가 false 이고 부른 뒤에는 true 다", () => {
    installKakaoStub();
    const sdk = (window as unknown as { Kakao: { init: (key: string) => void; isInitialized: () => boolean } }).Kakao;

    const before = sdk.isInitialized();
    sdk.init("key");

    expect([before, sdk.isInitialized()]).toEqual([false, true]);
  });

  it("env: navigator.share 를 켜면 함수이고 부르면 인자가 기록되며 끄면 undefined 다", async () => {
    const on = setNativeShare(true);
    expect(typeof navigator.share).toBe("function");
    await navigator.share({ url: "https://crossfate.app/" });
    expect(on.shared).toEqual([{ url: "https://crossfate.app/" }]);

    setNativeShare(false);

    expect(typeof navigator.share).toBe("undefined");
  });

  it("env: 공유 대역을 모두 되돌리면 clipboard·Kakao·navigator.share 가 다시 없다", () => {
    installClipboardStub();
    installKakaoStub();
    setNativeShare(true);

    resetShareStubs();

    expect([typeof navigator.clipboard, typeof (window as unknown as { Kakao?: unknown }).Kakao, typeof navigator.share]).toEqual([
      "undefined",
      "undefined",
      "undefined",
    ]);
  });
});

describe("env: 누름·키보드 도우미", () => {
  /** 누름·키 이벤트를 받은 순서대로 `log` 에 쌓고 클릭 때마다 글에 센 수를 적는 단추다. */
  function renderButton(props: { disabled?: boolean } = {}) {
    const log: string[] = [];
    function Pay() {
      const [pressed, setPressed] = React.useState(0);
      return (
        <button
          type="button"
          data-ux-key="x"
          disabled={props.disabled}
          onKeyDown={() => log.push("keydown")}
          onKeyUp={() => log.push("keyup")}
          onClick={() => {
            log.push("click");
            setPressed(pressed + 1);
          }}
        >
          Pay now {pressed}
        </button>
      );
    }
    const { container } = render(<Pay />);
    return { log, button: container.querySelector('[data-ux-key="x"]') as HTMLButtonElement };
  }

  it("env: press 로 단추를 누르면 처리기가 한 번 돌고 바뀐 글이 그려진다", () => {
    const { log, button } = renderButton();

    press(button);

    expect(log).toEqual(["click"]);
    expect(button.textContent).toBe("Pay now 1");
  });

  it("env: 비활성 단추를 press 로 눌러도 처리기가 돌지 않는다", () => {
    const { log, button } = renderButton({ disabled: true });

    press(button);

    expect(log).toEqual([]);
  });

  it("env: pressEnter 는 keydown, click, keyup 순으로 보내 처리기가 한 번 돈다", () => {
    const { log, button } = renderButton();

    pressEnter(button);

    expect(log).toEqual(["keydown", "click", "keyup"]);
    expect(button.textContent).toBe("Pay now 1");
  });

  it("env: 비활성 단추에 pressEnter 를 해도 click 은 따라오지 않는다", () => {
    const { log, button } = renderButton({ disabled: true });

    pressEnter(button);

    expect(log).not.toContain("click");
  });

  it("env: pressSpace 는 keydown, keyup 을 보낸 뒤 click 이 따라온다", () => {
    const { log, button } = renderButton();

    pressSpace(button);

    expect(log).toEqual(["keydown", "keyup", "click"]);
  });

  it("env: focusOn 뒤 document.activeElement 는 그 단추다", () => {
    const { button } = renderButton();

    focusOn(button);

    expect(document.activeElement).toBe(button);
  });

  it("env: 단추 둘에서 첫째에 포커스를 두고 pressTab 하면 포커스가 둘째로 간다", () => {
    const { container } = render(
      <div>
        <button type="button" id="first">
          첫째
        </button>
        <button type="button" id="second">
          둘째
        </button>
      </div>,
    );
    focusOn(container.querySelector("#first") as HTMLElement);

    const moved = pressTab();

    expect(moved?.id).toBe("second");
    expect(document.activeElement?.id).toBe("second");
  });
});

describe("env: 모음", () => {
  it("env: shared 모음이 대역·픽스처·앞 에픽 도우미를 한 경로로 내보낸다", () => {
    const names = [
      "installGa4",
      "thresholdsOf",
      "installClipboardStub",
      "installNetworkRecorder",
      "press",
      "epicKey",
      "ALL_COPY",
      "T_OLD",
      "isInFoldedRegion",
      "createLockedMatch",
      "installLocationRecorder",
      "resetLocationRecorder",
      "createEventLog",
      "found",
      "React",
      "renderToHtml",
    ];

    expect(names.filter((name) => (shared as Record<string, unknown>)[name] === undefined)).toEqual([]);
  });

  it("env: shared 모음은 context 와 copy-heads 를 내보내지 않는다", () => {
    const names = ["useCreatorBrowser", "useSalesOpenKo", "englishConfigModule", "assertResultCopy", "assertLegalCopy"];

    expect(names.filter((name) => name in shared)).toEqual([]);
  });
});

describe("env: jsdom D1 대체와 시험 진입점", () => {
  it("env: 대체 모듈의 sqliteD1 은 이관을 모두 적용해 readings·matches·purchases 표가 있다", async () => {
    const columns = await sqliteD1ModuleForJsdom.tableColumns(sqliteD1ModuleForJsdom.sqliteD1());

    expect(["readings", "matches", "purchases"].filter((table) => !(table in columns))).toEqual([]);
  });

  it("env: 대체 모듈의 sqliteD1UpTo(0) 은 이관을 하나도 적용하지 않아 표가 없다", async () => {
    expect(await sqliteD1ModuleForJsdom.tableColumns(sqliteD1ModuleForJsdom.sqliteD1UpTo(0))).toEqual({});
  });

  it("env: sqliteD1 모듈 대체를 건 채 fixtures 를 불러오면 fixtureDb 가 열리고 readings 표가 비어 있다", async () => {
    const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");

    const row = await fixtureDb().prepare("select count(*) as n from readings").first<{ n: number }>();

    expect(row?.n).toBe(0);
  });

  it("env: 진입점 전체를 불러와도 던지지 않고 lockedMatchPageElement 가 함수로 나온다", async () => {
    const entry = await import("@/test-support/epic-20261104");

    expect(typeof entry.lockedMatchPageElement).toBe("function");
  });

  it("env: jsdom 에서도 P1 결과로 초대를 만들고 P2 값을 제출하면 잠긴 궁합 하나가 생긴다", async () => {
    await shared.resetFixtureWorld();

    const locked = await shared.createLockedMatch();

    const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const row = await fixtureDb().prepare("select count(*) as n from matches").first<{ n: number }>();
    expect([locked.inviteId === locked.resultId, row?.n]).toEqual([true, 1]);
  });
});
