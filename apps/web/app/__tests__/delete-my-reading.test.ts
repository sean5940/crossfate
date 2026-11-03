// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const calls: string[] = [];
let owner = true;

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((to: string) => {
    calls.push(`redirect:${to}`);
    throw new Error("NEXT_REDIRECT");
  }),
}));
vi.mock("@/lib/ownership", () => ({
  isOwner: vi.fn(async () => owner),
  grantOwnership: vi.fn(),
  revokeOwnership: vi.fn(async (id: string) => {
    calls.push(`revokeOwnership:${id}`);
  }),
}));
vi.mock("@/lib/store", () => ({
  deleteReading: vi.fn(async (id: string) => {
    calls.push(`deleteReading:${id}`);
  }),
  getMatch: vi.fn(),
  getReading: vi.fn(),
  saveMatch: vi.fn(),
  saveReading: vi.fn(),
}));
vi.mock("@/server/groups/on-result-deleted", () => ({
  onResultDeleted: vi.fn(async (id: string) => {
    calls.push(`onResultDeleted:${id}`);
  }),
}));

import { onResultDeleted } from "@/server/groups/on-result-deleted";

import { deleteMyReading } from "../actions";

function formOf(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

const confirmed = { readingId: "r9", confirm: "on", locale: "ko" };

describe("deleteMyReading", () => {
  beforeEach(() => {
    calls.length = 0;
    owner = true;
    vi.mocked(onResultDeleted).mockClear();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("소유자가 지우면 결과를 지운 뒤에 그룹 정리를 한 번 부르고 삭제 완료 화면으로 보낸다", async () => {
    await expect(deleteMyReading({}, formOf(confirmed))).rejects.toThrow("NEXT_REDIRECT");

    expect(calls).toEqual([
      "deleteReading:r9",
      "onResultDeleted:r9",
      "revokeOwnership:r9",
      expect.stringMatching(/^redirect:.*\/deleted$/),
    ]);
  });

  it("소유자가 아니면 아무것도 지우지 않고 그룹 정리도 부르지 않는다", async () => {
    owner = false;

    await deleteMyReading({}, formOf(confirmed));

    expect(calls).toEqual([]);
    expect(onResultDeleted).not.toHaveBeenCalled();
  });

  it("그룹 정리가 던져도 소유 쿠키를 거두고 삭제 완료 화면으로 보낸다", async () => {
    vi.mocked(onResultDeleted).mockRejectedValueOnce(new Error("정리 실패"));

    await expect(deleteMyReading({}, formOf(confirmed))).rejects.toThrow("NEXT_REDIRECT");

    expect(calls).toContain("revokeOwnership:r9");
    expect(calls.at(-1)).toMatch(/\/deleted$/);
  });
});
