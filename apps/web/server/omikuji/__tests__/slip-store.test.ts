// @vitest-environment node
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import type { D1Database } from "@/lib/db/d1";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { createD1DrawStore, SLIP_COLUMNS } from "../d1-draw-store";
import type { SlipOutcome } from "../draw";
import { isSlipRecord, OMIKUJI_SLIP_COLUMNS, type DrawStore, type IssueDrawInput, type IssueSlipInput } from "../draw-store";
import { createFileDrawStore } from "../file-draw-store";
import { createMemoryDrawStore } from "../memory-draw-store";
import { loadResultView, loadSlipResultView, loadSlipSharedView, loadSharedView } from "../result-view";
import { SlipContentError } from "../slip-content";

const TOKEN = "b".repeat(32);
const DAY = "2026-12-21";
const ISSUED = "2026-12-21T01:00:00.000Z";

const outcome = (stickNo: number): SlipOutcome => ({
  grade: "chukichi",
  stickNo,
  poemNo: 1,
  artNo: 2,
  itemLines: [1, 2, 3, 1, 2, 3, 1, 2],
});

const slipInput = (n: number, overrides: Partial<IssueSlipInput> = {}): IssueSlipInput => ({
  drawToken: TOKEN,
  requestKey: `slip-key-${String(n).padStart(8, "0")}`,
  kstDay: DAY,
  issuedAt: ISSUED,
  outcome: outcome(n),
  ...overrides,
});

const legacyInput = (n: number): IssueDrawInput => ({
  drawId: `legacy-${n}`,
  requestKey: `legacy-key-${String(n).padStart(8, "0")}`,
  token: TOKEN,
  kstDay: DAY,
  grade: "botong",
  verseNo: 1,
  issuedAt: new Date(ISSUED),
});

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

const stores: [string, () => Promise<DrawStore>][] = [
  ["D1(sqliteD1)", async () => createD1DrawStore(sqliteD1())],
  [
    "파일",
    async () => {
      const dir = await mkdtemp(join(tmpdir(), "omikuji-slip-store-"));
      dirs.push(dir);
      return createFileDrawStore(dir);
    },
  ],
  ["메모리", async () => createMemoryDrawStore()],
];

describe.each(stores)("%s 저장소의 쪽지 발급", (_name, make) => {
  it("같은 요청 키로 다시 발급하면 처음 행을 그대로 돌려주고 행은 하나다", async () => {
    const store = await make();

    const first = await store.issueSlip(slipInput(1));
    const again = await store.issueSlip(slipInput(1, { outcome: outcome(99) }));

    expect(again).toEqual(first);
    expect(await store.countDraws(TOKEN, DAY)).toBe(1);
    expect(first).toMatchObject({ stickNo: 1, drawIndex: 1 });
  });

  it.each([
    ["1판 값이면 문구 판 칸의 키가 아예 없다", outcome(1), {}],
    [
      "2판 값이면 문구 판과 더한 두 항목의 번호가 그대로다",
      { ...outcome(1), copyEdition: 2 as const, extraItemLines: [1, 3] },
      { copyEdition: 2, extraItemLines: [1, 3] },
    ],
  ])("발급하고 요청 키·날짜·공유 ID 로 다시 읽을 때 %s", async (_name, drawn, edition) => {
    const store = await make();
    const issued = await store.issueSlip(slipInput(1, { outcome: drawn }));
    if (!("drawId" in issued)) throw new Error("발급되지 않았다");
    const shareId = await store.ensureShareId(issued.drawId, () => "SlipShare004");

    const byKey = await store.findSlipByRequestKey(TOKEN, slipInput(1).requestKey);
    const byDay = await store.findSlipByDay(TOKEN, DAY, 1);
    const byShare = await store.findByShareId(shareId);

    for (const record of [issued, byKey, byDay, byShare]) {
      expect(Object.keys(record ?? {}).sort()).toEqual(
        [
          "artNo",
          "drawId",
          "drawIndex",
          "drawToken",
          "grade",
          "issuedAt",
          "itemLines",
          "kstDay",
          "poemNo",
          "requestKey",
          "stickNo",
          ...Object.keys(edition),
        ].sort(),
      );
      expect(record).toMatchObject(edition);
    }
  });

  it("옛 표에 두 장이 있으면 쪽지는 셋째 회차로 들어가고 넷째는 넣지 않는다", async () => {
    const store = await make();
    await store.issueDraw(legacyInput(1));
    await store.issueDraw(legacyInput(2));

    const third = await store.issueSlip(slipInput(3));
    const fourth = await store.issueSlip(slipInput(4));

    expect(third).toMatchObject({ drawIndex: 3, stickNo: 3 });
    expect(fourth).toEqual({ status: "exhausted" });
    expect(await store.countDraws(TOKEN, DAY)).toBe(3);
  });

  it("쪽지에 붙인 공유 ID 로 쪽지 행을 읽는다", async () => {
    const store = await make();
    const slip = await store.issueSlip(slipInput(1));
    if (!("drawId" in slip)) throw new Error("발급되지 않았다");

    const shareId = await store.ensureShareId(slip.drawId, () => "SlipShare001");
    const found = await store.findByShareId(shareId);

    expect(found !== null && isSlipRecord(found) ? found.stickNo : null).toBe(1);
  });

  it("130일 지우기는 쪽지 행과 그 공유 행도 지운다", async () => {
    const store = await make();
    const slip = await store.issueSlip(slipInput(1));
    if (!("drawId" in slip)) throw new Error("발급되지 않았다");
    const shareId = await store.ensureShareId(slip.drawId, () => "SlipShare002");

    const purged = await store.purgeIssuedBefore(new Date("2026-12-22T00:00:00.000Z"));

    expect(purged).toBe(1);
    expect([await store.findSlipByDay(TOKEN, DAY, 1), await store.findByShareId(shareId)]).toEqual([null, null]);
    expect(await store.listShareRows()).toEqual([]);
  });
});

