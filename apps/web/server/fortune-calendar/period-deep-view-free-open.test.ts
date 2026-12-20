// @vitest-environment node
/**
 * 무료 열기 동안 이번 주·올해 상세 자리 판정을 본다(ADR-0069 2.8).
 * 구매 저장소를 읽지 않고 지금 사전으로 만든 본문을 연 판으로 낸다. 본문을 못 만들면 구매 없음 판으로 낸다.
 * 무료 열기 스위치는 실제 값(`FREE_OPEN = true`)이고 본문 함수만 대역이다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PurchaseStore } from "@/server/purchases/purchase-store";

const fake = vi.hoisted(() => ({ body: null as unknown }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("./deep-content", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./deep-content")>()),
  loadPeriodDeepBody: async () => fake.body,
}));

import { getPeriodDeepView } from "./period-deep-view";

/** 어느 메서드든 부르면 던지는 저장소다. 무료 갈래가 구매 행을 읽지 않는지 본다. */
const untouchedStore = new Proxy({} as PurchaseStore, {
  get: (_target, name) => () => {
    throw new Error(`무료 열기인데 구매 저장소 ${String(name)} 를 불렀다`);
  },
});

const INPUT = { product: "year-deep", subjectId: "r-1", periodKey: "2026" } as const;

beforeEach(() => {
  fake.body = null;
});

describe("무료 열기 동안 기간 상세 판정", () => {
  it("구매 행 없이도 본문을 만들어 연 판으로 낸다", async () => {
    fake.body = { product: "year-deep", sections: [{ title: "봄", body: "이사 계획을 세운다." }] };

    const view = await getPeriodDeepView(INPUT, { store: untouchedStore });

    expect(view).toEqual({ kind: "opened", ...INPUT, body: fake.body });
  });

  it("본문을 만들 수 없으면 구매 없음 판으로 내고 저장소를 읽지 않는다", async () => {
    const view = await getPeriodDeepView(INPUT, { store: untouchedStore });

    expect(view.kind).toBe("not_bought");
  });
});
