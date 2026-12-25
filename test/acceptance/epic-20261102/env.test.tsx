// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * epic-20261102 위젯 인수 시험이 jsdom 환경에서 기대는 도구가 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. 실제 화면 코드의 동작은 단언하지 않는다.
 * TASK-0a 스텁 위에서도 green 이어야 해서 `renderWithConsent` 와 문구 머리 단언은 여기서 부르지 않는다.
 * - 주소를 https://crossfate.app/ 로 두면 Domain=crossfate.app 쿠키가 읽힌다.
 * - @testing-library/react 로 그린 버튼을 누르면 누름 처리기가 돌고 바뀐 글이 그려진다.
 * - GA4 세기 도우미는 손으로 만든 상태에서 1·2·1 을 내고 새 문서처럼 초기화한 뒤 0 을 내며 쿠키는 남는다.
 * - 이동 기록 대역은 assign·replace·reload 를 기록하고 나머지 읽기는 실제 값에 맡기며 되돌릴 수 있다.
 * - 결제창 대역·기록기·ResizeObserver 대역이 기록한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { installResizeObserverStub, resetResizeObserverStub } from "./support/consent-render";
import {
  EPIC_KEY_NAMES,
  PAID_RESULT,
  React,
  clearAllCookies,
  countGa4Scripts,
  createEventLog,
  dataLayerCounts,
  freshDocument,
  ga4Total,
  installLocationRecorder,
  installRequestCounters,
  recordingOpener,
  requestCount,
  resetAnalyticsDoubles,
  resetLocationRecorder,
  viewEventCount,
} from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

afterEach(cleanup);
afterEach(() => {
  freshDocument();
  resetAnalyticsDoubles();
  resetLocationRecorder();
  resetResizeObserverStub();
  clearAllCookies();
});

function addGtagScript(): void {
  const script = document.createElement("script");
  script.src = "https://www.googletagmanager.com/gtag/js?id=G-TEST1234";
  document.head.appendChild(script);
}

describe("env: jsdom 주소와 쿠키", () => {
  it("env: 주소가 https://crossfate.app/ 이면 Domain=crossfate.app 으로 쓴 쿠키가 읽힌다", () => {
    document.cookie = "_ga=1; Domain=crossfate.app; Path=/";

    expect(window.location.href).toBe("https://crossfate.app/");
    expect(document.cookie).toContain("_ga=1");
  });
});

describe("env: jsdom 에서 누름 처리", () => {
  it("env: @testing-library/react 로 그린 버튼을 누르면 누름 처리기가 돌고 바뀐 글이 그려진다", () => {
    function Pay() {
      const [pressed, setPressed] = React.useState(0);
      return (
        <button type="button" data-ux-key="ux.open_to_unlock.04.pay_button" onClick={() => setPressed(pressed + 1)}>
          Pay now {pressed}
        </button>
      );
    }
    const { container } = render(<Pay />);
    const button = container.querySelector('[data-ux-key="ux.open_to_unlock.04.pay_button"]') as HTMLButtonElement;

    fireEvent.click(button);

    expect(button.textContent).toBe("Pay now 1");
  });
});

