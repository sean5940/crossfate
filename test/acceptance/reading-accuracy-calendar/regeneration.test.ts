/** 자료 재생성과 갈래 계산의 경계(TC-011·012·013). 스크립트는 자식 프로세스로 띄우고 실패도 단언으로 견준다. */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { BranchImpact } from "@/scripts/regenerate-reading-data";
import type { CalendarBaseDump } from "@/test-support/reading-calendar";

import { loadReadingAccuracy, loadReadingCalendar } from "./support/calendar";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 900_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const BRANCHES = ["thai_source", "lunar_ut", "clock_history", "longitude", "late_zi_rule", "term_table", "lunar_year_seam"] as const;
const RATIO = String.raw`[01](?:\.\d{1,4})?`;
const BRANCH_LINE = new RegExp(
  `^READING_REGEN_BRANCHES sample=(\\d+) ${["all", ...BRANCHES].map((name) => `${name}=(${RATIO})/(${RATIO})`).join(" ")}$`,
  "gm",
);

let restoreNetwork: () => void = () => undefined;
let workDir = "";
let dump: CalendarBaseDump;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  dump = await (await loadReadingCalendar()).loadCalendarBaseDump();
  workDir = mkdtempSync(path.join(tmpdir(), "reading-accuracy-calendar-"));
});

afterAll(() => {
  restoreNetwork();
  if (workDir !== "") rmSync(workDir, { recursive: true, force: true });
});

function regenerate(...args: string[]) {
  const child = spawnSync(process.execPath, ["apps/web/scripts/regenerate-reading-data.ts", ...args], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return { status: child.status, stdout: child.stdout, output: `${child.stdout} ${child.stderr}`.slice(0, 4000) };
}

/**
 * 저장소 파일과 견주는 것이 커밋된 자료와 견주는 것이 되려면 두 폴더가 깨끗해야 한다.
 * 재생성의 입력과 결과가 모두 여기 있다. 루트에 남는 시험 리포트는 보지 않는다.
 */
function uncommittedSources(): string[] {
  const child = spawnSync("git", ["status", "--porcelain", "--", "apps/web", "packages"], { cwd: REPO_ROOT, encoding: "utf8" });
  if (child.status !== 0) throw new Error(`git status 를 읽지 못했다: ${child.stderr}`);
  return child.stdout.split("\n").filter((line) => line !== "");
}

const readIfAny =(file: string): string => (existsSync(file) ? readFileSync(file, "utf8") : "(파일 없음)");

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)));
}

