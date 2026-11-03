// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * jsdom 환경에서 위젯 인수 시험이 쓸 도구가 서는지 확인하는 파일이다.
 * 아래 일곱 가지를 본다.
 * - apps/web 에서 빌린 React 로 만든 요소를 @testing-library/react 가 그린다. 훅을 쓰는 컴포넌트도 같은 react 한 벌로 돈다.
 * - cleanup 을 부르면 그린 요소가 문서에서 사라진다.
 * - shared.ts 로 픽스처와 금지 목록 도우미를 가져온다. jsdom 환경 안에서 JSDOM 을 다시 만드는 htmlToText 도 돈다.
 * - shared.ts 로 가져온 phrasesIn 이 그려진 요소의 aria-label 에서 문구를 찾는다.
 * - jsdom 환경에서 전역 fetch 를 바꿔 끼우고 되돌릴 수 있다.
 * - jsdom 환경에서 fetchFromOpenReport 로 끼운 fetch 에 POST 하면 가짜 openReport 가 정한 응답이 돌아온다.
 * - jsdom 환경에서 MutationObserver 기록 도우미가 변화를 배달 단위로 쌓고 배달 순간의 문서 상태를 함께 남긴다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 * 실제 화면 코드의 동작은 단언하지 않는다. 구현 task 가 채워도 이 파일이 깨지면 안 되기 때문이다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { httpStatusOf, openReport } from "@/server/open-step/open-report";

import {
  FIXTURE_SUBJECTS,
  React,
  fetchFromOpenReport,
  fixtureReport,
  leakedFragments,
  phrasesIn,
  recordMutations,
  splitSentences,
  stubFetch,
} from "./support/shared";

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("env: jsdom 에서 요소 그리기", () => {
  it("env: div 를 그리고 data-ux-key 로 찾으면 HTMLDivElement 가 나온다", () => {
    const { container } = render(<div data-ux-key="x" />);

    expect(container.querySelector('[data-ux-key="x"]')).toBeInstanceOf(HTMLDivElement);
  });

  it("env: cleanup 을 부르면 그려 둔 요소가 문서에서 사라진다", () => {
    render(<div data-ux-key="x" />);
    expect(document.querySelector('[data-ux-key="x"]')).not.toBeNull();

    cleanup();

    expect(document.querySelector('[data-ux-key="x"]')).toBeNull();
  });

  it("env: 상태를 쓰는 컴포넌트의 버튼을 누르면 바뀐 상태가 그려진다", () => {
    function Counter() {
      const [count, setCount] = React.useState(0);
      return (
        <button type="button" data-ux-key="counter" onClick={() => setCount(count + 1)}>
          눌린 횟수 {count}
        </button>
      );
    }
    const { container } = render(<Counter />);
    const button = container.querySelector('[data-ux-key="counter"]') as HTMLButtonElement;

    fireEvent.click(button);

    expect(button.textContent).toBe("눌린 횟수 1");
  });
});

describe("env: shared.ts 로 가져온 지원 모듈", () => {
  const [standardSubjectId] = FIXTURE_SUBJECTS["luck-deep"];

  it("env: luck-deep 표준 픽스처를 읽으면 섹션 셋을 담은 리포트가 나온다", () => {
    expect(fixtureReport("luck-deep", standardSubjectId)?.sections).toHaveLength(3);
  });

  it("env: 그려진 요소의 innerHTML 을 leakedFragments 로 검색하면 첫 섹션 문장 셋이 모두 나온다", () => {
    const firstBody = fixtureReport("luck-deep", standardSubjectId)?.sections[0]?.body ?? "";
    const { container } = render(<p>{firstBody}</p>);

    expect(leakedFragments(container.innerHTML)).toEqual(splitSentences(firstBody));
    expect(splitSentences(firstBody)).toHaveLength(3);
  });

  it("env: 문구가 aria-label 에만 있어도 shared.ts 로 가져온 phrasesIn 이 그려진 요소에서 그 문구를 찾는다", () => {
    // 버튼 글자는 열기뿐이라 문구가 나오면 aria-label 에서 읽힌 것이다.
    const { container } = render(
      <button type="button" aria-label="결제한 사람만 열 수 있어요">
        열기
      </button>,
    );

    expect(phrasesIn(container, ["결제한 사람만"])).toEqual(["결제한 사람만"]);
  });
});

