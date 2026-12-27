// @vitest-environment jsdom

/** 들어오기에 성공한 뒤의 이동을 본다. 하단 메뉴가 들어오기 전에 받아 둔 첫 화면에는 방금 생긴 결과로 가는 줄이 없다. */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const done = vi.hoisted(() => [] as string[]);
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: (path: string) => void done.push(`replace ${path}`), refresh: () => void done.push("refresh") }),
}));

import { JOIN_MESSAGES_KO } from "../group-messages";
import { JoinForm } from "../JoinForm";

const byKey = (name: string) => document.querySelector(`[data-ux-key="ux.fortune_calendar.06.${name}"]`);

function join(status: number, body: object) {
  vi.stubGlobal("fetch", async () => Response.json(body, { status }));
  render(<JoinForm groupId="g-1" locale="ko" messages={JOIN_MESSAGES_KO} />);
  fireEvent.change(byKey("birth_input")!, { target: { value: "19900517" } });
  fireEvent.submit(byKey("join_form")!);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  done.length = 0;
});

describe("그룹에 들어온 뒤", () => {
  it("그룹 화면으로 옮기고 미리 받아 둔 화면을 버린다", async () => {
    join(200, { status: "joined", groupPath: "/group/g-1" });
    await waitFor(() => expect(done).toEqual(["replace /group/g-1", "refresh"]));
  });

  it("실패하면 옮기지도 다시 받지도 않는다", async () => {
    join(500, { status: "error" });
    await waitFor(() => expect(byKey("join_error")).not.toBeNull());
    expect(done).toEqual([]);
  });
});
