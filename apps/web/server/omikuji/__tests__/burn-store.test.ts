// @vitest-environment node
import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/omikuji/burns/[requestId]/route";
import { POST } from "@/app/api/omikuji/burns/route";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { burnOfferVisible, handleBurnRequest, handleBurnStatus } from "../burn";
import {
  BURN_REQUEST_ID_PATTERN,
  BURN_REQUEST_RETENTION_HOURS,
  newBurnRequestId,
  type OmikujiBurnStore,
} from "../burn-store";
import { createD1OmikujiBurnStore } from "../d1-burn-store";
import { createFileOmikujiBurnStore } from "../file-burn-store";
import { OMIKUJI_GRADES } from "../grades";
import { createMemoryOmikujiBurnStore } from "../memory-burn-store";

const TOKEN = "a".repeat(32);
const CREATED = new Date("2026-12-01T00:00:00.000Z");
const minutesAfter = (minutes: number): Date => new Date(CREATED.getTime() + minutes * 60_000);

function requestRow(n: number, overrides: Partial<{ drawId: string; token: string; grantedAt: Date; transactionId: string }> = {}) {
  return { requestId: `burn-${String(n).padStart(32, "0")}`, drawId: `draw-id-${n}`, token: TOKEN, createdAt: CREATED, ...overrides };
}

const grant = (store: OmikujiBurnStore, n: number, now: Date, transactionId = `tx-${n}`) =>
  store.grantBurn({ requestId: requestRow(n).requestId, transactionId, grantId: `grant-${n}`, now });

describe("메모리 불태우기 저장소의 확정", () => {
  it("처음 확정하면 granted 이고 그 뽑기의 태운 시각이 확정한 때로 한 행 생긴다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });

    const result = await grant(store, 1, minutesAfter(5));

    expect(result).toBe("granted");
    expect(await store.listBurnRows()).toEqual([{ drawId: "draw-id-1", burnedAt: minutesAfter(5) }]);
    expect(await store.findBurn("draw-id-1")).toEqual(minutesAfter(5));
  });

  it("이미 확정한 요청을 다시 확정하면 duplicate 이고 태운 기록은 그대로 한 행이다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });
    await grant(store, 1, minutesAfter(5));

    const result = await grant(store, 1, minutesAfter(9));

    expect(result).toBe("duplicate");
    expect(await store.listBurnRows()).toEqual([{ drawId: "draw-id-1", burnedAt: minutesAfter(5) }]);
  });

  it("다른 요청이 쓴 transactionId 로 확정하면 duplicate 이고 태운 기록이 생기지 않는다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1), requestRow(2)] });
    await grant(store, 1, minutesAfter(5), "tx-same");

    const result = await grant(store, 2, minutesAfter(6), "tx-same");

    expect(result).toBe("duplicate");
    expect((await store.listBurnRows()).map((row) => row.drawId)).toEqual(["draw-id-1"]);
  });

  it("만든 지 정확히 60분 된 요청은 granted 이다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });

    expect(await grant(store, 1, minutesAfter(60))).toBe("granted");
  });

  it("만든 지 61분 된 요청은 expired_request 이고 태운 기록이 생기지 않는다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });

    const result = await grant(store, 1, minutesAfter(61));

    expect(result).toBe("expired_request");
    expect(await store.listBurnRows()).toEqual([]);
  });

  it("없는 요청 ID 로 확정하면 unknown_request 이고 태운 기록이 생기지 않는다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });

    const result = await grant(store, 2, minutesAfter(1));

    expect(result).toBe("unknown_request");
    expect(await store.listBurnRows()).toEqual([]);
  });

  it("같은 뽑기의 요청 둘이 차례로 확정돼도 태운 시각은 먼저 확정한 때 그대로다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1), requestRow(2, { drawId: "draw-id-1" })] });
    await grant(store, 1, minutesAfter(5));

    const second = await grant(store, 2, minutesAfter(8));

    expect(second).toBe("granted");
    expect(await store.listBurnRows()).toEqual([{ drawId: "draw-id-1", burnedAt: minutesAfter(5) }]);
  });
});

