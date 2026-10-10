import { describe, expect, it, vi } from "vitest";

import { createWranglerD1 } from "./refund-adapters.mjs";
import { LIST_PURCHASES_SQL, readD1RowsFromFile, readD1RowsViaWrangler } from "./reconcile-d1.mjs";

const ROWS = [
  { payment_id: "pay-1", product_id: "luck-deep", target_id: "abc", refunded_at: null },
  { payment_id: "pay-2", product_id: "luck-deep", target_id: "def", refunded_at: "2026-10-09T01:00:00.000Z" },
];

function wranglerOutput(results, success = true) {
  return JSON.stringify([{ success, results }]);
}

describe("D1 구매 기록 읽기", () => {
  // 읽기 전용 약속의 근거: D1 에는 고정된 select 한 문장만 보낸다(V4).
  it("wrangler 로 읽으면 select 로 시작하는 --command 한 개만 보내고 행을 돌려준다", async () => {
    const exec = vi.fn(async () => wranglerOutput(ROWS));
    const rows = await readD1RowsViaWrangler(createWranglerD1({ target: "remote", wranglerEnv: "dev", exec, cwd: "/web" }));
    expect(rows).toEqual(ROWS);
    expect(exec).toHaveBeenCalledTimes(1);
    const args = exec.mock.calls[0][1];
    expect(args.filter((arg) => arg === "--command")).toHaveLength(1);
    const sql = args[args.indexOf("--command") + 1];
    expect(sql).toBe(LIST_PURCHASES_SQL);
    expect(sql.startsWith("select ")).toBe(true);
  });

  // 운영 D1 을 직접 부르지 않고 미리 저장해 둔 wrangler 출력으로도 대조할 수 있어야 한다(--d1-json).
  it("저장해 둔 wrangler 출력 파일에서 행을 읽는다", async () => {
    const readFile = vi.fn(async () => wranglerOutput(ROWS));
    expect(await readD1RowsFromFile("d1-export.json", readFile)).toEqual(ROWS);
    expect(readFile).toHaveBeenCalledWith("d1-export.json", "utf8");
  });

  // 깨진 파일을 빈 목록으로 읽으면 모든 포트원 결제가 D1 에 없다고 보고된다.
  it.each([
    ["JSON 이 아닌", "Error: nope"],
    ["success 가 거짓인", wranglerOutput([], false)],
  ])("%s 파일은 던진다", async (_, content) => {
    await expect(readD1RowsFromFile("d1-export.json", async () => content)).rejects.toThrow();
  });

  // 열 이름이 바뀌어 payment_id 가 비면 포트원 결제가 전부 D1 에 없다고 보고된다. 두 읽기 경로가 모두 막아야 한다.
  it.each([
    ["wrangler", (output) => readD1RowsViaWrangler(createWranglerD1({ target: "local", exec: async () => output }))],
    ["파일", (output) => readD1RowsFromFile("d1-export.json", async () => output)],
  ])("%s 로 읽을 때 결제 아이디가 문자열이 아닌 행이 있으면 던진다", async (_, read) => {
    await expect(read(wranglerOutput([ROWS[0], { payment_id: null }]))).rejects.toThrow("결제 아이디");
  });
});
