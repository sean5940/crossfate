// @vitest-environment node
/**
 * omikuji-draw-i3 증분(ADR-0042)의 비인수 필수 게이트 시험이다.
 * batch 마다 자기 몫을 더한다. 이 파일은 공유 ID 충돌 재시도와 6절 새 이름의 export 줄을 본다.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_SOUND_MAX_MS, OMIKUJI_SOUND_SRC } from "@/components/omikuji/sound";
import { uxKeyI3 } from "@/components/omikuji/ux-key";
import type { D1Database } from "@/lib/db/d1";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import {
  createOmikujiTestWorld,
  omikujiPageDeps,
  seedOmikujiDraw,
  stubMonetizationMode,
} from "@/test-support/omikuji";

import { createD1DrawStore } from "../d1-draw-store";
import { SHARE_ID_MAX_ATTEMPTS, ShareIdConflictError, type DrawStore, type IssueDrawInput } from "../draw-store";
import { createFileDrawStore } from "../file-draw-store";
import { createMemoryDrawStore } from "../memory-draw-store";
import { omikujiShareUrl } from "../paths";
import { loadResultView } from "../result-view";
import { SHARE_ID_PATTERN } from "../share-id";
import { importClosure } from "./import-graph";

const WEB_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

const TOKEN = "a".repeat(32);
const OTHER_TOKEN = "b".repeat(32);
const ID_A = "AAAAAAAAAAAA";
const ID_B = "BBBBBBBBBBBB";
const ID_C = "CCCCCCCCCCCC";

function input(n: number): IssueDrawInput {
  return {
    drawId: `draw-id-${n}`,
    requestKey: `request-key-${String(n).padStart(8, "0")}`,
    token: TOKEN,
    kstDay: "2026-12-01",
    grade: "botong",
    verseNo: 1,
    issuedAt: new Date("2026-12-01T01:00:00.000Z"),
  };
}

/** 값을 차례로 내고 다 쓰면 마지막 값을 되풀이하며 부른 횟수를 센다. */
function countingGenerator(...ids: string[]): { next: () => string; calls: () => number } {
  let calls = 0;
  return {
    next: () => ids[Math.min(calls++, ids.length - 1)] as string,
    calls: () => calls,
  };
}

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

const stores: [string, (db?: D1Database) => Promise<DrawStore>][] = [
  ["D1(sqliteD1)", async (db = sqliteD1()) => createD1DrawStore(db)],
  [
    "파일",
    async () => {
      const dir = await mkdtemp(join(tmpdir(), "omikuji-i3-share-"));
      dirs.push(dir);
      return createFileDrawStore(dir);
    },
  ],
  ["메모리", async () => createMemoryDrawStore()],
];

