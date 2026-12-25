/**
 * @vitest-environment jsdom
 *
 * `#` 링크를 누른 기록에 Next 의 이동 상태가 남는지 본다. 비어 있으면 「뒤로」 를 눌러도 화면이 바뀌지 않는다.
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { HashHistoryKeeper } from "../HashHistoryKeeper";

const NEXT_STATE = { __NA: true, __PRIVATE_NEXTJS_INTERNALS_TREE: { tree: ["method"] } };

/** 주소의 `#` 이 바뀌고 브라우저가 알릴 때까지 기다린다. */
async function movingHash(move: () => void) {
  const told = new Promise((resolve) => window.addEventListener("hashchange", resolve, { once: true }));
  move();
  await told;
}

const link = () => screen.getByRole("link", { name: "태어난 시각" });

beforeEach(() => window.history.replaceState(NEXT_STATE, "", "/method"));
afterEach(cleanup);

describe("HashHistoryKeeper", () => {
  it("없으면 # 링크가 만든 기록의 상태가 빈다", async () => {
    render(<a href="#hours">태어난 시각</a>);
    await movingHash(() => link().click());
    expect(window.history.state ?? null).toBeNull();
  });

  it("# 링크를 누르면 누르기 전의 상태가 새 기록에도 남는다", async () => {
    render(<><HashHistoryKeeper /><a href="#hours">태어난 시각</a></>);
    const entries = window.history.length;
    await movingHash(() => link().click());
    expect(window.history.state).toEqual(NEXT_STATE);
    expect(window.location.pathname + window.location.hash).toBe("/method#hours");
    expect(window.history.length, "기록은 하나만 는다").toBe(entries + 1);
  });

  it("다른 쪽에서 기억한 상태는 적지 않는다", async () => {
    render(<><HashHistoryKeeper /><button type="button">누르기</button></>);
    screen.getByRole("button").click();
    window.history.pushState({ __NA: true }, "", "/sinsal");
    await movingHash(() => { window.location.hash = "#dohwa"; });
    expect(window.history.state ?? null).toBeNull();
  });

  it("이미 상태가 있는 기록은 그대로 둔다", async () => {
    render(<><HashHistoryKeeper /><a href="#hours">태어난 시각</a></>);
    await movingHash(() => link().click());
    const other = { __NA: true, key: "다른 상태" };
    window.history.replaceState(other, "");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(window.history.state).toEqual(other);
  });
});
