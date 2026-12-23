// @vitest-environment node
/**
 * 하루 세 번 한도 인수 시험이다. TC-epic-20261119-i3-005 를 다룬다(oracle: integration, baseline: green).
 * 같은 토큰으로 같은 KST 날짜에 세 번 발급받은 뒤 네 번째와 다섯 번째 요청이 409 소진 응답을 받는지,
 * 그날 기록이 회차 1·2·3 세 건 그대로인지 본다. 한도가 토큰마다·KST 날짜마다인지도 함께 본다.
 * 서버 한도는 첫 증분부터 있던 동작이고 이번 증분이 서버를 바꾸지 않아 쓰자마자 통과한다.
 * `sqlite`·`file` 두 저장소에서 같은 단언으로 돌고 이름 끝에 `(sqlite)`·`(file)` 이 붙는다.
 *
 * 시각과 날짜 상수는 계획 값을 이 파일에 따로 둔다. 구현 상수를 import 해 견주지 않는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { handleDrawRequest } from "@/server/omikuji/handle-draw";
import { slipsOf } from "@/test-support/draw-slips";
import { createSeededRandom } from "@/test-support/seeded-random";

import { cookieOf, drawReq, expectOk } from "../omikuji-draw-i5/support/helpers";
import { resetHolder } from "../epic-20261119/support/modules";
import { DB_KINDS, disposeWorlds, makeWorld, type DbKind, type OmikujiTestWorld } from "../omikuji-draw-i5/support/world";
import { PROD_ORIGIN, TOKEN_A, TOKEN_B, rk } from "../omikuji-draw-i5/support/constants";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 앞 증분 시험과 같은 파일 경로다.
vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const T0 = "2026-12-01T03:00:00.000Z";
const DAY0 = "2026-12-01";
const T1 = "2026-12-02T03:00:00.000Z";
const DAY1 = "2026-12-02";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  resetHolder();
  disposeWorlds();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

interface Sent {
  status: number;
  body: Record<string, unknown>;
}

/** 발급 요청 하나를 처리기에 보내 상태와 본문을 낸다. 처리기가 던지면 단언 실패로 멈춘다. */
async function send(
  world: OmikujiTestWorld,
  random: ReturnType<typeof createSeededRandom>,
  token: string,
  requestKey: string,
  label: string,
): Promise<Sent> {
  const handled = await expectOk(
    () => handleDrawRequest(drawReq({ requestKey, cookie: cookieOf(token) }), { store: world.store, clock: world.clock, random }),
    `${label} 처리기`,
  );
  return { status: handled.status, body: handled.body as unknown as Record<string, unknown> };
}

/** `token` 이 그날 받은 기록의 회차 목록이다. 새 뽑기는 쪽지로 쌓여(epic-20261220) 쪽지를 읽는다. */
async function drawIdsOfDay(world: OmikujiTestWorld, token: string, day: string): Promise<Array<{ drawId: string; drawIndex: number }>> {
  const slips = await slipsOf(world.store, token);
  return slips
    .filter((row) => row.kstDay === day)
    .map((row) => ({ drawId: row.drawId, drawIndex: row.drawIndex }))
    .sort((a, b) => a.drawIndex - b.drawIndex);
}

/** 소진 응답(409)의 모양이다. */
function expectExhausted(sent: Sent, label: string): void {
  expect(sent.status, `${label} 상태`).toBe(409);
  expect(sent.body.status, `${label} 본문 status`).toBe("exhausted");
  expect(sent.body.kstDay, `${label} 본문 kstDay`).toBe(DAY0);
  expect(sent.body.remaining, `${label} 본문 remaining`).toBe(0);
  expect(String(sent.body.lastResultPath ?? "").endsWith("/santong/result/2026-12-01/3"), `${label} lastResultPath 끝 (${String(sent.body.lastResultPath)})`).toBe(true);
}

describe.each(DB_KINDS)("TC-epic-20261119-i3-005 하루 세 번 한도 (%s)", (db: DbKind) => {
  it(`TC-epic-20261119-i3-005 같은 토큰으로 같은 KST 날짜에 세 번 발급받은 뒤 네 번째 요청은 409 소진 응답을 받고 그날 기록은 회차 1·2·3 세 건 그대로다 (${db})`, async () => {
    const world = makeWorld(db, T0);
    const random = createSeededRandom(5);

    // (가) TOKEN_A 로 네 번 보낸다.
    for (const [index, n] of [1, 2, 3].entries()) {
      const sent = await send(world, random, TOKEN_A, rk(n), `(가) ${n}번째`);
      expect(sent.status, `(가) ${n}번째 상태`).toBe(200);
      expect(sent.body.kstDay, `(가) ${n}번째 kstDay`).toBe(DAY0);
      expect(sent.body.drawIndex, `(가) ${n}번째 drawIndex`).toBe(index + 1);
    }
    expectExhausted(await send(world, random, TOKEN_A, rk(4), "(가) 4번째"), "(가) 4번째");
    const afterA = await drawIdsOfDay(world, TOKEN_A, DAY0);
    expect(afterA.map((row) => row.drawIndex), "(가) 그날 기록의 회차").toEqual([1, 2, 3]);

    // (나) 같은 쿠키로 한 번 더 보내도 같은 3건이다.
    expectExhausted(await send(world, random, TOKEN_A, rk(5), "(나) 5번째"), "(나) 5번째");
    expect(await drawIdsOfDay(world, TOKEN_A, DAY0), "(나) 그날 기록이 (가) 뒤와 같은 행이다").toEqual(afterA);

    // (다) 다른 토큰은 새 한도를 받는다.
    const other = await send(world, random, TOKEN_B, rk(6), "(다) TOKEN_B");
    expect(other.status, "(다) 상태").toBe(200);
    expect(other.body.drawIndex, "(다) drawIndex").toBe(1);
    expect(await world.store.countDraws(TOKEN_A, DAY0), "(다) TOKEN_A 의 그날 기록 수").toBe(3);
    expect(await world.store.countDraws(TOKEN_B, DAY0), "(다) TOKEN_B 의 그날 기록 수").toBe(1);
    const aRowsKept = (await drawIdsOfDay(world, TOKEN_A, DAY0)).filter((row) => afterA.some((old) => old.drawId === row.drawId));
    expect(aRowsKept, "(다) TOKEN_A 의 세 행이 그대로 있다").toEqual(afterA);

    // (라) KST 날짜가 바뀌면 새 한도를 받는다.
    world.clock.set(new Date(T1));
    const next = await send(world, random, TOKEN_A, rk(7), "(라) 다음 날");
    expect(next.status, "(라) 상태").toBe(200);
    expect(next.body.kstDay, "(라) kstDay").toBe(DAY1);
    expect(next.body.drawIndex, "(라) drawIndex").toBe(1);
    expect(await world.store.countDraws(TOKEN_A, DAY0), "(라) TOKEN_A 의 DAY0 기록 수").toBe(3);
    expect(await world.store.countDraws(TOKEN_A, DAY1), "(라) TOKEN_A 의 DAY1 기록 수").toBe(1);
    const aRowsAfterNext = (await drawIdsOfDay(world, TOKEN_A, DAY0)).filter((row) => afterA.some((old) => old.drawId === row.drawId));
    expect(aRowsAfterNext, "(라) TOKEN_A 의 DAY0 세 행이 그대로 있다").toEqual(afterA);
  });
});