describe("env: jsdom 에서 fetch 바꿔 끼우기", () => {
  it("env: stubFetch 로 바꾼 fetch 를 부르면 handler 가 만든 응답이 나온다", async () => {
    const fn = stubFetch(async () => Response.json({ status: "opened" }));

    const response = await fetch("/api/open-step/open", { method: "POST" });

    expect(await response.json()).toEqual({ status: "opened" });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("env: unstubAllGlobals 를 부르면 fetch 가 바꾸기 전의 함수로 돌아온다", () => {
    const original = globalThis.fetch;
    stubFetch(async () => new Response("가짜 응답"));
    expect(globalThis.fetch).not.toBe(original);

    vi.unstubAllGlobals();

    expect(globalThis.fetch).toBe(original);
  });
});

describe("env: jsdom 에서 fetchFromOpenReport", () => {
  const [standardSubjectId] = FIXTURE_SUBJECTS["luck-deep"];

  it("env: fetchFromOpenReport 로 끼운 fetch 에 POST 하면 가짜 openReport 의 결과가 가짜 httpStatusOf 의 상태 코드와 JSON 으로 돌아온다", async () => {
    // 요청 본문의 subjectId 가 openReport 까지 닿아야 not_openable 이 나온다.
    const fakeOpenReport = vi.fn<typeof openReport>(async (input) => ({
      status: "error",
      code: input.subjectId === standardSubjectId ? "not_openable" : "not_found",
    }));
    const fakeHttpStatusOf = vi.fn<typeof httpStatusOf>(() => 409);
    stubFetch(fetchFromOpenReport(fakeOpenReport, fakeHttpStatusOf));

    const response = await fetch("/api/open-step/open", {
      method: "POST",
      body: JSON.stringify({ product: "luck-deep", subjectId: standardSubjectId }),
      headers: { "content-type": "application/json" },
    });

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ status: "error", code: "not_openable" });
  });
});

describe("env: jsdom 에서 MutationObserver 기록", () => {
  // span 을 더한 변화가 배달되길 마이크로태스크 하나만큼 기다린 뒤에 b 를 더하고 멈춘다.
  // probe 는 그때그때 root 의 자식 수를 읽는다.
  async function recordSpanThenBold() {
    const root = document.createElement("div");
    const span = document.createElement("span");
    const bold = document.createElement("b");
    const recorder = recordMutations(root, () => root.children.length);

    root.append(span);
    await Promise.resolve();
    root.append(bold);

    return { span, bold, batches: recorder.stop() };
  }

  it("env: recordMutations 를 건 뒤 요소 하나를 더하고 stop 하면 그 요소를 더한 변화 한 건이 배치 하나로 남는다", () => {
    const root = document.createElement("div");
    const span = document.createElement("span");
    const recorder = recordMutations(root);

    // 배달을 기다리지 않고 바로 멈춰서 takeRecords 로 꺼낸 변화를 본다.
    root.append(span);
    const batches = recorder.stop();

    expect(batches).toHaveLength(1);
    expect(batches[0]?.records).toHaveLength(1);
    expect(batches[0]?.records[0]?.addedNodes).toHaveLength(1);
    expect(batches[0]?.records[0]?.addedNodes[0]).toBe(span);
  });

  it("env: 첫 변화가 배달된 뒤 요소를 하나 더 더하고 stop 하면 배치가 둘이고 각 배치에는 자기 요소를 더한 변화 한 건씩만 담긴다", async () => {
    const { span, bold, batches } = await recordSpanThenBold();

    expect(batches.map((batch) => batch.records.length)).toEqual([1, 1]);
    expect(batches[0]?.records[0]?.addedNodes[0]).toBe(span);
    expect(batches[1]?.records[0]?.addedNodes[0]).toBe(bold);
  });

  it("env: 첫 변화가 배달된 뒤 요소를 하나 더 더하고 stop 하면 seen 은 첫 배치에서 자식 1개 둘째 배치에서 자식 2개로 읽힌다", async () => {
    const { batches } = await recordSpanThenBold();

    expect(batches.map((batch) => batch.seen)).toEqual([1, 2]);
  });
});
