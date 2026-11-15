// @vitest-environment node
import { describe, expect, it } from "vitest";

import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";

import { main } from "../conversion-rate";

const FROM = "2026-11-02T00:00:00+09:00";
const TO = "2026-11-09T00:00:00+09:00";

async function seed(db: D1Database): Promise<void> {
  for (const id of ["c1", "c2"]) {
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind(id, null, "{}", "2026-11-03T12:00:00+09:00")
      .run();
  }
  await db
    .prepare(
      "insert into purchases (id, product_id, target_id, settled, paid_at, amount) values ('p1', 'luck-deep', 'c1', 1, '2026-11-03T13:00:00.000Z', 5000)",
    )
    .run();
}

describe("conversion-rate 스크립트", () => {
  it("기간 안 결과 두 건 중 결제 확인된 결과 한 건이면 비율 50 을 끝 JSON 줄로 낸다", async () => {
    const db = sqliteD1();
    await seed(db);

    const result = await main(["--from", FROM, "--to", TO, "--local"], { openDb: () => db });

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.lines.at(-1) ?? "{}")).toMatchObject({
      results: 2,
      convertedResults: 1,
      ratePercent: 50,
      orphanPaid: 0,
    });
  });

  it("표지가 붙은 결과 둘이 있으면 그 둘을 뺀 결과 수와 뺀 수 2 를 끝 JSON 줄에 낸다", async () => {
    const db = sqliteD1();
    await seed(db);
    for (const id of ["m1", "m2"]) {
      await db
        .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
        .bind(id, null, "{}", "2026-11-03T12:00:00+09:00")
        .run();
    }
    await createD1SmokeMarkerStore(db).addMarkers(["m1", "m2"], "smoke-20261114T120000Z-a1b2c3", new Date("2026-11-04T00:00:00Z"));

    const result = await main(["--from", FROM, "--to", TO, "--local"], { openDb: () => db });

    expect(result.exitCode).toBe(0);
    expect(result.lines).toContain("뺀 표지 결과 수: 2");
    expect(JSON.parse(result.lines.at(-1) ?? "{}")).toMatchObject({
      results: 2,
      convertedResults: 1,
      ratePercent: 50,
      excludedMarked: 2,
    });
  });

  it("표지 표가 없는 DB(이관 0009 전)면 종료 코드 1 과 실패 줄을 낸다", async () => {
    const result = await main(["--from", FROM, "--to", TO, "--local"], { openDb: () => sqliteD1UpTo(8) });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]).toMatch(/^실패: /);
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
    expect(result.lines.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/conversion-rate\.ts /);
  });
});