describe("쪽지 화면 값", () => {
  it("결과 화면 읽기(저장소 꼴)는 쪽지를 먼저 읽고 공유 ID 를 만들지 않는다", async () => {
    const store = createMemoryDrawStore();
    await store.issueSlip(slipInput(1));

    const view = await loadResultView(store, TOKEN, DAY, 1);

    expect(view?.kind).toBe("slip");
    expect(await store.listShareRows()).toEqual([]);
  });

  it("쪽지 결과 화면 값은 공유 ID 를 붙이고 옛 판 갈래는 쪽지 행을 읽지 않는다", async () => {
    const store = createMemoryDrawStore();
    await store.issueSlip(slipInput(1));
    const clock = { now: () => new Date(ISSUED) };

    const slipView = await loadSlipResultView(TOKEN, DAY, 1, { store, clock });
    const legacyView = await loadResultView(TOKEN, DAY, 1, { store, clock });

    expect([slipView?.stickNo, slipView?.gradeHanja, slipView?.remainingToday, slipView?.isPast]).toEqual([
      1,
      "\u4E2D\u5409",
      2,
      false,
    ]);
    expect(slipView?.shareId).toMatch(/^[A-Za-z0-9]{12}$/);
    expect(legacyView).toBeNull();
  });

  it("글 번호가 풀에 없는 쪽지는 공유 ID 를 만들기 전에 SlipContentError 를 던진다", async () => {
    const store = createMemoryDrawStore();
    await store.issueSlip(slipInput(1, { outcome: { ...outcome(1), poemNo: 99 } }));

    await expect(
      loadSlipResultView(TOKEN, DAY, 1, { store, clock: { now: () => new Date(ISSUED) } }),
    ).rejects.toBeInstanceOf(SlipContentError);
    expect(await store.listShareRows()).toEqual([]);
  });

  it("쪽지 공유 화면 값은 쪽지 행만 받고 옛 공유 갈래는 쪽지 행이면 null 이다", async () => {
    const store = createMemoryDrawStore();
    const slip = await store.issueSlip(slipInput(1));
    if (!("drawId" in slip)) throw new Error("발급되지 않았다");
    const shareId = await store.ensureShareId(slip.drawId, () => "SlipShare003");

    const shared = await loadSlipSharedView(shareId, { store });
    const legacy = await loadSharedView(shareId, { store });

    expect([shared?.stickNo, shared?.previewPath, legacy]).toEqual([1, `/omikuji/og/v2/${slip.grade}.png`, null]);
  });
});

describe("옛 기록 결과 열기(D1)", () => {
  /** 준비한 SQL 문장을 모두 적어 두는 D1 이다. */
  function recordingD1(): { db: D1Database; sql: string[] } {
    const inner = sqliteD1();
    const sql: string[] = [];
    const db = { ...inner, prepare: (query: string) => (sql.push(query), inner.prepare(query)) } as D1Database;
    return { db, sql };
  }

  it("옛 판 결과 화면 값을 만들어도 omikuji_draws 에 쓰는 문장이 없고 행 값이 그대로다", async () => {
    const { db, sql } = recordingD1();
    const store = createD1DrawStore(db);
    await store.issueDraw(legacyInput(1));
    const before = await store.listDrawRows();
    sql.length = 0;

    const view = await loadResultView(TOKEN, DAY, 1, { store, clock: { now: () => new Date(ISSUED) } });
    const read = await loadResultView(store, TOKEN, DAY, 1);

    const writesToDraws = sql.filter((query) => /^\s*(insert|update|delete)\b[\s\S]*\bomikuji_draws\b/i.test(query));
    expect([view?.grade, read?.kind]).toEqual(["botong", "legacy"]);
    expect(writesToDraws).toEqual([]);
    expect(await store.listDrawRows()).toEqual(before);
  });
});

describe("D1 쪽지 칸", () => {
  it("D1 구현이 글로 적은 칸 목록은 OMIKUJI_SLIP_COLUMNS 와 같다", () => {
    expect(SLIP_COLUMNS.split(", ")).toEqual([...OMIKUJI_SLIP_COLUMNS]);
  });
});