describe("메모리 불태우기 저장소의 요청 상태와 정리", () => {
  it("만든 직후 요청은 pending 이고 확정하면 granted 이다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });
    const { requestId } = requestRow(1);

    expect(await store.burnRequestStatus(requestId, TOKEN, minutesAfter(1))).toBe("pending");
    await grant(store, 1, minutesAfter(2));
    expect(await store.burnRequestStatus(requestId, TOKEN, minutesAfter(3))).toBe("granted");
  });

  it("토큰이 다르거나 없는 요청의 상태는 not_found 이다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });
    const { requestId } = requestRow(1);

    expect(await store.burnRequestStatus(requestId, "b".repeat(32), minutesAfter(1))).toBe("not_found");
    expect(await store.burnRequestStatus("burn-none", TOKEN, minutesAfter(1))).toBe("not_found");
  });

  it("창(60분)이 지난 미확정 요청의 상태는 expired 이고 60분 때는 pending 이다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });
    const { requestId } = requestRow(1);

    expect(await store.burnRequestStatus(requestId, TOKEN, minutesAfter(60))).toBe("pending");
    expect(await store.burnRequestStatus(requestId, TOKEN, minutesAfter(61))).toBe("expired");
  });

  it("요청을 만들면 확정 전 행이 생기고 정리는 기준 시각 이전에 만든 요청만 지운다", async () => {
    const store = createMemoryOmikujiBurnStore();
    await store.createBurnRequest({ ...requestRow(1), createdAt: minutesAfter(0) });
    await store.createBurnRequest({ ...requestRow(2), createdAt: minutesAfter(10) });
    expect((await store.listBurnRequestRows()).map((row) => [row.drawId, row.grantedAt, row.transactionId])).toEqual([
      ["draw-id-1", null, null],
      ["draw-id-2", null, null],
    ]);

    const removed = await store.purgeBurnRequestsCreatedBefore(minutesAfter(10));

    expect(removed).toBe(1);
    expect((await store.listBurnRequestRows()).map((row) => row.drawId)).toEqual(["draw-id-2"]);
  });

  it("failNext 로 지정한 메서드는 다음 호출에서 한 번 던지고 상태를 바꾸지 않으며 그다음 호출은 정상이다", async () => {
    const store = createMemoryOmikujiBurnStore({ requests: [requestRow(1)] });
    store.failNext("grantBurn");

    await expect(grant(store, 1, minutesAfter(1))).rejects.toThrow();
    expect(await store.listBurnRows()).toEqual([]);
    expect(await grant(store, 1, minutesAfter(1))).toBe("granted");
  });
});

describe("D1·파일 불태우기 저장소 스텁", () => {
  it.each([
    ["D1", () => createD1OmikujiBurnStore(sqliteD1())],
    ["파일", () => createFileOmikujiBurnStore("/tmp/omikuji-burn-stub-not-used")],
  ])("%s 스텁은 던지지 않고 타입 기본값을 낸다", async (_name, make) => {
    const store = make();

    await expect(
      store.createBurnRequest({ requestId: "burn-x", drawId: "d", token: TOKEN, createdAt: CREATED }),
    ).resolves.toBeUndefined();
    expect(await store.burnRequestStatus("burn-x", TOKEN, CREATED)).toBe("not_found");
    expect(await grant(store, 1, CREATED)).toBe("unknown_request");
    expect(await store.findBurn("d")).toBeNull();
    expect(await store.purgeBurnRequestsCreatedBefore(CREATED)).toBe(0);
    expect(await store.listBurnRequestRows()).toEqual([]);
    expect(await store.listBurnRows()).toEqual([]);
  });
});

describe("불태우기 묶음이 보이는 조건", () => {
  it("광고 모드·흉 셋·태우지 않음이 모두 맞을 때만 보이고 나머지 조합은 보이지 않는다", () => {
    const configs = [
      { mode: "pay", unitPath: null },
      { mode: "ad", unitPath: "/1234567/crossfate_rewarded" },
    ] as const;
    const burnedAts = [null, new Date("2026-12-01T01:00:00.000Z")];

    const visible = configs.flatMap((config) =>
      OMIKUJI_GRADES.flatMap((grade) =>
        burnedAts
          .filter((burnedAt) => burnOfferVisible({ config, grade, burnedAt }))
          .map(() => `${config.mode}:${grade}`),
      ),
    );

    expect(OMIKUJI_GRADES).toHaveLength(7);
    expect(visible).toEqual(["ad:sohyung", "ad:junghyung", "ad:daehyung"]);
  });
});

describe("불태우기 요청 처리기 스텁", () => {
  it("요청·상태 처리기는 500 store_failed 를 돌려주고 던지지 않는다", async () => {
    const request = new Request("https://x.example/api/omikuji/burns", { method: "POST" });

    expect(await handleBurnRequest(request)).toEqual({ body: { status: "error", code: "store_failed" }, status: 500 });
    expect(await handleBurnStatus(request, "burn-x")).toEqual({
      body: { status: "error", code: "store_failed" },
      status: 500,
    });
  });

  it("두 라우트는 처리기의 500 을 그대로 응답한다", async () => {
    const request = new Request("https://x.example/api/omikuji/burns", { method: "POST" });

    const created = await POST(request);
    const status = await GET(request, { params: Promise.resolve({ requestId: "burn-x" }) });

    expect([created.status, status.status]).toEqual([500, 500]);
    expect(await created.json()).toEqual({ status: "error", code: "store_failed" });
  });
});

describe("불태우기 요청 ID", () => {
  it("새 요청 ID 는 burn- 다음 소문자 hex 32자이고 매번 다르다", () => {
    const ids = Array.from({ length: 100 }, () => newBurnRequestId());

    expect(ids.every((id) => BURN_REQUEST_ID_PATTERN.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(100);
    expect(BURN_REQUEST_RETENTION_HOURS).toBe(24);
  });

  it("꼴 검사는 접두가 없거나 hex 가 31자·대문자인 값을 거절한다", () => {
    const hex32 = "0123456789abcdef0123456789abcdef";

    expect(BURN_REQUEST_ID_PATTERN.test(`burn-${hex32}`)).toBe(true);
    expect(BURN_REQUEST_ID_PATTERN.test(hex32)).toBe(false);
    expect(BURN_REQUEST_ID_PATTERN.test(`burn-${hex32.slice(1)}`)).toBe(false);
    expect(BURN_REQUEST_ID_PATTERN.test(`burn-${hex32.toUpperCase()}`)).toBe(false);
  });
});
