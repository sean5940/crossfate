// @vitest-environment node
/**
 * 등급 분포·같은 요청 키 재생 인수 시험(TC-010).
 *
 * 실제 발급 처리 함수(`handleDrawRequest`)에 `DrawStore` 메모리 구현만 넣는다. 난수·시계·아이디는 운영 기본값 그대로다.
 * 호출마다 다른 토큰 쿠키와 다른 요청 키를 쓴다(토큰 하나의 하루 한도 3번에 걸리지 않게).
 */
import { describe, expect, it, vi } from "vitest";

import { handleDrawRequest } from "@/server/omikuji/handle-draw";
import { createMemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import type { DrawStore, SlipRecord } from "@/server/omikuji/draw-store";

import { DRAW_TOKEN_COOKIE, GRADE_TABLE, newToken } from "./support/kit";

vi.setConfig({ testTimeout: 600_000 });

const DRAWS = 10_000;
const CHI_SQUARE_DF9_CRITICAL = 33.72;
const STICK_MIN = 1;
const STICK_MAX = 100;

function drawRequest(token: string, requestKey: string): Request {
  return new Request("http://127.0.0.1/api/omikuji/draws", {
    method: "POST",
    headers: { "content-type": "application/json", cookie: `${DRAW_TOKEN_COOKIE}=${token}` },
    body: JSON.stringify({ requestKey }),
  });
}

async function findSlip(store: DrawStore, token: string, requestKey: string): Promise<SlipRecord | null> {
  try {
    return await store.findSlipByRequestKey(token, requestKey);
  } catch {
    return null;
  }
}

describe("epic-20261220 발급 분포", () => {
  it("TC-epic-20261220-010 서로 다른 요청 키로 1만 번 발급한 등급 분포가 확률표와 맞고 같은 요청 키는 같은 결과다", async () => {
    const store = createMemoryDrawStore();
    const slips: SlipRecord[] = [];
    const stickMismatches: string[] = [];
    let issued = 0;
    let first: { token: string; requestKey: string; body: Record<string, unknown> } | null = null;

    for (let i = 0; i < DRAWS; i += 1) {
      const token = newToken();
      const requestKey = crypto.randomUUID();
      const handled = await handleDrawRequest(drawRequest(token, requestKey), { store });
      const body = handled.body as unknown as Record<string, unknown>;
      if (body.status === "issued") issued += 1;
      const slip = await findSlip(store, token, requestKey);
      if (slip === null) continue;
      slips.push(slip);
      if (body.stickNo !== slip.stickNo) stickMismatches.push(`${i}: ${String(body.stickNo)} != ${slip.stickNo}`);
      if (first === null) first = { token, requestKey, body };
    }

    expect(issued).toBe(DRAWS);
    expect(slips).toHaveLength(DRAWS);
    expect(stickMismatches).toEqual([]);

    const counts = new Map<string, number>(GRADE_TABLE.map((row) => [row.grade, 0]));
    for (const slip of slips) counts.set(slip.grade, (counts.get(slip.grade) ?? 0) + 1);
    expect([...counts.keys()].sort()).toEqual(GRADE_TABLE.map((row) => row.grade).sort());
    const chiSquare = GRADE_TABLE.reduce((sum, row) => {
      const expected = (row.weight / 10_000) * DRAWS;
      const observed = counts.get(row.grade) ?? 0;
      return sum + (observed - expected) ** 2 / expected;
    }, 0);
    expect(chiSquare).toBeLessThanOrEqual(CHI_SQUARE_DF9_CRITICAL);

    const sticks = new Set(slips.map((slip) => slip.stickNo));
    expect(slips.filter((slip) => slip.stickNo < STICK_MIN || slip.stickNo > STICK_MAX)).toEqual([]);
    for (let no = STICK_MIN; no <= STICK_MAX; no += 1) expect(sticks.has(no)).toBe(true);

    // 같은 토큰·같은 요청 키로 다시 부른다.
    const replayed = first ?? { token: "", requestKey: "", body: {} };
    const before = await findSlip(store, replayed.token, replayed.requestKey);
    const again = await handleDrawRequest(drawRequest(replayed.token, replayed.requestKey), { store });
    const againBody = again.body as unknown as Record<string, unknown>;
    expect(againBody.replay).toBe(true);
    expect(againBody.stickNo).toBe(replayed.body.stickNo);
    expect(againBody.kstDay).toBe(replayed.body.kstDay);
    expect(againBody.drawIndex).toBe(replayed.body.drawIndex);
    const after = await findSlip(store, replayed.token, replayed.requestKey);
    const pick = (slip: SlipRecord | null) =>
      slip === null ? null : { grade: slip.grade, stickNo: slip.stickNo, poemNo: slip.poemNo, artNo: slip.artNo, itemLines: slip.itemLines, drawId: slip.drawId };
    expect(pick(after)).toEqual(pick(before));
    // slip 행 수가 늘지 않는다: 그 토큰의 그날 2회차 행이 없다.
    const second = await store.findSlipByDay(replayed.token, String(replayed.body.kstDay ?? ""), 2 as SlipRecord["drawIndex"]).catch(() => null);
    expect(second).toBeNull();
  });
});
