/**
 * 오미쿠지 뽑기 인수 시험이 쓰는 시험 세계다 (ADR-0041 6절, 테스트 계획 1절 「시드」).
 *
 * 세 가지 저장소 세계를 만든다. `memory` 는 메모리 구현이고 `sqlite` 는 `sqliteD1()` 위 D1 구현이고 `file` 은 임시 디렉터리
 * 위 파일 구현이다. 불태우기 저장소의 D1·파일 구현은 TASK-3 이 채울 때까지 스텁이라 그 두 세계에서 `seedOmikujiBurn` 은
 * 태운 기록을 남기지 못하고 던지지도 않는다.
 */

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { HOLD_DURATION_MS } from "@/components/omikuji/gauge";
import { adModeEnv } from "@/test-support/ad-unlock";
import { AD_REWARDED_UNIT_PATH_ENV, MONETIZATION_MODE_ENV, monetizationConfig } from "@/server/ad-unlock/mode";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import { newBurnRequestId, type OmikujiBurnStore } from "@/server/omikuji/burn-store";
import { createD1OmikujiBurnStore } from "@/server/omikuji/d1-burn-store";
import { createD1DrawStore } from "@/server/omikuji/d1-draw-store";
import type { DrawRecord, DrawStore } from "@/server/omikuji/draw-store";
import { createFileOmikujiBurnStore } from "@/server/omikuji/file-burn-store";
import { createFileDrawStore } from "@/server/omikuji/file-draw-store";
import type { OmikujiDrawIndex, OmikujiGrade } from "@/server/omikuji/grades";
import { createMemoryOmikujiBurnStore } from "@/server/omikuji/memory-burn-store";
import { createMemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import type { OmikujiPageDeps } from "@/server/omikuji/result-view";
import { DRAW_TOKEN_COOKIE } from "@/server/omikuji/token";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import type { Clock } from "@/server/time";

export interface OmikujiTestWorld {
  store: DrawStore;
  burns: OmikujiBurnStore;
  clock: Clock & { set(at: Date): void };
}

/** 앞 증분 인수 시험의 운영 주소와 같은 값이다. `getSiteOrigin()` 은 환경값이 없으면 던지므로 쓰지 않는다. */
const TEST_SITE_ORIGIN = "https://crossfate.example";

/** 누르고 있기 시험이 시계를 앞당길 값이다. 게이지가 차는 때에서 한 프레임 넘겨야 경계에 걸리지 않는다. */
export const HOLD_ADVANCE_MS: number = HOLD_DURATION_MS + 50;

export function createOmikujiTestWorld(input: { now?: Date; db?: "sqlite" | "memory" | "file" } = {}): OmikujiTestWorld {
  let current = input.now ?? new Date("2026-12-01T01:00:00.000Z");
  const clock = {
    now: () => new Date(current.getTime()),
    set: (at: Date) => {
      current = new Date(at.getTime());
    },
  };
  const db = input.db ?? "memory";
  if (db === "sqlite") {
    const d1 = sqliteD1();
    return { store: createD1DrawStore(d1), burns: createD1OmikujiBurnStore(d1), clock };
  }
  if (db === "file") {
    const dir = mkdtempSync(path.join(tmpdir(), "omikuji-world-"));
    return { store: createFileDrawStore(dir), burns: createFileOmikujiBurnStore(dir), clock };
  }
  return { store: createMemoryDrawStore(), burns: createMemoryOmikujiBurnStore(), clock };
}

/** 주지 않으면 그 단계에서 뽑히지 않는(retired) 글이 아닌 첫 글의 번호다. */
function defaultVerseNo(grade: OmikujiGrade): number {
  const verse = OMIKUJI_VERSES_KO[grade].find((item) => item.retired !== true);
  if (verse === undefined) throw new Error(`${grade} 단계에 뽑을 수 있는 글이 없다`);
  return verse.no;
}

/**
 * 그 토큰·날짜의 `drawIndex` 번째 뽑기를 저장소에 넣는다. 저장소가 회차를 차례로 매기므로 앞 회차가 비어 있으면
 * 보통 단계의 뽑기로 채운 뒤 넣는다. 그 회차가 이미 있으면 던진다.
 */
export async function seedOmikujiDraw(
  world: OmikujiTestWorld,
  input: { token: string; kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; verseNo?: number },
): Promise<DrawRecord> {
  const used = await world.store.countDraws(input.token, input.kstDay);
  if (used >= input.drawIndex) throw new Error(`${input.kstDay} ${input.drawIndex}번째 뽑기가 이미 있어 넣지 못했다`);
  let record: DrawRecord | null = null;
  for (let index = used + 1; index <= input.drawIndex; index++) {
    const isTarget = index === input.drawIndex;
    const grade = isTarget ? input.grade : "botong";
    const key = `seed-${input.token.slice(0, 8)}-${input.kstDay}-${index}`;
    const result = await world.store.issueDraw({
      drawId: key,
      requestKey: key,
      token: input.token,
      kstDay: input.kstDay,
      grade,
      verseNo: isTarget ? (input.verseNo ?? defaultVerseNo(grade)) : defaultVerseNo(grade),
      issuedAt: world.clock.now(),
    });
    if (result.kind !== "issued") throw new Error(`${input.kstDay} ${index}번째 뽑기를 넣지 못했다`);
    if (isTarget) record = result.record;
  }
  if (record === null) throw new Error("뽑기를 넣지 못했다");
  return record;
}

export function omikujiPageDeps(
  world: OmikujiTestWorld,
  input: { token?: string | null; mode?: "pay" | "ad" | "unset"; siteOrigin?: string } = {},
): Partial<OmikujiPageDeps> {
  return {
    store: world.store,
    burns: world.burns,
    clock: world.clock,
    config: monetizationConfig(adModeEnv(input.mode ?? "pay")),
    cookieHeader: input.token === undefined || input.token === null ? null : `${DRAW_TOKEN_COOKIE}=${input.token}`,
    siteOrigin: input.siteOrigin ?? TEST_SITE_ORIGIN,
  };
}

/**
 * `process.env` 의 광고 모드 두 값(`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`)을 그 모드의 값으로 바꾸고
 * 앞 값으로 되돌리는 함수를 준다. 없던 값은 없는 채로 돌아간다. 광고 모드를 켠 문맥을 시험할 때 쓴다.
 */
export function stubMonetizationMode(mode: "pay" | "ad" | "unset"): () => void {
  const next = adModeEnv(mode);
  const keys = [MONETIZATION_MODE_ENV, AD_REWARDED_UNIT_PATH_ENV];
  const before = keys.map((key) => [key, process.env[key]] as const);
  for (const key of keys) {
    const value = next[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return () => {
    for (const [key, value] of before) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
}

/**
 * 그 뽑기의 태운 시각을 `grantBurn` 을 거쳐 남긴다. 결과가 `granted` 가 아니어도 던지지 않는다
 * (D1·파일 세계의 불태우기 저장소는 TASK-3 이 채울 때까지 스텁이다).
 */
export async function seedOmikujiBurn(world: OmikujiTestWorld, input: { drawId: string; burnedAt: Date }): Promise<void> {
  const draw = (await world.store.listDrawRows()).find((row) => row.drawId === input.drawId);
  const requestId = newBurnRequestId();
  await world.burns.createBurnRequest({
    requestId,
    drawId: input.drawId,
    token: draw?.token ?? "",
    createdAt: input.burnedAt,
  });
  await world.burns.grantBurn({
    requestId,
    transactionId: `seed-${requestId}`,
    grantId: `seed-grant-${requestId}`,
    now: input.burnedAt,
  });
}
