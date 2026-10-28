// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * seo-geo-aeo 위젯 인수 시험이 기대는 jsdom 도구가 서는지 확인하는 파일이다.
 * - 서버에서 만든 HTML 을 컨테이너에 넣고 hydrateRoot 를 부르면 하이드레이션이 서고 console.error 가 없다.
 * - 하이드레이션된 버튼을 누르면 바뀐 상태가 그려진다.
 * - widget-shared.ts 가 seo 상수와 글 픽스처를 한 경로로 내보낸다.
 * 실제 화면 코드의 동작은 단언하지 않는다. 구현 task 가 채워도 이 파일이 깨지면 안 되기 때문이다.
 */

import { act, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GUIDE_FIXTURES, PROD_ORIGIN, React, ReactDOMServer, TYPE_SLUGS, pp, requireFromWeb } from "./support/widget-shared";

afterEach(cleanup);
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

function Counter() {
  const [count, setCount] = React.useState(0);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      눌린 횟수 {count}
    </button>
  );
}

describe("env: jsdom 에서 hydrateRoot", () => {
  it("env: 서버 HTML 을 컨테이너에 넣고 hydrateRoot 를 부르면 console.error 없이 서고 버튼 클릭이 상태를 바꾼다", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { hydrateRoot } = requireFromWeb("react-dom/client") as typeof import("react-dom/client");
    const container = document.createElement("div");
    container.innerHTML = ReactDOMServer.renderToString(<Counter />);
    document.body.append(container);
    const serverButton = container.querySelector("button");

    await act(async () => {
      hydrateRoot(container, <Counter />);
    });
    const button = container.querySelector("button") as HTMLButtonElement;
    await act(async () => {
      button.click();
    });

    expect(button).toBe(serverButton);
    expect(button.textContent).toBe("눌린 횟수 1");
    expect(errors).not.toHaveBeenCalled();
  });

  it("env: 서버 HTML 과 다른 문장으로 hydrateRoot 를 부르면 onRecoverableError 가 불려 불일치를 알아챈다", async () => {
    const recoverable = vi.fn();
    const { hydrateRoot } = requireFromWeb("react-dom/client") as typeof import("react-dom/client");
    const container = document.createElement("div");
    container.innerHTML = ReactDOMServer.renderToString(<p>서버 문장</p>);
    document.body.append(container);

    await act(async () => {
      hydrateRoot(container, <p>브라우저 문장</p>, { onRecoverableError: recoverable });
    });

    expect(recoverable).toHaveBeenCalled();
  });
});

describe("env: widget-shared.ts 가 seo 도우미를 내보낸다", () => {
  it("env: 상수·주소 도우미·글 픽스처를 한 경로로 받는다", () => {
    expect(PROD_ORIGIN).toMatch(/^https:\/\//);
    expect(pp("en", "/type/x")).toBe("/en/type/x");
    expect(TYPE_SLUGS.ko).toHaveLength(32);
    expect(GUIDE_FIXTURES).toHaveLength(4);
  });
});
