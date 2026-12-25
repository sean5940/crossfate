import { describe, expect, it } from "vitest";

import { CARD_SLUGS } from "../cards";
import { columnsFor, slotsFor } from "../picture";
import { readSharedCards, sharedCardsUrl } from "../share";

describe("공유 주소", () => {
  it("패 번호만 싣고 다시 읽으면 같은 패다", () => {
    const url = sharedCardsUrl("https://crossfate.app/sinsal", ["hyeonchimsal", "dohwasal"]);
    expect(url).toBe("https://crossfate.app/sinsal?p=1-9");
    expect(readSharedCards("1-9")).toEqual(["dohwasal", "hyeonchimsal"]);
    expect(readSharedCards(sharedCardsUrl("https://crossfate.app/sinsal", CARD_SLUGS).split("p=")[1])).toEqual(CARD_SLUGS);
  });

  it("모르는 번호와 겹친 번호와 글자는 버린다", () => {
    expect(readSharedCards("0-13-99-3-3-x--1990")).toEqual(["hwagaesal"]);
    expect(readSharedCards("<script>")).toEqual([]);
    expect(readSharedCards(["2", "3"])).toEqual(["yeokmasal"]);
    expect(readSharedCards(undefined)).toEqual([]);
  });
});

describe("그림의 자리", () => {
  it.each(CARD_SLUGS.map((_, index) => index + 1))("패 %i장이 서로 겹치지 않고 그림 안에 든다", (count) => {
    const slots = slotsFor(count);
    expect(slots).toHaveLength(count);
    expect(columnsFor(count)).toBeLessThanOrEqual(4);
    for (const [index, slot] of slots.entries()) {
      expect(slot.x).toBeGreaterThanOrEqual(60);
      expect(slot.x + slot.width).toBeLessThanOrEqual(1020);
      expect(slot.y).toBeGreaterThanOrEqual(200);
      expect(slot.y + slot.height + 50).toBeLessThanOrEqual(1230);
      for (const other of slots.slice(index + 1)) {
        const apart = other.x >= slot.x + slot.width || other.x + other.width <= slot.x || other.y >= slot.y + slot.height + 50;
        expect(apart).toBe(true);
      }
    }
  });
});