describe("자료 재생성", () => {
  it("TC-reading-accuracy-calendar-011 재생성을 두 번 돌리면 바이트가 같고 커밋된 유형 자료·골든과 같다", async () => {
    expect(uncommittedSources(), "커밋하지 않은 파일").toEqual([]);

    const { regenerateTwiceWithReport } = await loadReadingCalendar();
    const [first, second] = [path.join(workDir, "twice-a"), path.join(workDir, "twice-b")];
    const { identical, diff } = await regenerateTwiceWithReport(first, second);
    expect({ identical, diff }, "두 번 만든 자료의 비교").toEqual({ identical: true, diff: [] });

    const written = filesUnder(first);
    expect(written.length, "만든 파일 수").toBeGreaterThan(0);
    const sameAsRepo = (file: string) =>
      existsSync(path.join(REPO_ROOT, file)) && readFileSync(path.join(first, file)).equals(readFileSync(path.join(REPO_ROOT, file)));
    expect(written.filter((file) => !sameAsRepo(file)), "저장소 파일과 다른 재생성 결과").toEqual([]);

    const reports = ["a", "b"].map((name) => {
      const file = path.join(workDir, `report-${name}.json`);
      const run = regenerate("--out-dir", path.join(workDir, `report-${name}`), "--report", file);
      expect(run.status, `보고 ${name} 종료 코드. ${run.output}`).toBe(0);
      return readIfAny(file);
    });
    expect(reports[1], "두 번째 보고 JSON").toBe(reports[0]);
    expect(reports[0], "보고 JSON 끝의 줄바꿈 하나").toMatch(/[^\n]\n$/);

    const check = regenerate("--check");
    expect(check.status, `--check 종료 코드. ${check.output}`).toBe(0);
  });

  it("TC-reading-accuracy-calendar-012 재생성 출력에 표본 크기와 여섯 갈래·전체의 바뀐 비율이 숫자로 나온다", () => {
    const reportFile = path.join(workDir, "impact.json");
    const run = regenerate("--out-dir", path.join(workDir, "impact"), "--report", reportFile);
    expect(run.status, `재생성 종료 코드. ${run.output}`).toBe(0);
    expect(run.stdout.match(/^READING_REGEN_IMPACT sample=1200 /gm) ?? [], "앞 증분의 영향 줄").toHaveLength(1);
    const lines = [...run.stdout.matchAll(BRANCH_LINE)];
    expect(lines, `갈래 줄 수. 출력 ${run.output}`).toHaveLength(1);

    const [, sampleSize, ...ratioTexts] = lines[0]!;
    expect(sampleSize, "표본 수").toBe("1200");
    const ratios = ratioTexts.map(Number);
    expect(ratios.filter((ratio) => ratio > 1), "1을 넘는 비율").toEqual([]);
    const printed = Object.fromEntries(
      ["all", ...BRANCHES].map((name, index) => [name, [ratios[index * 2], ratios[index * 2 + 1]]]),
    );

    const report = JSON.parse(readIfAny(reportFile)) as {
      sampleSize: number;
      total: BranchImpact;
      branches: Record<string, BranchImpact>;
      typePagePathsUnchanged: boolean;
    };
    const rounded = ({ resultChanged, typeKeyChanged }: BranchImpact) =>
      [resultChanged, typeKeyChanged].map((ratio) => Number(ratio.toFixed(4)));
    expect(report.sampleSize, "보고 파일의 표본 수").toBe(1200);
    const reported = Object.entries({ all: report.total, ...report.branches }).map(([name, impact]) => [name, rounded(impact)]);
    expect(Object.fromEntries(reported), "보고 파일의 갈래별 비율").toEqual(printed);
    expect(report.typePagePathsUnchanged, "유형 페이지 주소가 그대로다").toBe(true);
    expect(report.total.resultChanged, "전체에서 결과가 바뀐 비율").toBeGreaterThan(0);
    expect(report.branches.thai_source?.resultChanged, "태국 출처로 결과가 바뀐 비율").toBeGreaterThan(0);
    expect(report.branches.longitude?.resultChanged, "경도로 결과가 바뀐 비율").toBeGreaterThan(0);

    const tamperedFile = path.join(workDir, "tampered-dump.json");
    const samples = dump.samples.map((sample) => (sample.id === "cal-0000" ? { ...sample, fingerprint: `${sample.fingerprint}!` } : sample));
    writeFileSync(tamperedFile, JSON.stringify({ ...dump, samples }));
    const tampered = regenerate(
      "--base", tamperedFile,
      "--out-dir", path.join(workDir, "tampered"),
      "--report", path.join(workDir, "tampered.json"),
    );
    expect(tampered.status, `지문을 바꾼 덤프의 종료 코드. ${tampered.output}`).toBe(3);
  });

  it("TC-reading-accuracy-calendar-013 앱 운영 경로가 갈래를 끄는 내부 경로를 부르지 않는다", async () => {
    const { findInternalCorrectionImports } = await loadReadingCalendar();
    expect(await findInternalCorrectionImports(REPO_ROOT), "도움 함수가 찾은 줄").toEqual([]);

    const scanned = ["app", "server", "components"].map((name) => {
      const dir = path.join(REPO_ROOT, "apps/web", name);
      const files = filesUnder(dir);
      return { count: files.length, hits: files.filter((file) => /internal\/corrections/.test(readFileSync(path.join(dir, file), "utf8"))) };
    });
    expect(scanned.filter(({ count }) => count === 0), "파일이 없는 폴더").toEqual([]);
    expect(scanned.flatMap(({ hits }) => hits), "직접 훑어 찾은 파일").toEqual([]);
  });
});
