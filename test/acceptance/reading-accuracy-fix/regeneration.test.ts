/** 결정성과 자료 재생성(TC-012·013·014). 스크립트는 자식 프로세스로 띄우고 실패도 단언으로 견준다. */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { loadAxes, loadEngines, loadReadingAccuracy } from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 600_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const IMPACT_LINE = /^READING_REGEN_IMPACT sample=(\d+) typeKeyChanged=([\d.]+) axisFlipped=(\S+)$/gm;

/** 재생성이 덮어야 하는 네 갈래와 그 파일이 사는 자리다. */
const OUTPUT_KINDS: Readonly<Record<string, RegExp>> = {
  "유형 페이지 자료": /^apps\/web\/content\/type-pages\//,
  "세부형 표": /^packages\/axes\/src\/(?!.*__tests__).*subtype.*\.(ts|json)$/,
  "시기 보정": /^packages\/axes\/src\/timing\/calibration\.generated\.ts$/,
  골든: /\/__fixtures__\//,
};

let restoreNetwork: () => void = () => undefined;
let workDir = "";

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  workDir = mkdtempSync(path.join(tmpdir(), "reading-accuracy-fix-"));
});

afterAll(() => {
  restoreNetwork();
  if (workDir !== "") rmSync(workDir, { recursive: true, force: true });
});

function runScript(name: string, args: readonly string[], env: Record<string, string> = {}) {
  const child = spawnSync(process.execPath, [`apps/web/scripts/${name}.ts`, ...args], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    env: { ...process.env, ...env },
    maxBuffer: 64 * 1024 * 1024,
  });
  return { status: child.status, stdout: child.stdout, stderr: child.stderr };
}

const sameBytes = (a: string, b: string) => existsSync(a) && existsSync(b) && readFileSync(a).equals(readFileSync(b));

function stringsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return value !== null && typeof value === "object" ? Object.values(value).flatMap(stringsIn) : [];
}

/** 덤프는 `{ id, … }` 배열이거나 id 를 키로 한 객체다. 어느 꼴이든 표본마다 지문을 문자열 그대로 담는다. */
function dumpedStringsById(dump: unknown): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  const visit = (value: unknown, key: string): void => {
    const own = value !== null && typeof value === "object" ? (value as { id?: unknown }).id : undefined;
    const id = [key, own].find((name): name is string => typeof name === "string" && /^audit-\d{4}$/.test(name));
    if (id !== undefined) found.set(id, new Set(stringsIn(value)));
    else if (value !== null && typeof value === "object") Object.entries(value).forEach(([name, child]) => visit(child, name));
  };
  visit(dump, "");
  return found;
}

