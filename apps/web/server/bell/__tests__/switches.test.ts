// @vitest-environment node
/** 두 스위치가 꺼졌을 때다. 주소를 바로 불러도 저장소를 건드리지 않고 없는 주소처럼 답한다. */
import { afterEach, describe, expect, it, vi } from "vitest";

import { handleCreateBell, handleReadBell, handleStrikeBell, loadBell } from "../bell-room";
import type { BellStore } from "../bell-store";
import { isTogetherOn, isWishLineOn } from "../switches";
import { handleHangWish, handleReadWishes } from "../wish-room";
import type { WishStore } from "../wish-store";

vi.mock("@/lib/db", () => ({ d1Binding: () => null }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: {} }) }));

const ID = "abcdeABCDE";
const NOW = new Date("2026-12-31T14:00:00.000Z");
/** 무엇을 불러도 던지는 저장소다. */
const untouchable = <T extends object>() =>
  new Proxy({} as T, {
    get: () => {
      throw new Error("꺼진 기능이 저장소를 불렀습니다");
    },
  });
const post = (body: unknown) =>
  new Request("https://crossfate.app/api/bell", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

afterEach(() => vi.unstubAllEnvs());

it("값이 on 일 때만 켠다", () => {
  for (const [value, on] of [["", false], ["off", false], ["1", false], ["true", false], ["on", true], [" ON ", true]] as const) {
    vi.stubEnv("BELL_WISH_LINE", value);
    vi.stubEnv("BELL_TOGETHER", value);
    expect([isWishLineOn(), isTogetherOn()]).toEqual([on, on]);
  }
});

describe.each(["", "off"])("스위치가 「%s」 일 때", (value) => {
  const off = () => {
    vi.stubEnv("BELL_WISH_LINE", value);
    vi.stubEnv("BELL_TOGETHER", value);
  };

  it("종 API 는 404 이고 저장소를 건드리지 않는다", async () => {
    off();
    const store = untouchable<BellStore>();
    const answers = await Promise.all([handleCreateBell(post({ goal: 33, strikes: 1 }), store, NOW), handleReadBell(ID, store), handleStrikeBell(post({}), ID, store, NOW)]);
    expect(answers.map(({ status }) => status)).toEqual([404, 404, 404]);
    expect(await loadBell(ID, store)).toBeNull();
  });

  it("소원줄 API 는 404 이고 저장소를 건드리지 않는다", async () => {
    off();
    const store = untouchable<WishStore>();
    const answers = await Promise.all([handleReadWishes(store, NOW), handleHangWish(post({ wish: 1 }), store, NOW)]);
    expect(answers.map(({ status }) => status)).toEqual([404, 404]);
  });
});
