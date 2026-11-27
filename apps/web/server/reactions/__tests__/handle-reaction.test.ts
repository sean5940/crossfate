// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import type { ResultReading } from "../../result-view/result-reading-source";
import { handleReactionRequest, httpStatusOfReaction } from "../handle-reaction";
import type { ReactionDeps } from "../handle-reaction";
import { createMemoryReactionStore } from "../memory-reaction-store";

const RESULT_ID = "r-main";
const KNOWN_KEY = "axis:A1_positive:0";
const NOW = new Date("2026-11-03T01:00:00.000Z");

const reading = {
  personality: {
    features: [0, 1, 2].map((slot) => ({ text: `문장${slot}`, source: { system: "axis", verdict: "A1_positive", slot } })),
    others: [],
  },
  timing: { band: "mid", text: "시기 문장", source: { system: "axis_e2", verdict: "mid", slot: 0 } },
} as unknown as ResultReading;

function setup(options: { creator?: boolean; reading?: ResultReading | null } = {}) {
  const store = createMemoryReactionStore();
  const saveSpy = vi.spyOn(store, "saveReaction");
  const clearSpy = vi.spyOn(store, "clearReaction");
  const deps: ReactionDeps = {
    store,
    clock: { now: () => NOW },
    creators: { isCreator: async () => options.creator ?? true },
    readings: { reading: async () => (options.reading === undefined ? reading : options.reading) },
  };
  return { deps, store, saveSpy, clearSpy };
}

function request(body: string, contentType = "application/json"): Request {
  return new Request("http://localhost/api/result-reactions", {
    method: "POST",
    headers: { "content-type": contentType },
    body,
  });
}

const saveBody = (extra: object = {}) =>
  JSON.stringify({ resultId: RESULT_ID, itemKey: KNOWN_KEY, op: "save", value: "yes", ...extra });

let ctx: ReturnType<typeof setup>;
beforeEach(() => {
  ctx = setup();
});

async function expectRejected(result: Promise<Awaited<ReturnType<typeof handleReactionRequest>>>, code: string, status: number) {
  const settled = await result;
  expect(settled).toEqual({ status: "error", code });
  expect(httpStatusOfReaction(settled)).toBe(status);
  expect(ctx.saveSpy).toHaveBeenCalledTimes(0);
  expect(ctx.clearSpy).toHaveBeenCalledTimes(0);
}

describe("반응 요청 거부", () => {
  it("content-type 이 application/json 이 아니면 415 이고 저장소 쓰기를 부르지 않는다", async () => {
    await expectRejected(handleReactionRequest(request(saveBody(), "text/plain"), ctx.deps), "unsupported_media_type", 415);
  });

  it("본문이 깨진 JSON 이면 400 invalid_input 이고 저장소 쓰기를 부르지 않는다", async () => {
    await expectRejected(handleReactionRequest(request("{깨짐"), ctx.deps), "invalid_input", 400);
  });

  it("op 가 없으면 400 invalid_input 이고 저장소 쓰기를 부르지 않는다", async () => {
    await expectRejected(handleReactionRequest(request(saveBody({ op: undefined })), ctx.deps), "invalid_input", 400);
  });

  it("저장 요청의 value 가 yes 도 no 도 아니면 400 invalid_input 이고 저장소 쓰기를 부르지 않는다", async () => {
    await expectRejected(handleReactionRequest(request(saveBody({ value: "maybe" })), ctx.deps), "invalid_input", 400);
  });

  it("없는 결과를 가리키면 404 not_found 이고 저장소 쓰기를 부르지 않는다", async () => {
    ctx = setup({ reading: null });
    await expectRejected(handleReactionRequest(request(saveBody()), ctx.deps), "not_found", 404);
  });

  it("지금 반응 항목에 없는 키면 400 unknown_item 이고 저장소 쓰기를 부르지 않는다", async () => {
    await expectRejected(
      handleReactionRequest(request(saveBody({ itemKey: "axis:A1_positive:9" })), ctx.deps),
      "unknown_item",
      400,
    );
  });

  it("시기 항목 키여도 구간이 다르거나 순번이 다르면 400 unknown_item 이고 저장소 쓰기를 부르지 않는다", async () => {
    await expectRejected(
      handleReactionRequest(request(saveBody({ itemKey: "axis_e2:late:0" })), ctx.deps),
      "unknown_item",
      400,
    );
    await expectRejected(
      handleReactionRequest(request(saveBody({ itemKey: "axis_e2:mid:1" })), ctx.deps),
      "unknown_item",
      400,
    );
  });

  it.each(["", "x", "a b", "k".repeat(300)])(
    "꼴이 틀린 항목 키 %j 도 고르지 않은 키라 400 unknown_item 이고 저장·취소를 부르지 않는다",
    async (itemKey) => {
      await expectRejected(handleReactionRequest(request(saveBody({ itemKey })), ctx.deps), "unknown_item", 400);
      await expectRejected(
        handleReactionRequest(request(JSON.stringify({ resultId: RESULT_ID, itemKey, op: "clear" })), ctx.deps),
        "unknown_item",
        400,
      );
    },
  );

  it("항목 키가 문자열이 아니면 400 invalid_input 이고 저장소 쓰기를 부르지 않는다", async () => {
    await expectRejected(handleReactionRequest(request(saveBody({ itemKey: 3 })), ctx.deps), "invalid_input", 400);
  });

  it("창작자가 아니면 결과가 없어도 404 가 아니라 403 forbidden 이다", async () => {
    ctx = setup({ creator: false, reading: null });
    await expectRejected(handleReactionRequest(request(saveBody()), ctx.deps), "forbidden", 403);
  });
});

describe("반응 요청 통과", () => {
  it("창작자가 항목 키를 저장하면 200 saved 이고 그 기록이 저장소에 남는다", async () => {
    const result = await handleReactionRequest(request(saveBody()), ctx.deps);

    expect(result).toEqual({ status: "saved", itemKey: KNOWN_KEY, value: "yes", reactedAt: NOW.toISOString() });
    expect(httpStatusOfReaction(result)).toBe(200);
    expect(await ctx.store.listReactions(RESULT_ID)).toEqual({ [KNOWN_KEY]: "yes" });
  });

  it("창작자가 읽은 구간의 시기 항목 키를 저장하면 200 saved 이고 그 기록이 저장소에 남는다", async () => {
    const result = await handleReactionRequest(request(saveBody({ itemKey: "axis_e2:mid:0" })), ctx.deps);

    expect(result).toEqual({ status: "saved", itemKey: "axis_e2:mid:0", value: "yes", reactedAt: NOW.toISOString() });
    expect(await ctx.store.listReactions(RESULT_ID)).toEqual({ "axis_e2:mid:0": "yes" });
  });

  it("저장소가 던지면 500 store_failed 로 답한다", async () => {
    ctx.store.failNext("saveReaction");

    const result = await handleReactionRequest(request(saveBody()), ctx.deps);

    expect(result).toEqual({ status: "error", code: "store_failed" });
    expect(httpStatusOfReaction(result)).toBe(500);
  });
});
