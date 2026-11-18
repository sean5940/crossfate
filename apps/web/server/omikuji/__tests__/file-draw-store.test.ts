// @vitest-environment node
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { OMIKUJI_DRAW_COLUMNS, type IssueDrawInput } from "../draw-store";
import { DRAW_FILE_NAME, createFileDrawStore } from "../file-draw-store";

const TOKEN_A = "a".repeat(32);
const TOKEN_B = "b".repeat(32);
const DAY0 = "2026-12-01";
const DAY1 = "2026-12-02";

function input(n: number, overrides: Partial<IssueDrawInput> = {}): IssueDrawInput {
  return {
    drawId: `draw-id-${n}`,
    requestKey: `request-key-${String(n).padStart(8, "0")}`,
    token: TOKEN_A,
    kstDay: DAY0,
    grade: "botong",
    verseNo: 1,
    issuedAt: new Date("2026-12-01T01:00:00.000Z"),
    ...overrides,
  };
}

let dir = "";

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "omikuji-file-store-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("파일 발급 기록 저장소", () => {
  it("같은 날 넷째 발급은 소진이고 저장된 행은 셋이다", async () => {
    const store = createFileDrawStore(dir);
    const kinds: string[] = [];
    for (const n of [1, 2, 3, 4]) kinds.push((await store.issueDraw(input(n))).kind);

    expect(kinds).toEqual(["issued", "issued", "issued", "exhausted"]);
    expect(await store.countDraws(TOKEN_A, DAY0)).toBe(3);
  });

  it("같은 요청 키는 3회를 다 쓴 뒤에도 날짜가 바뀐 뒤에도 앞 행을 새 발급이 아니게 돌려준다", async () => {
    const store = createFileDrawStore(dir);
    for (const n of [1, 2, 3]) await store.issueDraw(input(n));

    const afterExhausted = await store.issueDraw(input(1, { drawId: "draw-id-again" }));
    const nextDay = await store.issueDraw(input(1, { drawId: "draw-id-next", kstDay: DAY1 }));

    for (const result of [afterExhausted, nextDay]) {
      expect(result.kind).toBe("issued");
      if (result.kind === "issued") {
        expect([result.fresh, result.record.drawId, result.record.kstDay, result.record.drawIndex]).toEqual([
          false,
          "draw-id-1",
          DAY0,
          1,
        ]);
      }
    }
    expect(await store.countDraws(TOKEN_A, DAY1)).toBe(0);
  });

  it("토큰이 다르거나 날짜가 바뀌면 회차가 1부터 다시 시작한다", async () => {
    const store = createFileDrawStore(dir);
    for (const n of [1, 2, 3]) await store.issueDraw(input(n));

    const otherToken = await store.issueDraw(input(4, { token: TOKEN_B }));
    const nextDay = await store.issueDraw(input(5, { kstDay: DAY1 }));

    expect(otherToken.kind === "issued" && otherToken.record.drawIndex).toBe(1);
    expect(nextDay.kind === "issued" && nextDay.record.drawIndex).toBe(1);
  });

  it("보관 기한을 지우면 경계 시각의 행은 남기고 그보다 이른 행만 지운다", async () => {
    const store = createFileDrawStore(dir);
    await store.issueDraw(input(1, { issuedAt: new Date("2026-12-01T00:00:00.000Z") }));
    await store.issueDraw(input(2, { issuedAt: new Date("2026-12-01T00:00:00.001Z") }));
    await store.issueDraw(input(3, { issuedAt: new Date("2026-11-30T23:59:59.999Z") }));

    const removed = await store.purgeIssuedBefore(new Date("2026-12-01T00:00:00.000Z"));

    expect(removed).toBe(1);
    expect((await store.listDrawRows()).map((row) => row.drawId).sort()).toEqual(["draw-id-1", "draw-id-2"]);
  });

  it("파일이 없으면 빈 기록으로 시작하고 JSON 이 깨졌으면 새 발급이 그 위에 기록을 다시 쓴다", async () => {
    const store = createFileDrawStore(dir);
    expect(await store.listDrawRows()).toEqual([]);

    await writeFile(join(dir, DRAW_FILE_NAME), "{ 깨진 json", "utf8");
    const issued = await store.issueDraw(input(1));

    expect(issued.kind === "issued" && issued.fresh).toBe(true);
    expect(await store.countDraws(TOKEN_A, DAY0)).toBe(1);
  });

  it("같은 토큰의 요청 둘을 동시에 보내면 하루 둘을 쓴 상태에서 하나만 발급된다", async () => {
    const store = createFileDrawStore(dir);
    await store.issueDraw(input(1));
    await store.issueDraw(input(2));

    const results = await Promise.all([store.issueDraw(input(3)), store.issueDraw(input(4))]);

    expect(results.map((result) => result.kind).sort()).toEqual(["exhausted", "issued"]);
    expect(await store.countDraws(TOKEN_A, DAY0)).toBe(3);
  });

  it("저장소를 다시 열어도 앞 기록이 남고 행 객체의 키는 상수의 여덟 칸이다", async () => {
    await createFileDrawStore(dir).issueDraw(input(1));

    const rows = await createFileDrawStore(dir).listDrawRows();

    expect(rows).toHaveLength(1);
    const columnsOfKeys = Object.keys(rows[0] ?? {}).length;
    expect(columnsOfKeys).toBe(OMIKUJI_DRAW_COLUMNS.length);
    expect(rows[0]?.issuedAt).toEqual(new Date("2026-12-01T01:00:00.000Z"));
  });

  it("공유 칸이 없는 옛 꼴 파일에 공유 ID 를 붙여도 앞 발급 기록이 그대로 남는다", async () => {
    await createFileDrawStore(dir).issueDraw(input(1));
    // 앞 증분이 쓴 꼴처럼 shares 칸을 뗀다
    const path = join(dir, DRAW_FILE_NAME);
    const { draws } = JSON.parse(await readFile(path, "utf8")) as { draws: unknown[] };
    await writeFile(path, JSON.stringify({ draws }), "utf8");

    const store = createFileDrawStore(dir);
    const shareId = await store.ensureShareId("draw-id-1", () => "k7Qm2xPa9cZZ");

    expect(shareId).toBe("k7Qm2xPa9cZZ");
    expect((await store.listDrawRows()).map((row) => row.drawId)).toEqual(["draw-id-1"]);
    expect((await store.findByShareId(shareId))?.drawId).toBe("draw-id-1");
  });

  it("발급 기록은 store.json 이 아닌 별도 파일에 쓴다", async () => {
    await createFileDrawStore(dir).issueDraw(input(1));

    expect(await readdir(dir)).toEqual([DRAW_FILE_NAME]);
  });
});
