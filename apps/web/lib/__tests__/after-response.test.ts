import { beforeEach, describe, expect, it, vi } from "vitest";

const held = vi.hoisted(() => ({ worker: null as null | { waitUntil(work: Promise<unknown>): void } }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => {
    if (held.worker === null) throw new Error("Worker 밖이다");
    return { env: {}, ctx: held.worker };
  },
}));

import { finishAfterResponse } from "../after-response";

/** 우리가 끝낼 때까지 끝나지 않는 일이다. */
function openWork() {
  let finish = () => {};
  const work = new Promise<void>((done) => (finish = done));
  return { work, finish };
}

describe("응답 뒤에 마칠 일", () => {
  beforeEach(() => {
    held.worker = null;
  });

  it("Worker 에서는 waitUntil 에 맡기고 기다리지 않는다", async () => {
    // 실제 문맥처럼 떼어 부르면 this 를 잃어 던진다.
    class Context {
      #given: Promise<unknown>[] = [];
      waitUntil(work: Promise<unknown>) {
        this.#given.push(work);
      }
      get given() {
        return this.#given;
      }
    }
    const ctx = new Context();
    held.worker = ctx;
    const { work, finish } = openWork();

    await finishAfterResponse(work);
    expect(ctx.given).toEqual([work]);
    finish();
  });

  it("Worker 밖에서는 끝날 때까지 기다린다", async () => {
    const { work, finish } = openWork();
    let answered = false;
    const waiting = finishAfterResponse(work).then(() => (answered = true));

    await new Promise((done) => setTimeout(done, 5));
    expect(answered).toBe(false);
    finish();
    await waiting;
    expect(answered).toBe(true);
  });
});