describe("결정성과 재생성", () => {
  it("TC-reading-accuracy-fix-012 같은 생일을 다른 프로세스 둘에서 계산하면 결과가 같다", async () => {
    const first = path.join(workDir, "dump-a.json");
    const second = path.join(workDir, "dump-b.json");
    const runs = [
      runScript("dump-readings", ["--sample", "audit", "--out", first]),
      runScript("dump-readings", ["--sample", "audit", "--out", second], { TZ: "America/New_York" }),
    ];
    expect(runs.map(({ status }) => status), `덤프 종료 코드. ${runs[0]?.stdout} ${runs[0]?.stderr}`).toEqual([0, 0]);
    expect(sameBytes(first, second), "두 프로세스의 출력이 바이트까지 같다").toBe(true);
    const dumped = dumpedStringsById(JSON.parse(readFileSync(first, "utf8")));
    expect(dumped.size, "출력에 든 표본 수").toBe(1200);

    const { auditSample, readingFingerprint, resultSentences } = await loadReadingAccuracy();
    const { SUB_AXIS_IDS, computeAxes } = await loadAxes();
    const { computeBirthReadings } = await loadEngines();
    const missing: string[] = [];
    const notDumped: string[] = [];
    for (const { id, input } of auditSample()) {
      const fingerprint = await readingFingerprint(input);
      if (!dumped.get(id)?.has(fingerprint)) notDumped.push(id);
      const strings = Object.values(computeBirthReadings(input)).flatMap((reading) => stringsIn(reading.raw));
      const wanted = [computeAxes(input).typeKey, ...SUB_AXIS_IDS, ...(await resultSentences(input, "ko")).codes, ...strings];
      const absent = wanted.filter((part) => !fingerprint.includes(part));
      if (absent.length > 0) missing.push(`${id}: ${absent.slice(0, 5).join(" ")}`);
    }
    expect(notDumped, "출력에 자기 지문이 없는 표본").toEqual([]);
    expect(missing,"지문에 유형 키·소축·문장·체계 값이 빠진 표본").toEqual([]);
  });

  it("TC-reading-accuracy-fix-013 규칙 재생성을 두 번 돌리면 결과 파일이 바이트까지 같고 저장소 파일과도 같다", async () => {
    const { regenerateTwice } = await loadReadingAccuracy();
    const { READING_REGEN_OUTPUTS } = await import("@/scripts/regenerate-reading-data");
    const first = path.join(workDir, "regen-a");
    const second = path.join(workDir, "regen-b");
    expect(await regenerateTwice(first, second), "두 번 만든 자료의 비교").toEqual({ identical: true, diff: [] });

    const uncovered = Object.keys(OUTPUT_KINDS).filter((kind) => !READING_REGEN_OUTPUTS.some((file) => OUTPUT_KINDS[kind]?.test(file)));
    expect(uncovered, "재생성 목록에 파일이 없는 갈래").toEqual([]);
    const written = readdirSync(first, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(first, path.join(entry.parentPath, entry.name)));
    const stale = [...new Set([...READING_REGEN_OUTPUTS, ...written])].filter((file) => !sameBytes(path.join(first, file), path.join(REPO_ROOT, file)));
    expect(stale, "저장소 파일과 다른 재생성 결과").toEqual([]);
    const check = runScript("regenerate-reading-data", ["--check"]);
    expect(check.status, `--check 종료 코드. ${check.stdout} ${check.stderr}`).toBe(0);
  });

  it("TC-reading-accuracy-fix-014 재생성 보고에 유형 키와 축 부호가 바뀐 표본 비율이 나온다", async () => {
    const reportFile = path.join(workDir, "impact.json");
    const run = runScript("regenerate-reading-data", ["--out-dir", path.join(workDir, "regen-impact"), "--report", reportFile]);
    const lines = [...run.stdout.matchAll(IMPACT_LINE)];
    expect(lines, `영향 보고 줄 수. 종료 코드 ${run.status}, 출력 ${run.stdout} ${run.stderr}`).toHaveLength(1);
    expect(run.status, "재생성 종료 코드").toBe(0);
    const [, sample = "", typeKeyChanged = "", axisFlipped = ""] = lines[0] ?? [];
    expect(sample, "표본 수").toBe("1200");

    const flipped = Object.fromEntries(axisFlipped.split(",").map((pair) => pair.split(":") as [string, string]));
    const { SUB_AXIS_IDS } = await loadAxes();
    expect(Object.keys(flipped).sort(), "축 부호 비율의 축").toEqual([...SUB_AXIS_IDS, "E"].sort());
    const printed = [typeKeyChanged, ...Object.values(flipped)];
    expect(printed.filter((ratio) => !/^\d(\.\d{1,4})?$/.test(ratio)), "소수 넷째 자리를 넘긴 비율").toEqual([]);
    const ratios = printed.map(Number);
    expect(ratios.filter((ratio) => !(ratio >= 0 && ratio <= 1)), "0과 1 사이를 벗어난 비율").toEqual([]);
    expect(Number(typeKeyChanged), "유형 키가 바뀐 비율").toBeGreaterThan(0);

    expect(existsSync(reportFile), "보고 파일이 있다").toBe(true);
    const report = JSON.parse(readFileSync(reportFile, "utf8")) as {
      sampleSize: number;
      typeKeyChangedRatio: number;
      axisFlippedRatio: Record<string, number>;
      typePagePathsUnchanged: boolean;
    };
    const fixed = (ratio: number) => Number(ratio).toFixed(4);
    expect(report.sampleSize, "보고 파일의 표본 수").toBe(1200);
    expect(fixed(report.typeKeyChangedRatio), "보고 파일의 유형 키 비율").toBe(fixed(Number(typeKeyChanged)));
    expect(
      Object.fromEntries(Object.entries(report.axisFlippedRatio).map(([axis, ratio]) => [axis, fixed(ratio)])),
      "보고 파일의 축 부호 비율",
    ).toEqual(Object.fromEntries(Object.entries(flipped).map(([axis, ratio]) => [axis, fixed(Number(ratio))])));
    expect(report.typePagePathsUnchanged, "유형 페이지 주소가 그대로다").toBe(true);
  });
});