describe("env: GA4 요청 세기", () => {
  it("env: script 하나와 dataLayer 의 config·event 둘과 GA4 주소 fetch 하나를 주면 세기가 1·2·1 이고 합이 4 이다", async () => {
    addGtagScript();
    (window as unknown as { dataLayer: unknown[] }).dataLayer = [["config", "G-TEST1234"], ["event", "home_view", { layout: "dashboard" }]];
    installRequestCounters();

    await fetch("https://www.google-analytics.com/g/collect");

    expect(countGa4Scripts()).toBe(1);
    expect(dataLayerCounts().total).toBe(2);
    expect(requestCount()).toBe(1);
    expect(ga4Total()).toBe(4);
    expect(viewEventCount("home_view")).toBe(1);
  });

  it("env: 새 문서처럼 초기화하면 세기 셋이 0 이 되고 gtag·dataLayer·ga-disable 표지가 사라지며 쿠키는 남는다", async () => {
    addGtagScript();
    const bag = window as unknown as Record<string, unknown>;
    bag.dataLayer = [["config", "G-TEST1234"], ["event", "home_view", {}]];
    bag.gtag = () => undefined;
    bag["ga-disable-G-TEST1234"] = true;
    installRequestCounters();
    await fetch("https://www.google-analytics.com/g/collect");
    document.cookie = "analytics_consent_2=granted; Path=/";

    freshDocument();

    expect(countGa4Scripts()).toBe(0);
    expect(dataLayerCounts().total).toBe(0);
    expect(requestCount()).toBe(0);
    expect(ga4Total()).toBe(0);
    expect(bag.gtag).toBeUndefined();
    expect(bag.dataLayer).toBeUndefined();
    expect(bag["ga-disable-G-TEST1234"]).toBeUndefined();
    expect(document.cookie).toContain("analytics_consent_2=granted");
  });

  it("env: GA4 호스트가 아닌 주소로 fetch 하면 (ㄷ) 이 늘지 않는다", async () => {
    installRequestCounters();

    await fetch("https://crossfate.app/api/ping");

    expect(requestCount()).toBe(0);
  });

  it("env: sendBeacon 을 GA4 주소로 부르면 (ㄷ) 이 1 늘고 GA4 아닌 주소면 늘지 않는다", () => {
    installRequestCounters();

    navigator.sendBeacon("https://crossfate.app/api/ping");
    expect(requestCount()).toBe(0);
    navigator.sendBeacon("https://www.google-analytics.com/g/collect");

    expect(requestCount()).toBe(1);
  });

  it("env: XMLHttpRequest open 을 GA4 주소로 부르면 (ㄷ) 이 1 늘고 GA4 아닌 주소면 늘지 않는다", () => {
    installRequestCounters();
    const xhr = new XMLHttpRequest();

    xhr.open("GET", "https://crossfate.app/api/ping");
    expect(requestCount()).toBe(0);
    xhr.open("GET", "https://www.google-analytics.com/g/collect");

    expect(requestCount()).toBe(1);
  });

  it("env: Image 의 src 대입과 setAttribute src 를 GA4 주소로 부르면 (ㄷ) 이 각각 늘고 GA4 아닌 주소면 늘지 않는다", () => {
    installRequestCounters();
    const image = new Image();

    image.src = "https://crossfate.app/pixel.png";
    image.setAttribute("src", "https://crossfate.app/pixel.png");
    expect(requestCount()).toBe(0);
    image.src = "https://www.google-analytics.com/collect";
    expect(requestCount()).toBe(1);
    image.setAttribute("src", "https://www.google-analytics.com/collect");

    expect(requestCount()).toBe(2);
  });

  it("env: 대역을 걷는 restore 를 두 번 불러도 원래 전역이 그대로 남는다", () => {
    const originalFetch = globalThis.fetch;
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSetAttribute = Element.prototype.setAttribute;
    const counter = installRequestCounters();

    counter.restore();
    counter.restore();

    expect(globalThis.fetch).toBe(originalFetch);
    expect(XMLHttpRequest.prototype.open).toBe(originalOpen);
    expect(Element.prototype.setAttribute).toBe(originalSetAttribute);
    expect(typeof navigator.sendBeacon).toBe("undefined");
  });
});

