// @vitest-environment node
/**
 * 인수 테스트가 화면과 요청 시험에 쓰는 도구(web-modules.ts·fetch-swap.ts)가 약속한 대로 움직이는지 확인하는 파일이다.
 * apps/web 의 react 로 만든 요소가 react-dom/server 로 HTML 이 되는지,
 * 바꿔 끼운 fetch 가 오프라인 거부·풀기 전까지 대기·openReport 응답·외부 호스트 차단을 하는지를 본다.
 * 실제 openReport 의 동작은 단언하지 않는다. 구현 task 가 채워도 이 파일이 깨지면 안 되기 때문이다.
 * 외부 네트워크로는 나가지 않는다. 허용 호스트로 보내는 경우도 바꾸기 전 fetch 를 가짜로 두고 그 호출을 센다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { OpenReportResult, httpStatusOf, openReport } from "@/server/open-step/open-report";

import {
  fetchFromOpenReport,
  stubFetch,
  stubFetchBlockExternal,
  stubFetchOffline,
  stubFetchPending,
} from "./support/fetch-swap";
import { React, renderToHtml } from "./support/web-modules";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("env: apps/web 의 react 를 루트 시험에서 쓰기", () => {
  it("env: 상태를 쓰는 컴포넌트를 renderToHtml 로 그리면 초기 상태가 담긴 HTML 문자열이 나온다", () => {
    function Greeting() {
      const [name] = React.useState("초기 이름");
      return React.createElement("p", { "data-ux-key": "greeting" }, name);
    }

    expect(renderToHtml(React.createElement(Greeting))).toBe('<p data-ux-key="greeting">초기 이름</p>');
  });
});

describe("env: 바꿔 끼운 fetch", () => {
  it("env: stubFetchOffline 으로 바꾼 fetch 를 부르면 Failed to fetch 메시지의 TypeError 로 거부된다", async () => {
    const fn = stubFetchOffline();

    await expect(fetch("/api/open-step/open", { method: "POST" })).rejects.toMatchObject({
      name: "TypeError",
      message: "Failed to fetch",
    });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("env: stubFetchPending 으로 바꾼 fetch 는 release 를 부르기 전에는 끝나지 않고 부른 뒤에는 준 응답이 나온다", async () => {
    const { release } = stubFetchPending();
    let settled = false;
    const pending = fetch("/api/open-step/open", { method: "POST" }).then((response) => {
      settled = true;
      return response;
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(settled).toBe(false);

    release(new Response("응답 본문"));
    expect(await (await pending).text()).toBe("응답 본문");
  });
});

describe("env: fetchFromOpenReport", () => {
  it("env: POST 본문의 product 와 subjectId 가 openReport 의 입력으로, 요청 객체가 두 번째 인자로 넘어간다", async () => {
    const fakeOpenReport = vi.fn<typeof openReport>(async () => ({ status: "error", code: "not_found" }));
    stubFetch(fetchFromOpenReport(fakeOpenReport, () => 404));

    await fetch("/api/open-step/open", {
      method: "POST",
      body: JSON.stringify({ product: "luck-deep", subjectId: "luck-subject-a" }),
    });

    expect(fakeOpenReport).toHaveBeenCalledTimes(1);
    const [input, request] = fakeOpenReport.mock.calls[0] ?? [];
    expect(input).toEqual({ product: "luck-deep", subjectId: "luck-subject-a" });
    expect(request).toBeInstanceOf(Request);
    expect(new URL(request?.url ?? "").pathname).toBe("/api/open-step/open");
  });

  it("env: openReport 가 낸 결과가 httpStatusOf 가 정한 상태 코드의 JSON 응답으로 돌아온다", async () => {
    const result: OpenReportResult = { status: "error", code: "not_openable" };
    const fakeHttpStatusOf = vi.fn<typeof httpStatusOf>(() => 409);
    stubFetch(fetchFromOpenReport(async () => result, fakeHttpStatusOf));

    const response = await fetch("/api/open-step/open", {
      method: "POST",
      body: JSON.stringify({ product: "match-deep", subjectId: "match-subject-a" }),
    });

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual(result);
    expect(fakeHttpStatusOf).toHaveBeenCalledWith(result);
  });
});

describe("env: stubFetchBlockExternal", () => {
  const PAYMENT_URL = "https://api.example.com/v1/payments/cancel";
  const LOOKALIKE_URL = "http://localhost.example.com/";

  it("env: 외부 호스트 요청은 거부되고 막은 주소가 blocked 에 남으며 원래 fetch 는 불리지 않는다", async () => {
    const original = vi.fn<typeof fetch>(async () => new Response("원래 fetch 응답"));
    vi.stubGlobal("fetch", original);
    const { blocked } = stubFetchBlockExternal();

    const attempts = await Promise.allSettled([fetch(PAYMENT_URL, { method: "POST" }), fetch(LOOKALIKE_URL)]);

    expect(attempts.map((attempt) => attempt.status)).toEqual(["rejected", "rejected"]);
    expect(blocked).toEqual([PAYMENT_URL, LOOKALIKE_URL]);
    expect(original).not.toHaveBeenCalled();
  });

  it("env: localhost 와 127.0.0.1 요청은 막지 않고 바꾸기 전의 fetch 로 보낸다", async () => {
    const original = vi.fn<typeof fetch>(async () => new Response("원래 fetch 응답"));
    vi.stubGlobal("fetch", original);
    const { blocked } = stubFetchBlockExternal();

    const local = await fetch("http://localhost:3000/api/open-step/open");
    const loopback = await fetch("http://127.0.0.1:8787/");

    expect(await local.text()).toBe("원래 fetch 응답");
    expect(await loopback.text()).toBe("원래 fetch 응답");
    expect(original.mock.calls.map(([input]) => String(input))).toEqual([
      "http://localhost:3000/api/open-step/open",
      "http://127.0.0.1:8787/",
    ]);
    expect(blocked).toEqual([]);
  });

  it("env: 상대 주소로 부른 요청은 바꾸기 전의 fetch 에 http://localhost 기준으로 푼 절대 주소가 넘어간다", async () => {
    const original = vi.fn<typeof fetch>(async () => new Response("원래 fetch 응답"));
    vi.stubGlobal("fetch", original);
    stubFetchBlockExternal();

    await fetch("/api/open-step/open", { method: "POST" });

    expect(original.mock.calls.map(([input]) => String(input))).toEqual(["http://localhost/api/open-step/open"]);
  });
});
