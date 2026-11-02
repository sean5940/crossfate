import { describe, expect, it } from "vitest";

import { parsePeriodArgs, runPeriodOps } from "../ops-period-cli";
import { createReadonlyD1 } from "../ops-readonly-d1";

const FROM = "2026-11-02T00:00:00+09:00";
const TO = "2026-11-09T00:00:00+09:00";
const USAGE = "사용: 시험용";

describe("parsePeriodArgs", () => {
  it("기간과 대상이 맞으면 반열린 기간과 대상을 낸다", () => {
    const parsed = parsePeriodArgs(["--from", FROM, "--to", TO, "--local", "--env", "dev"]);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.period.from.toISOString()).toBe("2026-11-01T15:00:00.000Z");
    expect(parsed.value.period.to.toISOString()).toBe("2026-11-08T15:00:00.000Z");
    expect(parsed.value.target).toBe("local");
    expect(parsed.value.wranglerEnv).toBe("dev");
  });

  it.each([
    ["--from 만 준다", ["--from", FROM, "--local"]],
    ["--to 만 준다", ["--to", TO, "--local"]],
    ["시작과 끝이 같다", ["--from", FROM, "--to", FROM, "--local"]],
    ["시작이 끝보다 늦다", ["--from", TO, "--to", FROM, "--local"]],
    ["시각에 오프셋이 없다", ["--from", "2026-11-02T00:00:00", "--to", TO, "--local"]],
    ["--local 과 --remote 를 모두 준다", ["--from", FROM, "--to", TO, "--local", "--remote"]],
    ["--local 과 --remote 를 모두 빼 먹는다", ["--from", FROM, "--to", TO]],
    ["알 수 없는 인자를 준다", ["--from", FROM, "--to", TO, "--local", "--deployed-at", FROM]],
    ["--env 이름 형식이 틀리다", ["--from", FROM, "--to", TO, "--local", "--env", "Dev Prod"]],
  ])("인자 오류(%s)는 ok 거짓으로 돌려준다", (_name, argv) => {
    expect(parsePeriodArgs(argv).ok).toBe(false);
  });
});

describe("runPeriodOps", () => {
  it("인자 오류면 DB 를 열지 않고 오류 줄과 사용법 줄로 종료 코드 1 을 낸다", async () => {
    let opened = false;
    const result = await runPeriodOps(
      USAGE,
      parsePeriodArgs(["--from", FROM, "--local"]),
      {
        openDb: () => {
          opened = true;
          throw new Error("열면 안 된다");
        },
      },
      async () => [],
    );

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toBe(USAGE);
    expect(opened).toBe(false);
  });

  it("본문이 던지면 실패 줄 한 개와 종료 코드 1 을 낸다", async () => {
    const result = await runPeriodOps(
      USAGE,
      parsePeriodArgs(["--from", FROM, "--to", TO, "--local"]),
      { openDb: () => createReadonlyD1(async () => []) },
      async () => {
        throw new Error("저장소 오류");
      },
    );

    expect(result).toEqual({ exitCode: 1, lines: ["실패: 저장소 오류"] });
  });
});

describe("createReadonlyD1", () => {
  it("select 문장은 wrangler 가 준 행을 그대로 돌려준다", async () => {
    const db = createReadonlyD1(async () => [{ id: "a" }, { id: "b" }]);

    expect((await db.prepare("select id from readings").run()).results).toEqual([{ id: "a" }, { id: "b" }]);
    expect(await db.prepare("select id from readings").first()).toEqual({ id: "a" });
  });

  it.each([
    ["insert", "insert into readings (id) values ('a')"],
    ["update", "update purchases set settled = 1"],
    ["delete", "delete from readings"],
  ])("%s 문장은 DB 를 부르기 전에 던진다", async (_name, sql) => {
    let called = false;
    const db = createReadonlyD1(async () => {
      called = true;
      return [];
    });

    expect(() => db.prepare(sql)).toThrow("select");
    expect(called).toBe(false);
  });

  it("select 뒤에 세미콜론으로 다른 문장을 이으면 던지고 끝 세미콜론 하나는 받는다", () => {
    const db = createReadonlyD1(async () => []);

    expect(() => db.prepare("select id from readings; delete from readings")).toThrow("하나만");
    expect(() => db.prepare("select id from readings;")).not.toThrow();
  });

  it("값을 묶거나 batch 를 부르면 던진다", async () => {
    const db = createReadonlyD1(async () => []);

    expect(() => db.prepare("select id from readings where id = ?").bind("a")).toThrow("값 묶음");
    await expect(db.batch([])).rejects.toThrow("batch");
  });
});
