// @vitest-environment jsdom
/** 한국 자정을 넘길 때의 기준 날짜와 칸 id 의 겹침과 한글을 조합하는 중의 도시 고르기를 본다. */
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DateToolScreen } from "@/components/date-tools/DateToolScreen";
import { dateToolScreenCopy } from "@/content/date-tools";
import type { DateTool } from "@/lib/date-tools/entries";
import { loadDateTools } from "@/lib/date-tools/load";

vi.mock("@/lib/date-tools/load", async (original) => {
  const actual = await original<typeof import("@/lib/date-tools/load")>();
  return { loadDateTools: vi.fn(actual.loadDateTools) };
});

/** 2027년 1월 1일 0시(한국)다. */
const NEW_YEAR = Date.UTC(2026, 11, 31, 15);

const SEOUL_FILE = { tz: ["Asia/Seoul"], admin: [], cities: [[1, 37.5665, 126.978, 0, -1, "서울"]] };

beforeEach(() => {
  window.sessionStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: NEW_YEAR - 60_000 });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.includes("/base/") ? Response.json(SEOUL_FILE) : new Response(null, { status: 404 }),
    ),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function open(tool: DateTool) {
  const { container } = render(<DateToolScreen tool={tool} copy={dateToolScreenCopy("ko")} />);
  const input = (part: string) => container.querySelector<HTMLInputElement>(`#date-tool-${part}`)!;
  for (const [part, value] of [["year", "1990"], ["month", "5"], ["day", "17"]] as const) {
    fireEvent.change(input(part), { target: { value } });
  }
  return {
    input,
    submit: () => fireEvent.submit(container.querySelector("form")!),
    text: (name: string) => container.querySelector(`[data-ux-key$=".${name}"]`)?.textContent,
    status: () => container.querySelector("[data-date-tool]")?.getAttribute("data-status"),
  };
}

describe("한국 자정을 넘길 때", () => {
  it("택일은 열어 둔 사이 달이 바뀌면 새 달에서 고른다", async () => {
    const screen = open("taekil");
    vi.setSystemTime(NEW_YEAR);
    screen.submit();
    await waitFor(() => expect(screen.status()).toBe("result"));
    expect(screen.text("result_title")).toMatch(/^1월/);
  });

  it("일진은 계산 묶음을 받는 사이 날이 바뀌면 새 날을 보인다", async () => {
    const { loadDateTools: load } = await vi.importActual<typeof import("@/lib/date-tools/load")>("@/lib/date-tools/load");
    const engine = await load();
    let arrive = () => {};
    vi.mocked(loadDateTools).mockReturnValueOnce(new Promise((resolve) => (arrive = () => resolve(engine))));

    const screen = open("iljin");
    screen.submit();
    vi.setSystemTime(NEW_YEAR);
    await act(async () => arrive());
    await waitFor(() => expect(screen.status()).toBe("result"));
    expect(screen.text("today_day")).toBe("1");
  });
});

it.each(["manse", "iljin", "taekil"] as const)("%s 화면의 id 는 서로 겹치지 않는다", (tool) => {
  open(tool);
  const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
  expect(ids).toEqual([...new Set(ids)]);
});

it("한글을 조합하는 중의 엔터는 도시를 고르지 않는다", async () => {
  const place = open("manse").input("place");
  fireEvent.change(place, { target: { value: "서울" } });
  await waitFor(() => expect(place.getAttribute("aria-activedescendant")).not.toBeNull());

  fireEvent.keyDown(place, { key: "Enter", isComposing: true });
  expect(place.getAttribute("aria-expanded")).toBe("true");

  fireEvent.keyDown(place, { key: "Enter" });
  expect(place.getAttribute("aria-expanded")).toBe("false");
  expect(place.value).toBe("서울");
});
