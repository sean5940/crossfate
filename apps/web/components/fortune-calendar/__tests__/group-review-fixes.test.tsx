// @vitest-environment jsdom

/**
 * 리뷰에서 나온 두 가지를 묶는다.
 * 들어오기 폼은 요청 id 를 숨은 칸에 그리지 않고 제출 때 붙여서, 서버 렌더와 브라우저의 값이 갈리지 않는다. 다시 보내도 같은 id 다.
 * 나가기를 확인한 뒤 실패하면 다시 풀린 나가기 버튼에 초점이 돌아온다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GroupActions } from "../GroupActions";
import { JoinForm } from "../JoinForm";
import { GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "../group-messages";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }) }));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

const keyOf = (screen: string, name: string) => `[data-ux-key="ux.fortune_calendar.${screen}.${name}"]`;

describe("들어오기 폼의 요청 id", () => {
  it("숨은 칸으로 그리지 않고 제출 본문에 붙이며 실패 뒤 다시 보내도 같은 값이다", async () => {
    const fetchMock = vi.fn(async () => Response.json({ status: "error" }, { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    const view = render(createElement(JoinForm, { groupId: "g-1", locale: "ko", messages: JOIN_MESSAGES_KO }));
    expect(view.container.querySelector('input[name="requestId"]')).toBeNull();

    const form = view.container.querySelector(keyOf("06", "join_form")) as HTMLFormElement;
    fireEvent.change(view.container.querySelector(keyOf("06", "birth_input")) as HTMLInputElement, { target: { value: "19900517" } });
    fireEvent.submit(form);
    await waitFor(() => expect(view.container.querySelector(keyOf("06", "join_error"))).not.toBeNull());
    fireEvent.submit(form);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    const ids = fetchMock.mock.calls.map((call) => ((call as unknown as [string, RequestInit])[1].body as FormData).get("requestId"));
    expect(typeof ids[0]).toBe("string");
    expect(ids[0]).not.toBe("");
    expect(ids[1]).toBe(ids[0]);
  });
});

describe("들어오기 폼의 생년월일", () => {
  const submitWith = (value: string, locale: string) => {
    const view = render(createElement(JoinForm, { groupId: "g-1", locale, messages: JOIN_MESSAGES_KO, badDate: "날짜가 틀렸다", underAge: { minAge: 13, notice: "나이가 모자라다" } }));
    const input = view.container.querySelector(keyOf("06", "birth_input")) as HTMLInputElement;
    fireEvent.change(input, { target: { value } });
    fireEvent.submit(view.container.querySelector(keyOf("06", "join_form")) as HTMLFormElement);
    return { view, input };
  };

  it("한국어에서만 여섯 자리를 네 자리 해로 바꿔 보낸다", async () => {
    const fetchMock = vi.fn(async () => Response.json({ status: "error" }, { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    submitWith("900517", "ko");
    submitWith("900517", "ja");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const dates = fetchMock.mock.calls.map((call) => ((call as unknown as [string, RequestInit])[1].body as FormData).get("date"));
    expect(dates).toEqual(["1990.05.17", "900517"]);
  });

  it.each([
    ["19900230", "날짜가 틀렸다"],
    [`${new Date().getFullYear() - 5}0301`, "나이가 모자라다"],
  ])("서버가 %s 을 거절하면 까닭을 날짜 칸 아래에 한 번만 알리고 그 칸으로 돌아간다", async (value, why) => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "error", code: "invalid_input" }, { status: 400 })));
    const { view, input } = submitWith(value, "ko");
    await view.findByText(why);
    expect(input.nextElementSibling?.textContent).toBe(why);
    expect(input.getAttribute("aria-describedby")).toBe(input.nextElementSibling?.id);
    expect(view.container.querySelectorAll(keyOf("06", "join_error"))).toHaveLength(1);
    expect(input.value).toBe(value);
    expect(document.activeElement).toBe(input);
  });
});

describe("나가기 실패 뒤 초점", () => {
  it("확인한 나가기가 서버 오류로 끝나면 나가기 버튼에 초점이 돌아온다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "error" }, { status: 500 })));
    const view = render(
      createElement(GroupActions, {
        groupId: "g-1",
        isCreatorMember: false,
        isLastMember: false,
        viewerHasKeepablePurchase: false,
        messages: GROUP_PAGE_MESSAGES_KO,
      }),
    );
    const leave = view.container.querySelector(keyOf("07", "leave_button")) as HTMLButtonElement;
    fireEvent.click(leave);
    fireEvent.click(view.container.querySelector(keyOf("07", "confirm_ok")) as HTMLButtonElement);
    await waitFor(() => expect(view.container.querySelector(keyOf("07", "action_error"))).not.toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(leave));
  });
});
