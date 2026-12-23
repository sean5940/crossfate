/**
 * ADR-0069 6절이 정한 새 공개 이름이 모두 있는지 확인한다(앞 증분의 `adr-0057-exports.test.ts` 를 본떴다).
 * 「실제」 는 몸체가 있는 심볼이고 「스텁」 은 꼴만 있는 심볼이며 「타입」 은 값이 없는 타입 이름이다.
 * 스텁 함수의 동작은 여기서 보지 않는다. 동작은 뒤 task 의 시험과 인수 시험이 본다.
 * 상수는 ADR 값과 같은지 본다. `result-view.ts` 는 `server-only` 를 불러오므로 export 줄만 본다.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, expectTypeOf, it } from "vitest";

import { loadBoxScene } from "../../components/omikuji/box-3d/load";
import { EXIT_AT_MS, GRIP_PITCH_DEG, OPEN_AT_MS, STICK_COUNT } from "../../components/omikuji/box-3d/proto-constants";
import type { BoxFlipTimeline, BoxScene, BoxSceneModule, BoxSceneOptions } from "../../components/omikuji/box-3d/scene";
import {
  OMIKUJI_RENDERS,
  RENDER_LIMITS,
  renderEligibility,
  type FallbackReason,
  type OmikujiRender,
} from "../../components/omikuji/render-variant";
import { SYNC_MARKS, effectiveOutputLatency, scheduleSyncedCues, type SyncedCues } from "../../components/omikuji/sound-sync";
import { SANTONG_SCENE } from "../../components/omikuji/santong-scene";
import { OMIKUJI_SANTONG_GLB_SHA256, OMIKUJI_SANTONG_GLB_URL } from "../../content/omikuji/box-asset";
import {
  HEALTH_FORBIDDEN_TERMS,
  HYUNG_SLIP_FORBIDDEN_TERMS,
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_FORTUNE_ITEM_LABELS,
  OMIKUJI_HYUNG_SLIP_GRADES,
  OMIKUJI_SLIP_GRADES,
  OMIKUJI_SLIP_GRADE_LABELS,
  OMIKUJI_SLIP_GRADE_WEIGHTS,
  OMIKUJI_SLIP_POOL_KO,
  validateOmikujiSlips,
  type OmikujiSlipGrade,
  type OmikujiSlipPool,
} from "../../content/omikuji/slips.ko";
import { STICK_NO_MAX, drawSlipOutcome, type SlipOutcome } from "../../server/omikuji/draw";
import { OMIKUJI_SLIP_COLUMNS, type DrawStore, type SlipRecord } from "../../server/omikuji/draw-store";
import type { DrawIssuedResponse } from "../../server/omikuji/handle-draw";
import { createMemoryDrawStore } from "../../server/omikuji/memory-draw-store";
import { FREE_OPEN, isFreeOpen } from "../../server/paid-sale/free-open";
import type { AnalyticsEventName, AnalyticsEventParamMap } from "@/lib/analytics/events";
import { RAPIER_MARKERS, fakeBoxSceneModule } from "@/test-support/omikuji-box";
import { createSeededRandom } from "@/test-support/seeded-random";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

type Status = "실제" | "스텁" | "타입";

/** ADR-0069 6절 새 심볼과 TASK-0a 상태다. 경로는 실제 배치를 따른다(N절 확인 7). */
const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  ["apps/web/components/omikuji/box-3d/load.ts", [["loadBoxScene", "실제"]]],
  [
    "apps/web/components/omikuji/box-3d/scene.ts",
    [
      ["BoxSceneModule", "타입"],
      ["BoxSceneOptions", "타입"],
      ["BoxScene", "타입"],
      ["BoxFlipTimeline", "타입"],
    ],
  ],
  [
    "apps/web/components/omikuji/box-3d/proto-constants.ts",
    [
      ["STICK_COUNT", "실제"],
      ["GRIP_PITCH_DEG", "실제"],
      ["EXIT_AT_MS", "실제"],
      ["OPEN_AT_MS", "실제"],
    ],
  ],
  [
    "apps/web/content/omikuji/box-asset.ts",
    [
      ["OMIKUJI_SANTONG_GLB_URL", "실제"],
      ["OMIKUJI_SANTONG_GLB_SHA256", "실제"],
    ],
  ],
  [
    "apps/web/components/omikuji/render-variant.ts",
    [
      ["OMIKUJI_RENDERS", "실제"],
      ["OmikujiRender", "타입"],
      ["RENDER_LIMITS", "실제"],
      ["FallbackReason", "타입"],
      ["renderEligibility", "실제"],
      ["RenderInput", "타입"],
      ["renderStep", "실제"],
    ],
  ],
  [
    "apps/web/components/omikuji/sound-sync.ts",
    [
      ["SyncedCues", "타입"],
      ["scheduleSyncedCues", "실제"],
      ["effectiveOutputLatency", "실제"],
      ["SYNC_MARKS", "실제"],
    ],
  ],
  [
    "apps/web/content/omikuji/slips.ko.ts",
    [
      ["OMIKUJI_SLIP_GRADES", "실제"],
      ["OmikujiSlipGrade", "타입"],
      ["OMIKUJI_SLIP_GRADE_LABELS", "실제"],
      ["OMIKUJI_SLIP_GRADE_WEIGHTS", "실제"],
      ["OMIKUJI_HYUNG_SLIP_GRADES", "실제"],
      ["OMIKUJI_FORTUNE_ITEMS", "실제"],
      ["OmikujiFortuneItem", "타입"],
      ["OMIKUJI_FORTUNE_ITEM_LABELS", "실제"],
      ["OmikujiPoem", "타입"],
      ["OmikujiArt", "타입"],
      ["OmikujiSlipPool", "타입"],
      ["OMIKUJI_SLIP_POOL_KO", "실제"],
      ["HYUNG_SLIP_FORBIDDEN_TERMS", "실제"],
      ["HEALTH_FORBIDDEN_TERMS", "실제"],
      ["validateOmikujiSlips", "실제"],
    ],
  ],
  [
    "apps/web/server/omikuji/draw.ts",
    [
      ["STICK_NO_MAX", "실제"],
      ["SlipOutcome", "타입"],
      ["drawSlipOutcome", "실제"],
    ],
  ],
  ["apps/web/server/omikuji/handle-draw.ts", [["DrawIssuedResponse", "타입"]]],
  [
    "apps/web/server/omikuji/draw-store.ts",
    [
      ["SlipRecord", "타입"],
      ["OMIKUJI_SLIP_COLUMNS", "실제"],
    ],
  ],
  ["apps/web/server/omikuji/result-view.ts", [["ResultView", "타입"]]],
  [
    "apps/web/server/paid-sale/free-open.ts",
    [
      ["FREE_OPEN", "실제"],
      ["isFreeOpen", "실제"],
    ],
  ],
  ["apps/web/test-support/seeded-random.ts", [["createSeededRandom", "실제"]]],
  [
    "apps/web/test-support/omikuji-box.ts",
    [
      ["RAPIER_MARKERS", "실제"],
      ["fakeBoxSceneModule", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|class|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

function readRepo(file: string): string {
  return readFileSync(join(REPO_ROOT, file), "utf8");
}

describe("ADR-0069 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readRepo(file);
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("함수 이름들이 함수다", () => {
    for (const fn of [
      loadBoxScene,
      renderEligibility,
      scheduleSyncedCues,
      effectiveOutputLatency,
      validateOmikujiSlips,
      drawSlipOutcome,
      isFreeOpen,
      createSeededRandom,
      fakeBoxSceneModule,
    ]) {
      expect(typeof fn).toBe("function");
    }
  });

  it("시그니처가 6절과 같다", () => {
    expectTypeOf(loadBoxScene).returns.toEqualTypeOf<Promise<BoxSceneModule>>();
    expectTypeOf<BoxSceneModule["createBoxScene"]>().parameters.toEqualTypeOf<[HTMLElement, BoxSceneOptions]>();
    expectTypeOf<BoxSceneModule["createBoxScene"]>().returns.toEqualTypeOf<Promise<BoxScene>>();
    expectTypeOf<BoxSceneOptions>().toEqualTypeOf<{ glbUrl: string; onFrame(fps: number): void; onContextLost(): void }>();
    expectTypeOf<BoxScene["playFlip"]>().returns.toEqualTypeOf<BoxFlipTimeline>();
    expectTypeOf<BoxFlipTimeline>().toEqualTypeOf<{ exitAt: number; openAt: number }>();
    expectTypeOf<OmikujiRender>().toEqualTypeOf<"webgl" | "fallback" | "svg_only">();
    expectTypeOf<FallbackReason>().toEqualTypeOf<"load_error" | "timeout" | "low_fps" | "context_lost">();
    expectTypeOf(renderEligibility).returns.toEqualTypeOf<"webgl" | "svg_only">();
    expectTypeOf(scheduleSyncedCues).returns.toEqualTypeOf<SyncedCues>();
    expectTypeOf<SyncedCues>().toEqualTypeOf<{ clickAudibleAt: number; openAudibleAt: number; late: boolean }>();
    expectTypeOf(validateOmikujiSlips).parameters.toEqualTypeOf<[OmikujiSlipPool]>();
    expectTypeOf(validateOmikujiSlips).returns.toEqualTypeOf<string[]>();
    expectTypeOf<SlipOutcome>().toEqualTypeOf<{
      grade: OmikujiSlipGrade;
      stickNo: number;
      poemNo: number;
      artNo: number;
      itemLines: readonly number[];
    }>();
    expectTypeOf<SlipRecord>().toMatchTypeOf<SlipOutcome>();
    expectTypeOf<SlipRecord["drawIndex"]>().toEqualTypeOf<1 | 2 | 3>();
    expectTypeOf<SlipRecord["issuedAt"]>().toEqualTypeOf<string>();
    expectTypeOf<DrawStore["issueSlip"]>().returns.toEqualTypeOf<Promise<SlipRecord | { status: "exhausted" }>>();
    expectTypeOf<DrawStore["findSlipByDay"]>().returns.toEqualTypeOf<Promise<SlipRecord | null>>();
    expectTypeOf<DrawStore["findSlipByRequestKey"]>().returns.toEqualTypeOf<Promise<SlipRecord | null>>();
    expectTypeOf<DrawIssuedResponse["stickNo"]>().toEqualTypeOf<number | undefined>();
    expectTypeOf(isFreeOpen).returns.toEqualTypeOf<boolean>();
    expectTypeOf<"omikuji_fallback">().toMatchTypeOf<AnalyticsEventName>();
    expectTypeOf<AnalyticsEventParamMap["omikuji_fallback"]>().toEqualTypeOf<Record<string, never>>();
  });
});

describe("ADR-0069 상수의 값", () => {
  it("시제품 상수", () => {
    expect(STICK_COUNT).toBe(24);
    expect(EXIT_AT_MS).toBe(900);
    expect(OPEN_AT_MS).toBe(1500);
    expect(GRIP_PITCH_DEG).toBeGreaterThan(20);
    expect(GRIP_PITCH_DEG).toBeLessThan(32);
  });

  it("판 이름·한도·자격", () => {
    expect(OMIKUJI_RENDERS).toEqual(["webgl", "fallback", "svg_only"]);
    expect(RENDER_LIMITS).toMatchObject({ loadTimeoutMs: 6000, warmupMs: 600, warmupFps: 24, runningWindowMs: 2000, runningFps: 20 });
    expect(renderEligibility({ webgl2: true, reducedMotion: false, online: true })).toBe("webgl");
    expect(renderEligibility({ webgl2: false, reducedMotion: false, online: true })).toBe("svg_only");
  });

  it("소리 맞춤 표지", () => {
    expect(SYNC_MARKS).toEqual({
      stickExit: "omikuji:stick-exit",
      numberShown: "omikuji:number-shown",
      clickAudible: "omikuji:click-audible",
      openAudible: "omikuji:open-audible",
      late: "omikuji:sync-late",
    });
  });

  it("등급·항목·확률표", () => {
    expect(OMIKUJI_SLIP_GRADES).toEqual(["daikichi", "kichi", "chukichi", "shokichi", "hankichi", "suekichi", "sueshokichi", "shokyo", "kyo", "daikyo"]);
    expect(OMIKUJI_SLIP_GRADES.map((grade) => OMIKUJI_SLIP_GRADE_LABELS[grade].ko)).toEqual([
      "대길",
      "길",
      "중길",
      "소길",
      "반길",
      "말길",
      "말소길",
      "소흉",
      "흉",
      "대흉",
    ]);
    // 한자 라벨은 ADR 원문 데이터 값이라 코드 점으로 적는다.
    const hanja = OMIKUJI_SLIP_GRADES.map((grade) =>
      [...OMIKUJI_SLIP_GRADE_LABELS[grade].hanja].map((ch) => ch.codePointAt(0)?.toString(16)).join(" "),
    );
    expect(hanja).toEqual(["5927 5409", "5409", "4e2d 5409", "5c0f 5409", "534a 5409", "672b 5409", "672b 5c0f 5409", "5c0f 51f6", "51f6", "5927 51f6"]);
    expect(OMIKUJI_SLIP_GRADES.map((grade) => OMIKUJI_SLIP_GRADE_WEIGHTS[grade])).toEqual([1000, 1600, 1400, 1400, 800, 1000, 800, 1000, 700, 300]);
    expect(Object.values(OMIKUJI_SLIP_GRADE_WEIGHTS).reduce((a, b) => a + b, 0)).toBe(10000);
    expect(OMIKUJI_HYUNG_SLIP_GRADES).toEqual(["shokyo", "kyo", "daikyo"]);
    expect(OMIKUJI_FORTUNE_ITEMS).toEqual(["wish", "waiting", "lost", "travel", "business", "study", "love", "health"]);
    expect(OMIKUJI_FORTUNE_ITEMS.map((item) => OMIKUJI_FORTUNE_ITEM_LABELS[item])).toEqual([
      "소원",
      "기다리는 사람",
      "잃은 물건",
      "여행",
      "장사",
      "학업",
      "연애",
      "건강",
    ]);
  });

  it("빈 문구 풀은 등급·항목 칸이 모두 있다", () => {
    for (const grade of OMIKUJI_SLIP_GRADES) {
      expect(Object.keys(OMIKUJI_SLIP_POOL_KO.lines[grade])).toEqual([...OMIKUJI_FORTUNE_ITEMS]);
      expect(Array.isArray(OMIKUJI_SLIP_POOL_KO.poems[grade])).toBe(true);
      expect(Array.isArray(OMIKUJI_SLIP_POOL_KO.art[grade])).toBe(true);
    }
    expect(Array.isArray(HYUNG_SLIP_FORBIDDEN_TERMS)).toBe(true);
    expect(Array.isArray(HEALTH_FORBIDDEN_TERMS)).toBe(true);
  });

  it("막대 번호 상한·기록 칸·무료 열기", () => {
    expect(STICK_NO_MAX).toBe(100);
    expect(OMIKUJI_SLIP_COLUMNS).toEqual([
      "draw_id",
      "request_key",
      "draw_token",
      "kst_day",
      "draw_index",
      "grade",
      "stick_no",
      "poem_no",
      "art_no",
      "item_lines",
      "issued_at",
      // 문구 판 칸 둘은 ADR-0075(이관 0014)가 더했다.
      "copy_edition",
      "extra_item_lines",
    ]);
    // 유료였던 자리를 모두 여는 스위치다(ADR-0069 2.8).
    expect(FREE_OPEN).toBe(true);
  });

  it("메모리 저장소에 새 메서드 셋이 있다", () => {
    const store = createMemoryDrawStore();
    expect(typeof store.issueSlip).toBe("function");
    expect(typeof store.findSlipByDay).toBe("function");
    expect(typeof store.findSlipByRequestKey).toBe("function");
  });
});

describe("산통 GLB", () => {
  it("주소가 장면 상수의 모델과 같다(ADR-0078 2.8)", () => {
    expect(OMIKUJI_SANTONG_GLB_URL).toBe("/omikuji/santong/santong.glb");
    expect(OMIKUJI_SANTONG_GLB_URL).toBe(SANTONG_SCENE.model);
  });

  it("해시가 모델 바이트의 sha256 과 같다", () => {
    const path = join(REPO_ROOT, "apps/web/public", OMIKUJI_SANTONG_GLB_URL);
    expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(OMIKUJI_SANTONG_GLB_SHA256);
  });

  it("옛 육각 상자 모델은 남지 않는다", () => {
    expect(existsSync(join(REPO_ROOT, "apps/web/public/omikuji/box/omikuji-box.glb"))).toBe(false);
  });
});

describe("시험 지원", () => {
  it("createSeededRandom 은 같은 시드에 같은 값을 낸다", () => {
    const a = createSeededRandom(7);
    const b = createSeededRandom(7);
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    // RandomSource 는 cryptoRandom 처럼 부호 없는 32비트 정수를 낸다.
    for (const x of xs) {
      expect(Number.isInteger(x)).toBe(true);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(2 ** 32);
    }
  });

  it("RAPIER_MARKERS 는 wasm 머리와 rapier 식별자다", () => {
    expect(RAPIER_MARKERS).toEqual(["AGFzbQ", "rapier"]);
  });

  it("fakeBoxSceneModule 은 three·Rapier·운영 장면을 부르지 않는다", () => {
    const source = readRepo("apps/web/test-support/omikuji-box.ts");
    expect(source).not.toMatch(/from ["'](?:three|@dimforge\/[^"']+)["']/);
    expect(source).not.toMatch(/import\(["'][^"']*box-3d\/scene["']\)/);
  });

  it("fakeBoxSceneModule: 기본은 장면을 만들고 failLoad 는 거부한다", async () => {
    const fake = fakeBoxSceneModule();
    const mod = await fake.load();
    const frames: number[] = [];
    const scene = await mod.createBoxScene({} as HTMLElement, { glbUrl: OMIKUJI_SANTONG_GLB_URL, onFrame: (fps) => frames.push(fps), onContextLost: () => {} });
    expect(scene.playFlip(3, 1000)).toEqual({ exitAt: 1000 + EXIT_AT_MS, openAt: 1000 + OPEN_AT_MS });
    scene.dispose();
    expect(fake.scenes).toHaveLength(1);
    expect(fake.scenes[0]?.calls.map((call) => call.name)).toEqual(["createBoxScene", "playFlip", "dispose"]);
    await expect(fakeBoxSceneModule({ failLoad: true }).load()).rejects.toThrow();
  });

  it("fakeBoxSceneModule: loseContext 가 onContextLost 를 부른다", async () => {
    const fake = fakeBoxSceneModule();
    const mod = await fake.load();
    let lost = 0;
    await mod.createBoxScene({} as HTMLElement, { glbUrl: OMIKUJI_SANTONG_GLB_URL, onFrame: () => {}, onContextLost: () => (lost += 1) });
    fake.scenes[0]?.loseContext();
    fake.scenes[0]?.dispose();
    expect(lost).toBe(1);
  });
});

describe("장면 불러오기 경계", () => {
  // 전체 import 그래프(첫 화면 닫힘·다른 소스 0곳)는 `server/omikuji/__tests__/omikuji-three-js-bucket.test.ts` 가 본다.
  it("scene.ts 가 three 를 정적으로, Rapier 를 동적으로 부르고 load.ts 가 import('./scene') 하나만 둔다", () => {
    const scene = readRepo("apps/web/components/omikuji/box-3d/scene.ts");
    expect(scene).toMatch(/from "three";$/m);
    expect(scene).toMatch(/await import\("@dimforge\/rapier3d-compat"\)/);
    expect(scene).not.toMatch(/from "@dimforge\/rapier3d-compat"/);
    const load = readRepo("apps/web/components/omikuji/box-3d/load.ts");
    expect(load.match(/(?<!typeof )import\("\.\/scene"\)/g)).toHaveLength(1);
    expect(load).not.toMatch(/^import [^t].*["']\.\/scene["']/m);
  });

  it("운영 소스에 createSeededRandom 이 남지 않는다", () => {
    expect(readRepo("apps/web/server/omikuji/random.ts")).not.toMatch(/createSeededRandom/);
  });
});
