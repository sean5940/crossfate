// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { findClockReads } from "./clock-scan";

// 심어 두는 코드 속 날짜. 날짜 글자는 이 상수 한 곳에만 둔다.
const DAY = "2031-01-02";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "clock-scan-test-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function plant(files: Record<string, string>): void {
  for (const [name, body] of Object.entries(files)) {
    const path = join(dir, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, body);
  }
}

function summary(reads: Awaited<ReturnType<typeof findClockReads>>) {
  return reads.map(({ file, line, kind }) => `${file}:${line} ${kind}`);
}

describe("findClockReads: 종류 판정", () => {
  it("날짜 문자열로 만든 고정 시각, 인자 없는 new Date(), Date.now() 를 각각의 종류로 찾는다", async () => {
    plant({
      "src/a.ts": `const REF = new Date("${DAY}T00:00:00+09:00");\n`,
      "src/b.ts": "export const now = () => new Date();\n",
      "src/c.ts": "export const t = Date.now();\n",
    });

    expect(summary(await findClockReads(dir))).toEqual([
      "src/a.ts:1 fixed_reference",
      "src/b.ts:1 new_date_no_arg",
      "src/c.ts:1 date_now",
    ]);
  });

  it("시험 파일, __tests__ 안 파일, 인자가 있는 new Date() 는 찾지 않는다", async () => {
    plant({
      "src/d.test.ts": "export const d = new Date();\n",
      "src/__tests__/e.ts": "export const e = new Date();\n",
      "src/f.ts": "export const f = (at: Date) => new Date(at.getTime() + 1);\n",
      "src/g.ts": "export const g = new Date(Date.UTC(2031, 0, 2));\n",
    });

    expect(await findClockReads(dir)).toEqual([]);
  });

  it("REFERENCE_NOW 가 든 식별자를 new Date 에 넘기면 고정 시각으로 찾는다", async () => {
    plant({ "src/a.ts": "export const d = new Date(FIXED_REFERENCE_NOW);\n" });

    expect(summary(await findClockReads(dir))).toEqual(["src/a.ts:1 fixed_reference"]);
  });

  it("new Date( 로 시작하지 않는 일시 문자열 리터럴도 고정 시각으로 찾는다", async () => {
    plant({ "src/a.ts": `export const ISO = "${DAY}T00:00:00.000Z";\n` });

    expect(summary(await findClockReads(dir))).toEqual(["src/a.ts:1 fixed_reference"]);
  });
});

describe("findClockReads: 절입 시각 표", () => {
  const TABLE = "engines/src/solar-term-table.generated.ts";

  it("절입 시각 표 파일의 일시 문자열 리터럴은 기준 시각이 아니라 데이터라서 찾지 않는다", async () => {
    plant({
      [TABLE]: `export const T = { fetchedAt: "${DAY}T02:55:44.159Z", entries: [{ year: 2031, term: "ipchun", kst: "${DAY}T11:26" }] };\n`,
    });

    expect(await findClockReads(dir)).toEqual([]);
  });

  it("같은 글자라도 다른 파일이면 고정 시각으로 찾는다. 이름이 .generated.ts 로 끝나도 같다", async () => {
    const body = `export const T = { entries: [{ year: 2031, term: "ipchun", kst: "${DAY}T11:26" }] };\n`;
    plant({
      "engines/src/other-table.generated.ts": body,
      "narrate/src/solar-term-table.generated.ts": body,
    });

    expect(summary(await findClockReads(dir))).toEqual([
      "engines/src/other-table.generated.ts:1 fixed_reference",
      "narrate/src/solar-term-table.generated.ts:1 fixed_reference",
    ]);
  });

  it("절입 시각 표 파일에서도 날짜 문자열로 만든 Date, 인자 없는 new Date(), Date.now() 는 찾는다", async () => {
    plant({
      [TABLE]: [
        `export const REF = new Date("${DAY}T00:00:00+09:00");`,
        "export const now = () => new Date();",
        "export const t = Date.now();",
        "export const d = new Date(FIXED_REFERENCE_NOW);",
      ].join("\n"),
    });

    expect(summary(await findClockReads(dir))).toEqual([
      `${TABLE}:1 fixed_reference`,
      `${TABLE}:2 new_date_no_arg`,
      `${TABLE}:3 date_now`,
      `${TABLE}:4 fixed_reference`,
    ]);
  });
});

describe("findClockReads: 주석과 줄 번호", () => {
  it("줄 주석과 블록 주석 안의 new Date()·Date.now() 는 찾지 않는다", async () => {
    plant({
      "src/a.ts": [
        "// const a = new Date();",
        "/* const b = Date.now();",
        "   const c = new Date(); */",
        "export const x = 1;",
      ].join("\n"),
    });

    expect(await findClockReads(dir)).toEqual([]);
  });

  it("문자열 안의 // 는 주석이 아니라서 같은 줄 뒤쪽의 new Date() 를 찾는다", async () => {
    plant({ "src/a.ts": 'export const f = () => ["http://example.com", new Date()];\n' });

    expect(summary(await findClockReads(dir))).toEqual(["src/a.ts:1 new_date_no_arg"]);
  });

  it("여러 줄로 쓴 new Date(\\n) 도 new Date( 가 있는 줄 번호로 찾는다", async () => {
    plant({ "src/a.ts": "export const x = 1;\nexport const now = new Date(\n);\n" });

    expect(summary(await findClockReads(dir))).toEqual(["src/a.ts:2 new_date_no_arg"]);
  });

  it("앞에 주석 줄이 있어도 읽는 줄 번호가 원본 파일의 줄과 같다", async () => {
    plant({ "src/a.ts": "/*\n두 줄 주석\n*/\nexport const t = Date.now();\n" });

    expect(summary(await findClockReads(dir))).toEqual(["src/a.ts:4 date_now"]);
  });
});

describe("findClockReads: 대상 파일", () => {
  it(".tsx 는 찾고 node_modules·dist·.next 와 .js 파일은 찾지 않는다", async () => {
    plant({
      "src/view.tsx": "export const V = () => <p>{String(Date.now())}</p>;\n",
      "node_modules/pkg/index.ts": "export const a = Date.now();\n",
      "dist/out.ts": "export const b = Date.now();\n",
      ".next/gen.ts": "export const c = Date.now();\n",
      "src/plain.js": "export const d = Date.now();\n",
    });

    expect(summary(await findClockReads(dir))).toEqual(["src/view.tsx:1 date_now"]);
  });

  it("여러 파일에서 읽으면 파일 이름 순, 줄 순으로 낸다", async () => {
    plant({
      "src/b.ts": "export const x = Date.now();\nexport const y = new Date();\n",
      "src/a.ts": "export const z = Date.now();\n",
    });

    expect(summary(await findClockReads(dir))).toEqual([
      "src/a.ts:1 date_now",
      "src/b.ts:1 date_now",
      "src/b.ts:2 new_date_no_arg",
    ]);
  });
});
