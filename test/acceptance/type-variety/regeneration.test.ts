/** 자료 재생성과 유형 다양화 영향 보고(TC-003·004). 스크립트는 자식 프로세스로 띄우고 실패도 단언으로 견준다. */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { DOMAINS, loadAxes, loadReadingAccuracy, loadTypeVariety, ownEffectiveCount } from "./support/variety";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 900_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const NUMBER = String.raw`(\d+(?:\.\d{1,4})?)`;
const IMPACT_LINE = new RegExp(
  `^TYPE_VARIETY_IMPACT sample=1200 typeKeyChanged=${NUMBER} letterChanged=${DOMAINS.map((domain) => `${domain}:${NUMBER}`).join(",")} ` +
    `effectiveBefore=${NUMBER} effectiveAfter=${NUMBER} unreachableCells=9$`,
  "gm",
);

let restoreNetwork: () => void = () => undefined;
let workDir = "";

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  workDir = mkdtempSync(path.join(tmpdir(), "type-variety-"));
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

/** 재생성의 입력과 결과가 든 두 폴더에 커밋하지 않은 변경이 있으면 커밋된 자료와 견준 것이 아니다. */
function uncommittedSources(): string[] {
  const child = spawnSync("git", ["status", "--porcelain", "--", "apps/web", "packages"], { cwd: REPO_ROOT, encoding: "utf8" });
  if (child.status !== 0) throw new Error(`git status 를 읽지 못했다: ${child.stderr}`);
  return child.stdout.split("\n").filter((line) => line !== "");
}

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)));
}

const rounded = (value: number) => Number(value.toFixed(4));

describe("자료 재생성", () => {
  it("TC-type-variety-003 재생성을 두 번 돌리면 바이트가 같고 커밋된 자료와 같다", async () => {
    expect(uncommittedSources(), "커밋하지 않은 파일").toEqual([]);
    const { READING_REGEN_OUTPUTS } = await import("@/scripts/regenerate-reading-data");
    const kinds = {
      "유형 페이지 자료": /^apps\/web\/content\/type-pages\//,
      "세부형 표": /^packages\/axes\/src\/subtypes\.generated\.ts$/,
      골든: /\/__fixtures__\/.+\.json$/,
      "가르는 값": /^packages\/axes\/src\/type-cuts\.generated\.ts$/,
    };
    const missing = Object.entries(kinds).filter(([, pattern]) => !READING_REGEN_OUTPUTS.some((file) => pattern.test(file)));
    expect.soft(missing.map(([kind]) => kind), "재생성 목록에 없는 갈래").toEqual([]);

    const { regenerateTwice } = await loadReadingAccuracy();
    const [first, second] = [path.join(workDir, "twice-a"), path.join(workDir, "twice-b")];
    const { identical, diff } = await regenerateTwice(first, second);
    expect.soft({ identical, diff }, "두 번 만든 자료의 비교").toEqual({ identical: true, diff: [] });

    const written = filesUnder(first);
    expect.soft(READING_REGEN_OUTPUTS.filter((file) => !written.includes(file)), "만들지 않은 재생성 파일").toEqual([]);
    const sameAsRepo = (file: string) =>
      existsSync(path.join(REPO_ROOT, file)) && readFileSync(path.join(first, file)).equals(readFileSync(path.join(REPO_ROOT, file)));
    expect.soft(written.filter((file) => !sameAsRepo(file)), "저장소 파일과 다른 재생성 결과").toEqual([]);

    const check = regenerate("--check");
    expect.soft(check.status, `--check 종료 코드. ${check.output}`).toBe(0);
  });

  it("TC-type-variety-004 재생성 출력에 유형 다양화 영향 보고가 숫자로 나온다", async () => {
    const reportFile = path.join(workDir, "type-variety-impact.json");
    const run = regenerate("--out-dir", path.join(workDir, "impact"), "--type-variety-report", reportFile);
    expect(run.status, `재생성 종료 코드. ${run.output}`).toBe(0);

    const lines = [...run.stdout.matchAll(IMPACT_LINE)];
    expect(lines, `영향 줄 수. 출력 ${run.output}`).toHaveLength(1);
    const numbers = lines[0]!.slice(1).map(Number);
    const [typeKeyChanged, ...others] = numbers as [number, ...number[]];
    const letters = others.slice(0, 5);
    const [effectiveBefore, effectiveAfter] = others.slice(5) as [number, number];
    expect([typeKeyChanged, ...letters].filter((ratio) => ratio > 1), "1을 넘는 비율").toEqual([]);
    expect([effectiveBefore, effectiveAfter].filter((count) => count < 1 || count > 32), "1~32 밖의 실효 유형 수").toEqual([]);

    expect(existsSync(reportFile), "보고 파일이 있다").toBe(true);
    const report = JSON.parse(readFileSync(reportFile, "utf8")) as {
      sampleSize: number;
      typeKeyChangedRatio: number;
      letterChangedRatio: Record<string, number>;
      effectiveBefore: number;
      effectiveAfter: number;
      unreachableCells: number;
      sitemapPathsUnchanged: boolean;
      typePagePathsUnchanged: boolean;
    };
    expect(
      {
        ...report,
        typeKeyChangedRatio: rounded(report.typeKeyChangedRatio),
        letterChangedRatio: DOMAINS.map((domain) => rounded(report.letterChangedRatio[domain] ?? Number.NaN)),
        effectiveBefore: rounded(report.effectiveBefore),
        effectiveAfter: rounded(report.effectiveAfter),
      },
      "보고 파일과 출력 줄",
    ).toMatchObject({
      sampleSize: 1200,
      typeKeyChangedRatio: typeKeyChanged,
      letterChangedRatio: letters,
      effectiveBefore,
      effectiveAfter,
      unreachableCells: 9,
      sitemapPathsUnchanged: true,
      typePagePathsUnchanged: true,
    });

    const { computeAxes } = await loadAxes();
    const { auditSample } = await loadReadingAccuracy();
    const dump = await (await loadTypeVariety()).loadTypeVarietyBaseDump();
    const before = dump.sampleB.map(({ typeKey }) => typeKey);
    const after = auditSample().map(({ input }) => computeAxes(input).typeKey);
    const ownChanged = after.filter((key, i) => key !== before[i]).length / after.length;
    const ownLetters = DOMAINS.map((_, at) => after.filter((key, i) => key.split("-")[at] !== before[i]!.split("-")[at]).length / after.length);
    const own = [ownChanged, ...ownLetters, ownEffectiveCount(before), ownEffectiveCount(after)];
    const far = own.flatMap((value, i) => (Math.abs(value - numbers[i]!) <= 1e-4 ? [] : [`${i}번째 수: 시험 ${value}, 출력 ${numbers[i]}`]));
    expect(far, "시험이 따로 센 값과 다른 수").toEqual([]);
    expect(typeKeyChanged, "유형 키가 바뀐 비율").toBeGreaterThan(0);
  });
});