describe("공유 ID 충돌 재시도 (ADR-0042 2.1 다)", () => {
  it("omikuji share id retries on collision", async () => {
    for (const [name, make] of stores) {
      // 앞 두 번 남의 ID 를 내면 셋째 ID 가 붙는다
      const store = await make();
      await store.issueDraw(input(1));
      await store.issueDraw(input(2));
      await store.issueDraw(input(3));
      await store.ensureShareId("draw-id-1", () => ID_A);
      const twice = countingGenerator(ID_A, ID_A, ID_B);
      expect(await store.ensureShareId("draw-id-2", twice.next), `${name}: 두 번 겹친 뒤 셋째 ID`).toBe(ID_B);
      expect(twice.calls(), `${name}: 두 번 겹친 뒤 생성기 호출 수`).toBe(3);

      // 세 번 모두 남의 ID 면 ShareIdConflictError 로 거부되고 공유 행은 늘지 않는다
      const always = countingGenerator(ID_A);
      await expect(store.ensureShareId("draw-id-3", always.next), `${name}: 세 번 모두 겹침`).rejects.toBeInstanceOf(
        ShareIdConflictError,
      );
      expect(always.calls(), `${name}: 세 번 모두 겹칠 때 생성기 호출 수`).toBe(SHARE_ID_MAX_ATTEMPTS);
      const rows = await store.listShareRows();
      expect(
        rows.map((row) => [row.drawId, row.shareId]),
        `${name}: 거부된 뽑기의 공유 행 0개와 남의 행 그대로`,
      ).toEqual([
        ["draw-id-1", ID_A],
        ["draw-id-2", ID_B],
      ]);
    }

    for (const [name, make] of stores) {
      // 같은 뽑기에 두 번과 동시에 다섯 번 부르면 모두 같은 ID 이고 공유 행은 1개다
      const store = await make();
      await store.issueDraw(input(4));
      const first = await store.ensureShareId("draw-id-4", () => ID_C);
      const second = await store.ensureShareId("draw-id-4", () => ID_A);
      expect(second, `${name}: 두 번째 요청`).toBe(first);
      const parallel = await Promise.all([1, 2, 3, 4, 5].map(() => store.ensureShareId("draw-id-4")));
      expect(new Set([first, ...parallel]).size, `${name}: 동시 다섯 번`).toBe(1);
      expect(await store.listShareRows(), `${name}: 공유 행 수`).toHaveLength(1);
    }

    // D1 은 넣는 문장이 모두 대상 없는 on conflict do nothing 이다. draw_id 로 대상을 좁히면 share_id 충돌이 던진다.
    const db = sqliteD1();
    const inserts: string[] = [];
    const recording: D1Database = {
      ...db,
      prepare: (sql) => {
        if (sql.includes("insert into omikuji_draw_shares")) inserts.push(sql);
        return db.prepare(sql);
      },
    };
    const d1 = createD1DrawStore(recording);
    await d1.issueDraw(input(1));
    await d1.issueDraw(input(2));
    await d1.ensureShareId("draw-id-1", () => ID_A);
    await d1.ensureShareId("draw-id-2", countingGenerator(ID_A, ID_B).next);
    expect(inserts.length, "D1: 공유 행을 넣는 문장 수").toBe(3);
    for (const sql of inserts) {
      expect(sql, "D1: 대상 없는 do nothing").toMatch(/on conflict do nothing/);
      expect(sql, "D1: draw_id 대상 없음").not.toMatch(/on conflict\s*\(/);
    }
  });
});

describe("공유 주소와 소리 상수 (ADR-0042 6절)", () => {
  it("공유 주소의 유입 표시 캠페인은 omikuji-draw-i3 이다", () => {
    expect(omikujiShareUrl("https://x.example", "k7Qm2xPa9cZZ")).toBe(
      "https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3",
    );
  });

  it("효과음 경로는 wav 이고 길이 상한은 흔들기 400ms 열기 800ms 다", () => {
    expect(OMIKUJI_SOUND_SRC).toEqual({ shake: "/omikuji/sound/shake.wav", open: "/omikuji/sound/open.wav" });
    expect(OMIKUJI_SOUND_MAX_MS).toEqual({ shake: 400, open: 800 });
  });
});

const AD_MODULE_PATTERN = /ad-unlock|rewarded-ad/;
const DRAW_MODULE_DIRS = ["components/omikuji", "server/omikuji", "app/[locale]/omikuji"];

/** 세 디렉터리에서 시험 폴더 밖의 소스 파일을 모은다. */
function drawModuleSources(): string[] {
  return DRAW_MODULE_DIRS.flatMap((dir) =>
    readdirSync(join(WEB_ROOT, dir), { recursive: true, encoding: "utf8" })
      .filter((name) => /\.tsx?$/.test(name) && !name.split(sep).includes("__tests__"))
      .map((name) => join(WEB_ROOT, dir, name)),
  );
}

/** 시작 파일에서 값 import 를 따라가 닿는 파일 가운데 경로에 광고 모듈이 들거나 `getMonetizationConfig` 글자가 든 파일을 모은다. */
function adCodeHits(starts: readonly string[]): string[] {
  return importClosure(starts).flatMap(({ file }) => {
    const relativePath = relative(WEB_ROOT, file);
    return [
      ...(AD_MODULE_PATTERN.test(relativePath) ? [`${relativePath} (광고 모듈 경로)`] : []),
      ...(readFileSync(file, "utf8").includes("getMonetizationConfig") ? [`${relativePath} (getMonetizationConfig)`] : []),
    ];
  });
}

/** 소스의 모든 import·재내보내기 문(`import type` 포함)에서 경로 글에 광고 모듈이 드는 것을 모은다. */
function adImportPathsIn(source: string): string[] {
  const statements = source.matchAll(/^(?:import|export)\s[^;]*?\sfrom\s+["']([^"']+)["']|^import\s+["']([^"']+)["']/gm);
  return [...statements].map((match) => match[1] ?? match[2] ?? "").filter((specifier) => AD_MODULE_PATTERN.test(specifier));
}

function adImportPaths(files: readonly string[]): string[] {
  return files.flatMap((file) => adImportPathsIn(readFileSync(file, "utf8")).map((specifier) => `${relative(WEB_ROOT, file)} -> ${specifier}`));
}

describe("뽑기·결과·공유 모듈의 광고 코드 경계 (ADR-0042 2.2)", () => {
  it("omikuji modules avoid ad code", () => {
    const starts = drawModuleSources();

    expect(starts.length).toBeGreaterThan(0);
    expect(adCodeHits(starts)).toEqual([]);
    expect(adImportPaths(starts)).toEqual([]);
  });

  it("광고 모듈을 가져오는 파일에서 시작하면 경로에 광고 모듈이 든 파일이 잡힌다", () => {
    const hits = adCodeHits([join(WEB_ROOT, "components/checkout/ad-checkout.tsx")]);

    expect(hits.filter((hit) => hit.startsWith("server/ad-unlock/") && hit.endsWith("(광고 모듈 경로)"))).not.toEqual([]);
  });

  it("getMonetizationConfig 를 내는 모듈에서 시작하면 그 글자가 든 파일이 잡힌다", () => {
    expect(adCodeHits([join(WEB_ROOT, "server/ad-unlock/mode.ts")])).toContain("server/ad-unlock/mode.ts (getMonetizationConfig)");
  });

  it("타입만 가져오는 import 와 재내보내기도 경로 글자로 잡힌다", () => {
    const source = [
      'import type { MonetizationConfig } from "@/server/ad-unlock/mode";',
      'export { RewardUnlockPanel } from "@/components/ad-unlock/RewardUnlockPanel";',
      'import { OMIKUJI_SOUND_SRC } from "./sound";',
    ].join("\n");

    expect(adImportPathsIn(source)).toEqual(["@/server/ad-unlock/mode", "@/components/ad-unlock/RewardUnlockPanel"]);
  });
});

describe.each(["memory", "sqlite", "file"] as const)("결과 화면 값 읽기(%s 세계)", (db) => {
  const DAY = "2026-12-01";

  it("토큰이 없거나 다른 토큰이거나 없는 회차거나 풀에 없는 글 번호면 null 이다", async () => {
    const world = createOmikujiTestWorld({ db });
    await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "daeun" });
    await seedOmikujiDraw(world, { token: OTHER_TOKEN, kstDay: DAY, drawIndex: 1, grade: "soun", verseNo: 9999 });
    const deps = { store: world.store };

    expect(await loadResultView(null, DAY, 1, deps)).toBeNull();
    expect(await loadResultView("c".repeat(32), DAY, 1, deps)).toBeNull();
    expect(await loadResultView(TOKEN, DAY, 2, deps)).toBeNull();
    expect(await loadResultView(OTHER_TOKEN, DAY, 1, deps)).toBeNull();
    // 양성 대조: 같은 토큰·날짜·회차로 읽히는 뽑기는 null 이 아니다
    expect(await loadResultView(TOKEN, DAY, 1, deps)).not.toBeNull();
  });

  it("맞는 토큰으로 읽으면 12자 꼴 공유 ID 가 붙고 두 번 읽어도 같다", async () => {
    const world = createOmikujiTestWorld({ db });
    await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 2, grade: "daeun", verseNo: 1 });
    const deps = { store: world.store };

    const first = await loadResultView(TOKEN, DAY, 2, deps);
    const second = await loadResultView(TOKEN, DAY, 2, deps);

    expect(first?.shareId).toMatch(SHARE_ID_PATTERN);
    expect(second?.shareId).toBe(first?.shareId);
    expect(await world.store.listShareRows()).toHaveLength(1);
  });

  it("맞는 토큰으로 읽으면 남은 횟수와 단계 이름과 그림 경로가 그 뽑기 값이다", async () => {
    const world = createOmikujiTestWorld({ db });
    await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 2, grade: "daeun", verseNo: 1 });

    const view = await loadResultView(TOKEN, DAY, 2, { store: world.store });

    expect(view).toMatchObject({
      kstDay: DAY,
      drawIndex: 2,
      grade: "daeun",
      gradeName: "대운",
      inkSrc: "/omikuji/ink/daeun.webp",
      remainingToday: 1,
    });
    expect(view?.verse.no).toBe(1);
  });
});

