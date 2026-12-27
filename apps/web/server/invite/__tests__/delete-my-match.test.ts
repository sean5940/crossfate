// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const held = vi.hoisted(() => {
  const person = (id: string, nickname: string, date: string) => ({ id, nickname, input: { date }, createdAt: "2026-12-26T00:00:00.000Z" });
  const readings = {
    ga: person("ga", "가온", "1993-03-17"),
    na: person("na", "나래", "1990-07-07"),
    // 나래가 다른 브라우저에서 한 번 더 넣은 결과다.
    na2: person("na2", " 나래", "1990-07-07"),
    da: person("da", "다솜", "1998-11-18"),
  };
  return {
    owned: new Set<string>(),
    readings,
    matches: [] as { id: string; a: keyof typeof readings; b: keyof typeof readings }[],
    /** 산 궁합의 아이디다. */
    bought: new Set<string>(),
    weeks: new Set<string>(),
  };
});

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT:${to}`);
  }),
}));
vi.mock("@/lib/ownership", () => ({
  isOwner: async (id: string) => held.owned.has(id),
  ownedIdsFromCookieHeader: async () => [...held.owned],
  grantOwnership: vi.fn(),
  revokeOwnership: vi.fn(),
}));
vi.mock("@/server/result-view/request-cookie", () => ({ readRequestCookieHeader: async () => null }));
vi.mock("@/lib/store", () => ({
  getMatch: async (id: string) => held.matches.find((m) => m.id === id) ?? null,
  deleteMatch: async (id: string) => {
    held.matches = held.matches.filter((m) => m.id !== id);
  },
  listMatchesOf: async (id: string) =>
    held.matches
      .filter((m) => m.a === id || m.b === id)
      .map((m) => ({ id: m.id, createdAt: "2026-12-26T00:00:00.000Z", a: held.readings[m.a], b: held.readings[m.b] })),
  deleteReading: vi.fn(),
  getReading: async (id: keyof typeof held.readings) => held.readings[id] ?? null,
  saveMatch: vi.fn(),
  saveReading: vi.fn(),
}));
vi.mock("@/lib/purchase", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  findPurchase: async (_product: string, id: string) => (held.bought.has(id) ? { settled: true } : null),
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getPurchaseStore: () => ({ listPeriodPurchases: async ({ subjectId }: { subjectId: string }) => (held.weeks.has(subjectId) ? [{}] : []) }),
}));

import { getMessages } from "@/i18n/messages";
import { loadFriendBoard } from "../friend-board";

import { revalidatePath } from "next/cache";
import { deleteMyMatch } from "@/app/actions";

const { errors } = getMessages("ko").ui;

function send(fields: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries({ matchId: "m-na", confirm: "on", locale: "ko", ...fields })) form.set(name, value);
  return deleteMyMatch({}, form);
}

/** 가온의 초대 화면에 모인 사람과 자리에 든 이름이다. */
async function shown() {
  const board = await loadFriendBoard(held.readings.ga, { locale: "ko", someone: "이름을 안 적은 사람", inviter: "초대한 사람" });
  return { people: board!.people.map((p) => p.name), slots: new Set(board!.slots.flatMap((s) => s.people.map((p) => p.name))) };
}

beforeEach(() => {
  vi.mocked(revalidatePath).mockClear();
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  held.owned = new Set(["ga"]);
  held.matches = [
    { id: "m-na", a: "ga", b: "na" },
    { id: "m-da", a: "ga", b: "da" },
  ];
  held.bought.clear();
  held.weeks.clear();
});

describe("궁합 하나만 지우기", () => {
  it("초대한 사람이 지우면 자리와 사람에서 빠지고 자기 초대 화면으로 간다", async () => {
    expect((await shown()).people).toEqual(["나래님", "다솜님"]);

    await expect(send({})).rejects.toThrow(/^NEXT_REDIRECT:\/invite\/ga$/);
    // 메뉴가 받아 둔 첫 화면의 인원을 브라우저가 버리게 한다.
    expect(revalidatePath).toHaveBeenCalledWith("/");

    const after = await shown();
    expect(after.people).toEqual(["다솜님"]);
    expect(after.slots.has("나래님")).toBe(false);
  });

  it("초대받은 사람은 자기 초대 화면으로 간다", async () => {
    held.owned = new Set(["na"]);
    await expect(send({ locale: "en" })).rejects.toThrow(/^NEXT_REDIRECT:\/en\/invite\/na$/);
    expect(held.matches.map((m) => m.id)).toEqual(["m-da"]);
  });

  describe("같은 사람이 두 번 넣었을 때", () => {
    beforeEach(() => {
      held.matches = [{ id: "m-na", a: "ga", b: "na" }, { id: "m-na2", a: "ga", b: "na2" }, { id: "m-back", a: "na2", b: "ga" }, { id: "m-da", a: "ga", b: "da" }];
    });
    const left = () => held.matches.map((m) => m.id);

    it("초대한 사람이 지우면 모두 지워 이름이 남지 않는다", async () => {
      expect((await shown()).people).toEqual(["나래님", "다솜님"]);
      await expect(send({})).rejects.toThrow(/^NEXT_REDIRECT/);
      expect(left()).toEqual(["m-da"]);
      expect((await shown()).people).toEqual(["다솜님"]);
    });

    it("받은 사람이 지우면 자기가 만든 결과의 것만 지운다", async () => {
      held.owned = new Set(["na"]);
      await expect(send({})).rejects.toThrow(/^NEXT_REDIRECT/);
      expect(left()).toEqual(["m-na2", "m-back", "m-da"]);
    });

    it("받은 사람이 두 결과를 모두 만들었으면 둘 다 지운다", async () => {
      held.owned = new Set(["na", "na2"]);
      await expect(send({})).rejects.toThrow(/^NEXT_REDIRECT/);
      expect(left()).toEqual(["m-da"]);
    });

    it("구매 기록이 있는 궁합은 남긴다", async () => {
      held.bought.add("m-na2");
      held.weeks.add("m-back");
      await expect(send({})).rejects.toThrow(/^NEXT_REDIRECT/);
      expect(left()).toEqual(["m-na2", "m-back", "m-da"]);
    });
  });

  it.each([
    ["두 결과를 모두 만들지 않은 브라우저", () => (held.owned = new Set(["da"])), {}, errors.notOwner],
    ["궁합을 산 기록이 있을 때", () => held.bought.add("m-na"), {}, errors.notOwner],
    ["이번 주 상세를 산 기록이 있을 때", () => held.weeks.add("m-na"), {}, errors.notOwner],
    ["확인 칸을 누르지 않았을 때", () => undefined, { confirm: "" }, errors.deleteConfirm],
    ["없는 궁합일 때", () => undefined, { matchId: "m-none" }, errors.readingGone],
  ])("지우지 않는다: %s", async (_when, arrange, fields, error) => {
    arrange();
    expect(await send(fields as Record<string, string>)).toEqual({ error });
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(held.matches).toHaveLength(2);
  });
});
