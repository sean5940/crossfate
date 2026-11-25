// @vitest-environment node
/**
 * omikuji-draw-i5 인수 테스트(node 환경)가 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.ts` 파일에 있다.
 * 보는 것 첫째: 이 디렉터리가 CIC-0002 명령에 잡히고 CIC-0001 제외 패턴에 걸린다.
 * 보는 것 둘째: `server-only`·`next/font/local` 대역이 서서 문구 풀 모듈과 Key 모듈을 불러올 수 있다.
 * 보는 것 셋째: `createOmikujiTestWorld` 가 메모리 세계를 만들고 걷힌다.
 * 보는 것 넷째: 시각 상수·흉 단계·끝 어절 판정·옛 Key 조각 잇기와 `hyungPoolWithClosings` 가 약속대로 움직인다.
 * TASK-1·TASK-2 가 채울 구현 값에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { hyungPoolWithClosings } from "@/test-support/omikuji";

import { DAY0, DAY1, E2_KEY_HEAD, HYUNG, OLD_HOLD, OLD_ST, T0, T1, TOKEN_A, e2, k4, k5 } from "./support/constants";
import { endWordOf } from "./support/helpers";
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

    expect(pattern.test("test/acceptance/omikuji-draw-i5/env.test.ts")).toBe(true);
    expect(pattern.test("test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts")).toBe(true);
    expect(pattern.test("apps/web/server/omikuji/__tests__/omikuji-i4.test.ts")).toBe(false);
  });

  it("env: ci.yml 의 CIC-0002 명령이 test/acceptance 아래를 인수 시험 경로로 돌리고 리포트를 올린다", () => {
    expect(new URL(".", import.meta.url).pathname.endsWith("/test/acceptance/omikuji-draw-i5/")).toBe(true);
    expect(CI_YML).toContain("run: corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json");
    expect(CI_YML).toContain("name: ultra-acceptance-report");
  });
});

describe("env: 모듈 대체", () => {
  it("env: server-only 를 빈 모듈로 바꾸면 문구 풀 모듈과 Key 모듈을 불러올 수 있다", async () => {
    const verses = await import("@/server/omikuji/verses");
    const keys = await import("@/components/omikuji/ux-key");

    expect(typeof verses.hyungClosingViolations).toBe("function");
    expect(typeof verses.lastWordOf).toBe("function");
    expect(typeof keys.uxKeyI4).toBe("function");
    expect(typeof keys.uxKeyI5).toBe("function");
    expect(Array.isArray(keys.MOVED_UX_KEYS)).toBe(true);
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

describe("env: 상수와 순수 도우미", () => {
  it("env: 시각 T0·T1 은 KST 로 DAY0·DAY1 정오이고 흉 단계는 소흉·중흉·대흉 셋이다", () => {
    expect([kstDay(T0), kstDay(T1)]).toEqual([DAY0, DAY1]);
    expect([T0.slice(11, 13), T1.slice(11, 13)]).toEqual(["03", "03"]);
    expect([...HYUNG]).toEqual(["sohyung", "junghyung", "daehyung"]);
  });

  it("env: endWordOf 는 마지막 문장의 마지막 어절에서 끝 문장부호를 뗀다", () => {
    expect(endWordOf("오늘은 쉬어 가요. 구름은 내일이면 걷혀요.")).toBe("걷혀요");
    expect(endWordOf("이미 충분히 잘하고 있어요!")).toBe("있어요");
  });

  it("env: 옛 Key 두 개는 조각을 이어 만든 네 마디이고 k5 는 이 에픽 Key 머리를 붙이며 k4·e2 는 레지스트리 요소를 새 Key 로 바꾼다", () => {
    expect(OLD_HOLD.split(".")).toEqual(["ux", "omikuji_draw", "01", "hold_button"]);
    expect(OLD_ST.split(".")).toEqual(["ux", "omikuji_draw_i3", "02", "save_status"]);
    expect(k5("02.save_status").split(".")).toEqual(["ux", "omikuji_draw_i5", "02", "save_status"]);
    expect(E2_KEY_HEAD).toBe("ux.epic_20261119_i2.");
    expect(k4("02.save_image")).toBe("ux.epic_20261119_i2.02.save_image");
    expect(e2("02.save_status")).toBe("ux.epic_20261119_i2.02.save_status");
  });

  it('env: hyungPoolWithClosings(["있어요","좋아요"]) 는 흉 단계에 두 편을 나눠 담고 각 풀이가 준 끝 어절로 끝난다', () => {
    const pool = hyungPoolWithClosings(["있어요", "좋아요"]) as Readonly<Record<string, readonly { reading: string; retired?: boolean }[]>>;

    const hyungVerses = HYUNG.flatMap((grade) => pool[grade] ?? []);
    expect(hyungVerses).toHaveLength(2);
    expect(hyungVerses.map((verse) => endWordOf(verse.reading)).sort()).toEqual(["있어요", "좋아요"].sort());
    expect(hyungVerses.every((verse) => verse.retired !== true)).toBe(true);
  });
});