describe("시험 세계의 광고 모드 바꾸기와 사이트 주소 (ADR-0042 6절)", () => {
  const MODE = "MONETIZATION_MODE";
  const UNIT = "AD_REWARDED_UNIT_PATH";
  const saved: Record<string, string | undefined> = {};

  beforeEach(() => {
    saved[MODE] = process.env[MODE];
    saved[UNIT] = process.env[UNIT];
  });

  afterEach(() => {
    for (const key of [MODE, UNIT]) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  it("광고 모드를 고르면 모드 값이 ad 이고 광고 단위 경로가 글자로 들어간다", () => {
    const restore = stubMonetizationMode("ad");

    expect(process.env[MODE]).toBe("ad");
    expect(typeof process.env[UNIT]).toBe("string");
    restore();
  });

  it("되돌리는 함수를 부르면 바꾸기 전 두 값으로 돌아간다", () => {
    process.env[MODE] = "pay";
    process.env[UNIT] = "/before/unit";

    stubMonetizationMode("ad")();

    expect([process.env[MODE], process.env[UNIT]]).toEqual(["pay", "/before/unit"]);
  });

  it("바꾸기 전에 없던 값은 되돌린 뒤에도 없다", () => {
    delete process.env[MODE];
    delete process.env[UNIT];

    stubMonetizationMode("ad")();

    expect([MODE in process.env, UNIT in process.env]).toEqual([false, false]);
  });

  it("결제 모드와 미설정 모드도 되돌리면 앞 값으로 돌아간다", () => {
    process.env[MODE] = "ad";
    process.env[UNIT] = "/before/unit";

    const restorePay = stubMonetizationMode("pay");
    const payValues = [process.env[MODE], process.env[UNIT]];
    restorePay();
    const afterPay = [process.env[MODE], process.env[UNIT]];
    const restoreUnset = stubMonetizationMode("unset");
    const unsetValues = [process.env[MODE], process.env[UNIT]];
    restoreUnset();

    expect(payValues).toEqual(["pay", undefined]);
    expect(afterPay).toEqual(["ad", "/before/unit"]);
    expect(unsetValues).toEqual([undefined, undefined]);
    expect([process.env[MODE], process.env[UNIT]]).toEqual(["ad", "/before/unit"]);
  });

  it("사이트 주소를 주면 그 값이고 주지 않으면 시험용 기본 주소다", () => {
    const world = createOmikujiTestWorld();

    expect(omikujiPageDeps(world, { siteOrigin: "https://x.example" }).siteOrigin).toBe("https://x.example");
    expect(omikujiPageDeps(world, {}).siteOrigin).toBe("https://crossfate.example");
  });
});

describe("i3 UX Key 와 새 문구 (ADR-0042 6절)", () => {
  it("결과 화면의 UX Key 는 ux.omikuji_draw_i3 머리에 화면 번호와 요소 이름을 붙여 만든다", () => {
    expect(uxKeyI3("02", "copy_manual_field")).toBe("ux.omikuji_draw_i3.02.copy_manual_field");
    expect(uxKeyI3("01", "sound_toggle")).toBe("ux.omikuji_draw_i3.01.sound_toggle");
  });

  it("직접 복사 안내와 찾을 수 없음 문구 다섯이 화면 명세 표와 글자까지 같다", () => {
    const { copyManualNote, copyManualFieldLabel, notFoundTitle, notFoundMessage, notFoundLink } =
      OMIKUJI_RESULT_COPY_KO;
    expect({ copyManualNote, copyManualFieldLabel, notFoundTitle, notFoundMessage, notFoundLink }).toEqual({
      copyManualNote: "링크를 자동으로 복사하지 못했어요. 아래 주소를 선택해서 직접 복사해 주세요.",
      copyManualFieldLabel: "공유 주소",
      notFoundTitle: "이 뽑기를 찾을 수 없어요",
      notFoundMessage: "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.",
      notFoundLink: "오늘의 운세 뽑으러 가기",
    });
  });
});

/** 파일(apps/web 기준)과 그 파일이 내보내야 하는 이름. batch 마다 자기 몫을 더한다. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  ["server/omikuji/draw-store.ts", ["SHARE_ID_MAX_ATTEMPTS", "ShareIdConflictError"]],
  ["components/omikuji/sound.ts", ["OMIKUJI_SOUND_SRC", "OMIKUJI_SOUND_MAX_MS"]],
  ["components/omikuji/ux-key.ts", ["OmikujiI3Screen", "uxKeyI3"]],
  ["test-support/omikuji.ts", ["stubMonetizationMode"]],
  [
    "components/omikuji/share-actions.ts",
    ["CopyOutcome", "copyShareUrl", "canNativeShare", "NativeShareOutcome", "nativeShare"],
  ],
  ["components/omikuji/share-image-context.tsx", ["OmikujiShareImageProvider", "useShareImage"]],
  ["components/omikuji/OmikujiSaveButton.tsx", ["OmikujiSaveButton"]],
  ["components/omikuji/OmikujiShareBox.tsx", ["OmikujiShareBoxProps", "OmikujiShareBox"]],
  ["components/omikuji/OmikujiResultNotFound.tsx", ["OmikujiResultNotFound"]],
  [
    "app/[locale]/omikuji/result/[day]/[n]/page.tsx",
    ["dynamic", "OmikujiResultPageOutcome", "resolveOmikujiResultPage", "generateMetadata"],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function|class) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0042 6절 새 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(`${WEB_ROOT}${file}`, "utf8");
    expect(names.filter((name) => !hasExportLine(source, name))).toEqual([]);
  });

  it("결과 라우트의 not-found.tsx 는 NotFound 함수를 기본 export 로 낸다", () => {
    const source = readFileSync(`${WEB_ROOT}app/[locale]/omikuji/result/[day]/[n]/not-found.tsx`, "utf8");
    expect(source).toMatch(/^export default function NotFound\b/m);
  });
});
