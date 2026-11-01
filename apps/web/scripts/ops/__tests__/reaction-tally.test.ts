// @vitest-environment node
import { describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { createD1ReactionStore } from "@/server/reactions/d1-reaction-store";

import { main } from "../reaction-tally";

const FROM = "2026-11-02T00:00:00+09:00";
const TO = "2026-11-09T00:00:00+09:00";

describe("reaction-tally 스크립트", () => {
  it("기간 안 반응을 항목 키별로 세어 기간 줄과 끝 JSON 줄로 낸다", async () => {
    const db = sqliteD1();
    const store = createD1ReactionStore(db);
    await store.saveReaction("r1", "type32:a:0", "yes", new Date("2026-11-03T10:00:00+09:00"));
    await store.saveReaction("r2", "type32:a:0", "no", new Date("2026-11-04T10:00:00+09:00"));
    await store.saveReaction("r3", "type32:a:0", "yes", new Date(TO));

    const result = await main(["--from", FROM, "--to", TO, "--local"], { openDb: () => db });

    expect(result.exitCode).toBe(0);
    expect(result.lines[0]).toContain("기간");
    expect(JSON.parse(result.lines.at(-1) ?? "{}").rows).toEqual([
      { itemKey: "type32:a:0", yes: 1, no: 1, yesRatePercent: 50 },
    ]);
  });

  it.each([
    ["--from 만 준다", ["--from", FROM, "--local"]],
    ["시작이 끝과 같다", ["--from", FROM, "--to", FROM, "--local"]],
    ["시작이 끝보다 늦다", ["--from", TO, "--to", FROM, "--local"]],
  ])("인자 오류(%s)면 DB 를 열지 않고 사용법 줄로 종료 코드 1 을 낸다", async (_name, argv) => {
    const result = await main(argv, {
      openDb: () => {
        throw new Error("열면 안 된다");
      },
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/reaction-tally\.ts /);
  });
});
