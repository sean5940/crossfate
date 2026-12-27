/** 소원지 화면 시험이 함께 쓰는 가짜 서버와 값이다. */
import { vi } from "vitest";

import copy from "@/content/wish/copy.ko.json";
import type { WishSheet } from "@/server/wish/view";

export { copy };
export const KEY = "readkey00000000000000001";
export const ID = "wishid000001";
export const BODY = "비밀스러운 내 소원 한 줄";

type Mine = Extract<WishSheet, { mine: true }>;
type Guest = Extract<WishSheet, { mine: false }>;
const COMMON = { id: ID, whom: 2, body: BODY, prayed: 0, opened: false, over: false };
export const mine = (over: Partial<Mine> = {}): Mine => ({
  ...COMMON,
  mine: true,
  state: "folded",
  reason: null,
  receipt: { paymentId: "pay-1", paidAt: "2027-01-20T03:00:00.000Z", refundUntil: "2027-01-27T14:59:59.000Z" },
  ...over,
});
export const guest = (over: Partial<Guest> = {}): Guest => ({ ...COMMON, mine: false, state: "readable", ...over });

type Answer = object | number;
/** 길마다 정한 답을 준다. 숫자는 그 상태 코드다. 목록을 주면 차례로 쓰고 마지막 답을 되풀이한다. */
export function fakeServer(answers: Record<string, Answer | Answer[]>) {
  const asked: { path: string; body: unknown }[] = [];
  const turn: Record<string, number> = {};
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const path = url.replace("/api/wish", "").replace(KEY, "<열쇠>") || "/";
    asked.push({ path, body: init?.body === undefined ? undefined : JSON.parse(String(init.body)) });
    const planned = answers[path];
    const list = Array.isArray(planned) ? planned : [planned ?? 404];
    const at = Math.min(turn[path] ?? 0, list.length - 1);
    turn[path] = at + 1;
    const answer = list[at] ?? 404;
    return typeof answer === "number" ? Response.json(answer === 429 ? { code: "busy" } : {}, { status: answer }) : Response.json(answer);
  });
  return asked;
}

/** jsdom 에는 그림판이 없다. 그리지 않고 넘어가게 한다. */
export function noCanvas(): void {
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
}
