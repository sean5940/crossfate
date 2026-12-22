// @vitest-environment node
/**
 * 천문연 음양력 응답을 고정 파일의 줄로 바꾸는 파서와 인자 해석을 네트워크 없이 본다.
 * 응답은 문서로 알려진 칸 이름으로 지어낸 것이다. 실제 응답을 받아 옮긴 값이 아니다.
 * 한자 괄호는 소스에 한자를 두지 않으려고 유니코드 이스케이프로 적는다.
 */

import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { main, parseLunarDay, parseMonths } from "../fetch-kasi-lunar-days";

function responseText(item: Record<string, unknown>, resultCode = "00"): string {
  return JSON.stringify({
    response: { header: { resultCode, resultMsg: "NORMAL SERVICE." }, body: { items: { item } } },
  });
}

const PLAIN_ITEM = {
  lunYear: 2026,
  lunMonth: "11",
  lunDay: "24",
  lunLeapmonth: "평",
  lunIljin: "갑자",
  lunSecha: "병오",
  lunWolgeon: "경자",
};

describe("음양력 응답 파서", () => {
  it("평달 응답을 한 줄로 옮긴다", () => {
    expect(parseLunarDay("2027-01-01", responseText(PLAIN_ITEM))).toEqual({
      date: "2027-01-01",
      lunar: { year: 2026, month: 11, day: 24, leap: false },
      iljin: "갑자",
      secha: "병오",
      wolgeon: "경자",
    });
  });

  it("윤달 응답은 leap 이 참이고 월건이 비어 있어도 받는다", () => {
    const row = parseLunarDay(
      "2025-07-25",
      responseText({ ...PLAIN_ITEM, lunYear: "2025", lunMonth: "06", lunDay: "01", lunLeapmonth: "윤", lunWolgeon: "" }),
    );
    expect(row.lunar).toEqual({ year: 2025, month: 6, day: 1, leap: true });
    expect(row.wolgeon).toBe("");
  });

  it("간지 뒤의 한자 괄호를 뗀다", () => {
    const row = parseLunarDay(
      "2027-01-01",
      responseText({
        ...PLAIN_ITEM,
        lunIljin: "갑자(\u7532\u5b50)",
        lunSecha: "병오(\u4e19\u5348)",
        lunWolgeon: "경자(\u5e9a\u5b50)",
      }),
    );
    expect([row.iljin, row.secha, row.wolgeon]).toEqual(["갑자", "병오", "경자"]);
  });

  // 칸 이름이 실제 응답과 다르면 틀린 기준값을 쓰지 않고 어느 칸인지 알리며 멈춰야 한다.
  it.each(["lunYear", "lunMonth", "lunDay", "lunLeapmonth", "lunIljin", "lunSecha", "lunWolgeon"])(
    "평달 응답에 %s 칸이 없으면 그 이름을 담아 던진다",
    (name) => {
      expect(() => parseLunarDay("2027-01-01", responseText({ ...PLAIN_ITEM, [name]: undefined }))).toThrow(name);
    },
  );

  it("응답 코드가 00 이 아니거나 JSON 이 아니면 던진다", () => {
    expect(() => parseLunarDay("2027-01-01", responseText(PLAIN_ITEM, "22"))).toThrow("22");
    expect(() => parseLunarDay("2027-01-01", "<OpenAPI_ServiceResponse/>")).toThrow("JSON");
  });

  it("응답의 양력 날짜가 요청과 다르면 던지고 같으면 받는다", () => {
    const solar = { solYear: 2027, solMonth: "01", solDay: "01" };
    expect(parseLunarDay("2027-01-01", responseText({ ...PLAIN_ITEM, ...solar })).date).toBe("2027-01-01");
    expect(() => parseLunarDay("2027-01-02", responseText({ ...PLAIN_ITEM, ...solar }))).toThrow("solDay");
  });
});

describe("--months 해석", () => {
  it("쉼표 목록과 해를 넘는 범위를 달 차례로 펴고 겹친 달은 한 번만 둔다", () => {
    expect(parseMonths("2027-02,2026-11..2027-01,2027-01")).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
  });

  it.each(["", "2027-13", "2027-1", "2027-03..2027-01", "2027-01,"])("%j 는 null 이다", (raw) => {
    expect(parseMonths(raw)).toBeNull();
  });
});

describe("수집 스크립트 실행", () => {
  const KEY = "test+key/==";
  let dir = "";

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "kasi-lunar-"));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    rmSync(dir, { recursive: true, force: true });
  });

  it("환경 변수 KASI_SERVICE_KEY 가 비면 부르지 않고 종료 코드 1 로 끝난다", async () => {
    vi.stubEnv("KASI_SERVICE_KEY", "");
    const fetchStub = vi.fn();
    vi.stubGlobal("fetch", fetchStub);

    const result = await main(["--months", "2027-02", "--out", join(dir, "days.json")]);

    expect(result.exitCode).toBe(1);
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it("없는 폴더를 만들어 달의 모든 날을 날짜 차례로 쓰고 출처 파일을 함께 남긴다", async () => {
    vi.stubEnv("KASI_SERVICE_KEY", KEY);
    const urls: URL[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      urls.push(new URL(url));
      return new Response(responseText(PLAIN_ITEM));
    });
    const out = join(dir, "fixtures", "days.json");

    const result = await main(["--months", "2027-02", "--out", out]);

    expect(result.exitCode).toBe(0);
    const text = readFileSync(out, "utf8");
    const rows = JSON.parse(text) as { date: string }[];
    expect(rows).toHaveLength(28);
    expect(rows[0]?.date).toBe("2027-02-01");
    expect(rows[27]?.date).toBe("2027-02-28");
    // 여는 줄, 닫는 줄을 빼면 날짜마다 한 줄이다.
    expect(text.trimEnd().split("\n")).toHaveLength(30);
    expect(urls[0]?.searchParams.get("solYear")).toBe("2027");
    expect(urls[0]?.searchParams.get("solMonth")).toBe("02");
    expect(urls[0]?.searchParams.get("solDay")).toBe("01");
    expect(JSON.parse(readFileSync(`${out}.source.json`, "utf8"))).toEqual({
      source: "kasi-lrsr-getLunCalInfo",
      fetchedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
      months: ["2027-02"],
    });
  });

  it("호출이 실패하면 파일을 쓰지 않고 오류 글에서 인증키를 가린다", async () => {
    vi.stubEnv("KASI_SERVICE_KEY", KEY);
    vi.stubGlobal("fetch", async (url: string) => {
      throw new Error(`연결 실패 ${url} ${KEY} ${encodeURIComponent(KEY)}`);
    });
    const out = join(dir, "days.json");

    const result = await main(["--months", "2027-02", "--out", out]);

    expect(result.exitCode).toBe(1);
    const output = result.lines.join("\n");
    expect(output).toContain("2027-02-01: 연결 실패");
    expect(output).not.toContain(KEY);
    expect(output).not.toContain(encodeURIComponent(KEY));
    expect(existsSync(out)).toBe(false);
  });
});
