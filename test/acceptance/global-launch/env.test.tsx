// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * global-launch 위젯 인수 시험이 jsdom 환경에서 기대는 도구가 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. 실제 화면 코드의 동작은 단언하지 않는다.
 * - @testing-library/react 로 그린 버튼을 누르면 누름 처리기가 돌고 바뀐 상태가 그려진다.
 * - 풀리지 않는 결제창 대역을 누름 처리기에서 불러도 화면이 멈추지 않고 호출 수가 남는다.
 * - shared.ts 로 독립 나라 표·DOM 도우미·영어 원천 픽스처를 가져온다.
 * - jsdom 환경에서도 vi.stubEnv·vi.unstubAllEnvs 짝이 선다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  EU_UK_TABLE,
  FIXTURE_SUBJECTS,
  React,
  createStartCalls,
  englishFixtureReport,
  pendingOpener,
  restoreEnv,
  stubGlobalLaunchEnv,
  uxKeySet,
} from "./support/shared";

afterEach(cleanup);
afterEach(restoreEnv);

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

  it("env: 누름 처리기에서 풀리지 않는 결제창 대역과 시작 카운터를 부르면 호출 수가 1 씩 남는다", () => {
    const opener = pendingOpener();
    const startCalls = createStartCalls();
    const { container } = render(
      <button
        type="button"
        data-ux-key="x"
        onClick={() => {
          startCalls.count += 1;
          void opener.open({} as never);
        }}
      >
        Pay
      </button>,
    );

    fireEvent.click(container.querySelector('[data-ux-key="x"]') as HTMLButtonElement);

    expect(startCalls.count).toBe(1);
    expect(opener.calls).toHaveLength(1);
  });
});

describe("env: shared.ts 로 가져온 지원 모듈", () => {
  it("env: 독립 나라 표 38개를 가져온다", () => {
    expect(EU_UK_TABLE).toHaveLength(38);
  });

  it("env: 그린 요소에서 uxKeySet 이 data-ux-key 값 집합을 뽑는다", () => {
    const { container } = render(
      <div data-ux-key="a">
        <p data-ux-key="b" />
        <p data-ux-key="b" />
      </div>,
    );

    expect([...uxKeySet(container)].sort()).toEqual(["a", "b"]);
  });

  it("env: 영어 원천 픽스처를 그려도 한글이 없다", () => {
    const [subjectId] = FIXTURE_SUBJECTS["luck-deep"];
    const body = englishFixtureReport("luck-deep", subjectId)?.sections[0]?.body ?? "";
    const { container } = render(<p>{body}</p>);

    expect(container.textContent).toBe(body);
    expect(/[ᄀ-ᇿ㄰-㆏가-힣]/.test(container.textContent ?? "")).toBe(false);
  });
});

describe("env: jsdom 에서 환경 값", () => {
  it("env: stubGlobalLaunchEnv 뒤 ENABLED_LOCALES 가 ko,en 이고 GLOBAL_LAUNCH 가 on 이며 vi.unstubAllEnvs 뒤 원래 값이다", () => {
    const before = { locales: process.env.ENABLED_LOCALES, launch: process.env.GLOBAL_LAUNCH };

    stubGlobalLaunchEnv();
    expect(process.env.ENABLED_LOCALES).toBe("ko,en");
    expect(process.env.GLOBAL_LAUNCH).toBe("on");

    vi.unstubAllEnvs();
    expect({ locales: process.env.ENABLED_LOCALES, launch: process.env.GLOBAL_LAUNCH }).toEqual(before);
  });
});
