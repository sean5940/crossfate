// @vitest-environment jsdom
import { UnrecognizedActionError } from "next/dist/client/components/unrecognized-action-error";
import { afterEach, describe, expect, it, vi } from "vitest";

import { sendForm } from "../send-form";

const failing = (error: unknown) => sendForm(() => Promise.reject(error), {}, new FormData(), "보내지 못했어요.");

afterEach(() => vi.unstubAllGlobals());

describe("폼 보내기", () => {
  it("서버가 답하면 그 상태를 그대로 돌려준다", async () => {
    const state = { error: "날짜를 확인해 주세요.", errorField: "date" } as const;
    expect(await sendForm(async () => state, {}, new FormData(), "보내지 못했어요.")).toBe(state);
  });

  it("결과로 넘어가라는 신호는 다시 던진다", async () => {
    const signal = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;push;/result/abc;303;" });
    await expect(failing(signal)).rejects.toBe(signal);
  });

  it("배포로 제출 주소가 없어진 화면만 새로 연다", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });
    expect(await failing(new TypeError("Failed to fetch"))).toEqual({ error: "보내지 못했어요." });
    expect(reload).not.toHaveBeenCalled();
    expect(await failing(new UnrecognizedActionError("없는 주소"))).toEqual({ error: "보내지 못했어요." });
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