describe("env: 이동 기록 대역", () => {
  it("env: location.href 에 주소를 대입하면 href 로 기록되고 실제로 이동하지 않는다", () => {
    const log = createEventLog();
    const recorder = installLocationRecorder(log);

    window.location.href = "https://pay.example/checkout";

    expect(recorder.href).toEqual(["https://pay.example/checkout"]);
    expect(log.entries.map((entry) => entry.kind)).toEqual(["location.href"]);
    recorder.restore();
    expect(window.location.href).toBe("https://crossfate.app/");
  });

  it("env: resetLocationRecorder 를 부르면 겹쳐 놓은 대역까지 한 번에 걷혀 원래 location 이 남는다", () => {
    const before = window.location;
    installLocationRecorder();
    installLocationRecorder();

    resetLocationRecorder();

    expect(window.location).toBe(before);
  });

  it("env: assign·replace·reload 를 부르면 인자와 횟수가 기록되고 기록기에도 차례로 쌓인다", () => {
    const log = createEventLog();
    const recorder = installLocationRecorder(log);

    window.location.assign("/birth");
    window.location.replace("/en");
    window.location.reload();

    expect(recorder.assign).toEqual(["/birth"]);
    expect(recorder.replace).toEqual(["/en"]);
    expect(recorder.reload).toBe(1);
    expect(log.entries.map((entry) => entry.kind)).toEqual(["location.assign", "location.replace", "location.reload"]);
    recorder.restore();
  });

  it("env: 기록하는 동안에도 href 와 origin 은 실제 값 그대로 읽힌다", () => {
    const recorder = installLocationRecorder();

    expect(window.location.href).toBe("https://crossfate.app/");
    expect(window.location.origin).toBe("https://crossfate.app");
    recorder.restore();
  });

  it("env: 되돌린 뒤에는 window.location 이 원래 객체다", () => {
    const before = window.location;
    const recorder = installLocationRecorder();

    recorder.restore();

    expect(window.location).toBe(before);
  });
});

describe("env: 결제 흐름 대역과 기록기", () => {
  it("env: 결제창 대역을 열면 인자가 쌓이고 준비한 응답이 나오며 기록기에 opener.open 이 남는다", async () => {
    const log = createEventLog();
    const opener = recordingOpener([PAID_RESULT], log);

    const result = await opener.open({ orderName: "x" } as never);

    expect(result).toEqual(PAID_RESULT);
    expect(opener.calls).toHaveLength(1);
    expect(log.entries.map((entry) => entry.kind)).toEqual(["opener.open"]);
  });

  it("env: 기록기에 gtag 호출을 먼저 쌓고 결제창 열기를 나중에 쌓으면 앞뒤를 묻는 답이 그 차례를 따른다", () => {
    const log = createEventLog();
    log.add("gtag.event");
    log.add("opener.open");

    expect(log.isBefore("gtag.event", "opener.open")).toBe(true);
    expect(log.isBefore("opener.open", "gtag.event")).toBe(false);
    expect(log.indexOf("opener.open")).toBe(1);
  });
});

describe("env: ResizeObserver 대역", () => {
  it("env: 요소를 관찰하면 높이 180 을 알리는 콜백이 바로 불리고 관찰한 요소가 남는다", () => {
    const stub = installResizeObserverStub();
    const heights: number[] = [];
    const target = document.createElement("div");

    new ResizeObserver((entries) => {
      heights.push(entries[0]?.contentRect.height ?? -1);
    }).observe(target);

    expect(heights).toEqual([180]);
    expect(stub.observed).toEqual([target]);
    stub.restore();
  });

  it("env: 되돌리면 jsdom 원래대로 ResizeObserver 가 없다", () => {
    installResizeObserverStub().restore();

    expect(typeof ResizeObserver).toBe("undefined");
  });

  it("env: resetResizeObserverStub 를 부르면 겹쳐 놓은 대역까지 한 번에 걷혀 ResizeObserver 가 없다", () => {
    installResizeObserverStub();
    installResizeObserverStub();

    resetResizeObserverStub();

    expect(typeof ResizeObserver).toBe("undefined");
  });
});

describe("env: shared.ts 로 가져온 지원 모듈", () => {
  it("env: 이 에픽 Key 이름 42개를 가져온다", () => {
    expect(EPIC_KEY_NAMES).toHaveLength(42);
  });
});
