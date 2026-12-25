/**
 * @vitest-environment jsdom
 *
 * 「뒤로」 를 눌렀을 때 보던 화면으로 돌아올 기록이 남는지 본다. `#` 링크와 언어 고르기 두 자리다.
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { HistoryKeeper } from "../HistoryKeeper";

const NEXT_STATE = { __NA: true, __PRIVATE_NEXTJS_INTERNALS_TREE: { tree: ["method"] } };
const ENGLISH_PAGE = "/en/newyear/ddi/tiger";
const ENGLISH_HOME = "/en";

/** 주소의 `#` 이 바뀌고 브라우저가 알릴 때까지 기다린다. */
async function movingHash(move: () => void) {
  const told = new Promise((resolve) => window.addEventListener("hashchange", resolve, { once: true }));
  move();
  await told;
}

const link = () => screen.getByRole("link", { name: "태어난 시각" });

beforeEach(() => window.history.replaceState(NEXT_STATE, "", "/method"));
afterEach(cleanup);

describe("HistoryKeeper", () => {
  it("없으면 # 링크가 만든 기록의 상태가 빈다", async () => {
    render(<a href="#hours">태어난 시각</a>);
    await movingHash(() => link().click());
    expect(window.history.state ?? null).toBeNull();
  });

  it("# 링크를 누르면 누르기 전의 상태가 새 기록에도 남는다", async () => {
    render(<><HistoryKeeper /><a href="#hours">태어난 시각</a></>);
    const entries = window.history.length;
    await movingHash(() => link().click());
    expect(window.history.state).toEqual(NEXT_STATE);
    expect(window.location.pathname + window.location.hash).toBe("/method#hours");
    expect(window.history.length, "기록은 하나만 는다").toBe(entries + 1);
  });

  it("다른 쪽에서 기억한 상태는 적지 않는다", async () => {
    render(<><HistoryKeeper /><button type="button">누르기</button></>);
    screen.getByRole("button").click();
    window.history.pushState({ __NA: true }, "", "/sinsal");
    await movingHash(() => { window.location.hash = "#dohwa"; });
    expect(window.history.state ?? null).toBeNull();
  });

  it("이미 상태가 있는 기록은 그대로 둔다", async () => {
    render(<><HistoryKeeper /><a href="#hours">태어난 시각</a></>);
    await movingHash(() => link().click());
    const other = { __NA: true, key: "다른 상태" };
    window.history.replaceState(other, "");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(window.history.state).toEqual(other);
  });
});

describe("HistoryKeeper 와 언어 고르기", () => {
  const stay = (event: Event) => event.preventDefault();
  const at = () => window.location.pathname + window.location.search + window.location.hash;
  const english = () => screen.getByRole("link", { name: "English" });

  /** jsdom 은 문서를 새로 열지 못한다. 누른 다음의 주소만 본다. */
  beforeEach(() => document.addEventListener("click", stay));
  afterEach(() => document.removeEventListener("click", stay));

  function draw(address: string) {
    window.history.replaceState(NEXT_STATE, "", address);
    render(
      <>
        <HistoryKeeper />
        <nav data-language-links="">
          <a href={ENGLISH_PAGE}>English</a>
        </nav>
        <a href={ENGLISH_HOME}>영어 첫 화면</a>
      </>,
    );
  }

  it("한국어 주소에서 다른 언어로 떠나면 지금 기록이 /ko 주소로 남는다", () => {
    draw("/newyear/ddi/tiger?utm_source=pair_share#years");
    const entries = window.history.length;
    english().click();
    expect(at()).toBe("/ko/newyear/ddi/tiger?utm_source=pair_share#years");
    expect(window.history.state).toEqual(NEXT_STATE);
    expect(window.history.length, "기록은 늘지 않는다").toBe(entries);
  });

  it("언어가 든 주소와 다른 링크는 그대로 둔다", () => {
    draw("/ja/newyear/ddi/tiger");
    english().click();
    expect(at()).toBe("/ja/newyear/ddi/tiger");
    cleanup();
    draw("/newyear/ddi/tiger");
    screen.getByRole("link", { name: "영어 첫 화면" }).click();
    expect(at()).toBe("/newyear/ddi/tiger");
  });

  it("새 탭으로 열면 지금 쪽의 주소가 바뀌지 않는다", () => {
    draw("/newyear/ddi/tiger");
    english().dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true }));
    expect(at()).toBe("/newyear/ddi/tiger");
  });
});
