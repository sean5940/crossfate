// @vitest-environment node
/**
 * omikuji-draw-i6 인수 테스트(node 환경)가 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task1-*.test.ts(x)` 파일에 있다.
 * 보는 것 첫째: 이 디렉터리가 CIC-0002 명령에 잡히고 CIC-0001 제외 패턴에 걸린다.
 * 보는 것 둘째: `server-only`·`next/font/local` 대역이 서서 Key 모듈을 불러올 수 있다.
 * 보는 것 셋째: `createOmikujiTestWorld` 가 메모리 세계를 만들고 걷힌다.
 * 보는 것 넷째: 시각 상수·간격 상수·Key 후보 목록과 클래스 계산 도우미가 약속대로 움직인다.
 * TASK-1 이 채울 구현 값(`save-gap.ts` 상수·판정 함수·저장 안내 Key 달기)에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  COPY_KEYS,
  CTA_KEYS,
  DAY0,
  DAY1,
  GAP,
  HOLD_KEYS,
  SAVE_BTN_KEYS,
  SAVE_NOTE_KEY,
  SHAKE_KEYS,
  SOUND_KEYS,
  SPACING_UNIT_PX,
  ST_KEYS,
  T0,
  T1,
  TOKEN_A,
  TOL,
} from "./support/constants";
import { nextFontModule, resetHolder } from "./support/modules";
import { disposeWorlds, makeWorld, seed } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetHolder();
  disposeWorlds();
});

/** vitest 의 제외 패턴(glob)을 정규식으로 바꾼다. 이 파일이 쓰는 `**` 와 `*` 만 다룬다. */
function globToRegExp(glob: string): RegExp {
  const body = glob
    .split("**")
    .map((part) => part.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*"))
    .join(".*");
  return new RegExp(`^${body}$`);
}

const CI_YML = readFileSync(new URL("../../../.github/workflows/ci.yml", import.meta.url), "utf8");

/** ISO 시각의 KST 날짜다. */
function kstDay(iso: string): string {
  return new Date(new Date(iso).getTime() + 9 * 3_600_000).toISOString().slice(0, 10);
}

describe("env: 시험 루트와 CI 명령", () => {
  it("env: 이 디렉터리의 시험 파일은 CIC-0001 의 제외 패턴에 걸리고 일반 단위 시험 경로는 걸리지 않는다", () => {
    const excluded = /run: corepack pnpm test --exclude '([^']+)'/.exec(CI_YML)?.[1];
    expect(excluded, "ci.yml 의 CIC-0001 test 명령").toBe("**/acceptance/**");
    const pattern = globToRegExp(excluded ?? "");

    expect(pattern.test("test/acceptance/omikuji-draw-i6/env.test.ts")).toBe(true);
    expect(pattern.test("test/acceptance/omikuji-draw-i6/task1-save-gap-verdict.test.ts")).toBe(true);
    expect(pattern.test("apps/web/server/omikuji/__tests__/omikuji-i4.test.ts")).toBe(false);
  });

  it("env: ci.yml 의 CIC-0002 명령이 test/acceptance 아래를 인수 시험 경로로 돌리고 리포트를 올린다", () => {
    expect(new URL(".", import.meta.url).pathname.endsWith("/test/acceptance/omikuji-draw-i6/")).toBe(true);
    expect(CI_YML).toContain("run: corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json");
    expect(CI_YML).toContain("name: ultra-acceptance-report");
  });
});

describe("env: 모듈 대체", () => {
  it("env: server-only 를 빈 모듈로 바꾸면 Key 모듈을 불러올 수 있다", async () => {
    const keys = await import("@/components/omikuji/ux-key");

    expect(typeof keys.uxKeyI4).toBe("function");
    expect(typeof keys.uxKeyI5).toBe("function");
    expect(typeof keys.uxKeyI6).toBe("function");
  });

  it("env: next/font/local 은 어떤 글꼴 이름이든 붓글씨 대역 객체를 낸다", async () => {
    const local = (await import("@/node_modules/next/font/local/index.js")) as unknown as Record<string, (options: object) => unknown>;

    expect(local.default?.({ src: "./x.woff2" })).toEqual({ className: "brush", style: { fontFamily: "Brush" } });
    expect(nextFontModule.then).toBeUndefined();
  });
});

describe("env: 시험 세계", () => {
  it("env: memory 시험 세계는 createOmikujiTestWorld 로 서서 시드 한 건을 넣고 disposeWorlds 뒤에도 새 세계를 다시 만들 수 있다", async () => {
    const world = makeWorld("memory", T0);
    const record = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });

    expect([record.grade, record.drawIndex]).toEqual(["junghyung", 1]);
    expect(await world.store.countDraws(TOKEN_A, DAY0)).toBe(1);
    expect(world.clock.now().toISOString()).toBe(T0);

    disposeWorlds();
    expect(await makeWorld("memory").store.countDraws(TOKEN_A, DAY0)).toBe(0);
  });
});

describe("env: 상수와 Key 후보", () => {
  it("env: 시각 T0·T1 은 KST 로 DAY0·DAY1 정오이고 간격 기준값은 8px 허용 1px 이며 Tailwind 단위는 4px 이다", () => {
    expect([kstDay(T0), kstDay(T1)]).toEqual([DAY0, DAY1]);
    expect([T0.slice(11, 13), T1.slice(11, 13)]).toEqual(["03", "03"]);
    expect([GAP, TOL, SPACING_UNIT_PX]).toEqual([8, 1, 4]);
  });

  it("env: Key 후보 목록은 중복 없이 모두 ux. 로 시작하는 네 마디 이상 문자열이고 저장 안내 Key 는 이번 증분 접두를 쓴다", () => {
    for (const keys of [ST_KEYS, SAVE_BTN_KEYS, SOUND_KEYS, SHAKE_KEYS, HOLD_KEYS, CTA_KEYS, COPY_KEYS]) {
      expect(new Set(keys).size).toBe(keys.length);
      expect(keys.length).toBeGreaterThanOrEqual(1);
      for (const key of keys) expect(key.split(".").length).toBeGreaterThanOrEqual(4);
      for (const key of keys) expect(key.startsWith("ux.")).toBe(true);
    }
    expect(SAVE_NOTE_KEY.split(".")).toEqual(["ux", "omikuji_draw_i6", "02", "save_note"]);
  });
});
