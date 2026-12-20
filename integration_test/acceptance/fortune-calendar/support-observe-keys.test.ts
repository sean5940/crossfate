// @vitest-environment node
/**
 * 던짐을 값으로 받는 도우미와 Key·문구 먼저 대조 도우미가 약속대로 서는지 확인한다.
 */

import { describe, expect, it, vi } from "vitest";

import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { settle, settleRender } from "./support/observe";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

describe("env: 던짐을 값으로 받기", () => {
  it("env: 동기로 던지는 함수를 부르면 다시 던지지 않고 던진 값을 돌려준다", async () => {
    const boom = new Error("동기 던짐");

    const result = await settle(() => {
      throw boom;
    });

    expect(result).toEqual({ ok: false, thrown: boom });
  });

  it("env: 거절되는 비동기 함수를 부르면 다시 던지지 않고 거절 값을 돌려준다", async () => {
    const result = await settle(() => Promise.reject(new Error("비동기 거절")));

    expect(result.ok).toBe(false);
    expect(!result.ok && result.thrown instanceof Error ? result.thrown.message : null).toBe("비동기 거절");
  });

  it("env: 값을 내는 함수를 부르면 그 값을 ok 와 함께 돌려준다", async () => {
    expect(await settle(() => 7)).toEqual({ ok: true, value: 7 });
    expect(await settle(async () => "값")).toEqual({ ok: true, value: "값" });
  });

  it("env: 보호 경로 목록에 없는 이름을 그리면 html 은 빈 문자열이고 던진 값이 thrown 에 담긴다", async () => {
    const rendered = await settleRender("목록에-없는-페이지", { id: "x" });

    expect(rendered.html).toBe("");
    expect(rendered.thrown).toBeInstanceOf(Error);
  });
});

describe("env: Key 쌍을 레지스트리와 먼저 대조", () => {
  it("env: 모든 쌍이 같으면 던지지 않고 uxkey 머리가 붙은 레지스트리 값도 떼고 견준다", () => {
    expect(() =>
      expectKeysEqualRegistry([
        { actual: "ux.fortune_calendar.01.week_area", registry: "ux.fortune_calendar.01.week_area" },
        { actual: "ux.fortune_calendar.01.week_title", registry: "uxkey:ux.fortune_calendar.01.week_title" },
      ]),
    ).not.toThrow();
  });

  it("env: 쌍 하나가 다르면 던지고 메시지에 다른 쌍이 나온다", () => {
    expect(() =>
      expectKeysEqualRegistry([
        { actual: "ux.fortune_calendar.01.week_area", registry: "ux.fortune_calendar.01.week_area" },
        { actual: "ux.fortune_calendar.01.week_title", registry: "ux.fortune_calendar.01.week_heading" },
      ]),
    ).toThrow(/week_heading/);
  });
});

describe("env: 메시지 상수를 정본 문구와 먼저 대조", () => {
  const CANONICAL = { buy: "1,000원 · 한 번만 결제", open: "열어보기" };

  it("env: 문구가 글자까지 같으면 던지지 않는다", () => {
    expect(() => expectMessagesEqual({ ...CANONICAL }, CANONICAL)).not.toThrow();
  });

  it("env: 문구가 한 글자 다르면 던진다", () => {
    expect(() => expectMessagesEqual({ ...CANONICAL, open: "열어 보기" }, CANONICAL)).toThrow();
  });

  it("env: 구현에 없는 칸이 있으면 던진다", () => {
    expect(() => expectMessagesEqual({ buy: CANONICAL.buy }, CANONICAL)).toThrow();
  });
});
