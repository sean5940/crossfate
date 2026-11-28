/**
 * 유료 안내 자리 골든을 뽑는 스크립트다(ADR-0054 2.5 「골든 셋」).
 * 사지 않은 결과·결제 확인 열기 전 결과·열람 결과 x ko·en 의 `01.paid_slot` 안쪽 마크업을
 * `test-support/__fixtures__/paid-slot-golden/<state>.<locale>.html` 에 쓴다. 자리가 없는 경우(영어 판 사지 않음)는 쓰지 않는다.
 *
 * 사용법: `corepack pnpm --filter @crossfate/web paid-slot:golden --source-commit <B 의 40자 sha>`
 * 기준 커밋 B 의 worktree 에서 돌린다. `git rev-parse HEAD` 가 `--source-commit` 과 다르면 아무것도 쓰지 않고 종료 1 이다.
 * B 판에는 이 스크립트와 렌더 러너·골든 도움이 없다. 세 파일(`dump-paid-slot-golden.ts`·`paid-slot-golden.render.ts`·`test-support/paid-slot-golden.ts`)을
 * B worktree 에 추적하지 않는 파일로 복사하고 `package.json` 에 `paid-slot:golden` 줄을 잠시 더해 돌린다. 결과 파일만 작업 브랜치로 옮긴다.
 * 렌더는 vitest 로 `paid-slot-golden.render.ts` 하나를 돌려 한다. 인수 시험과 같은 모듈 대체가 필요해서다.
 *
 * `--check` 를 주면 아무 커밋에서나 돈다. 임시 폴더에 다시 렌더해 지금 골든과 견주고 파일마다 결과를 한 줄씩 낸다.
 * 지금 HEAD 가 골든의 sourceCommit 이면 파일을 바이트까지 견주고(다시 뽑아도 같은가) 아니면 마크업을 `normalizePaidSlotMarkup` 으로 견준다(바뀌기 전 판과 같은가).
 * 다른 것이 하나라도 있거나 파일 목록이 다르면 종료 1 이다. `--golden-dir <폴더>` 로 다른 worktree 의 골든 폴더와 견줄 수 있다.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { startVitest } from "vitest/node";

import { normalizePaidSlotMarkup, parsePaidSlotGolden } from "../test-support/paid-slot-golden.ts";
import type { PaidSlotGoldenState } from "../test-support/paid-slot-golden.ts";

const WEB_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_ROOT = join(WEB_ROOT, "..", "..");
const RUNNER = join(WEB_ROOT, "scripts", "paid-slot-golden.render.ts");
const OUT_DIR = join(WEB_ROOT, "test-support", "__fixtures__", "paid-slot-golden");

/** 인자에서 기준 커밋과 견줌 모드를 읽는다. 기준 커밋이 40자 sha 가 아니면 null 이다. */
export function dumpArgs(argv: readonly string[]): { sourceCommit: string | null; check: boolean; goldenDir: string } {
  const { values } = parseArgs({
    args: [...argv],
    options: { "source-commit": { type: "string" }, check: { type: "boolean" }, "golden-dir": { type: "string" } },
    allowPositionals: true,
  });
  const value = values["source-commit"] ?? "";
  return {
    sourceCommit: /^[0-9a-f]{40}$/.test(value) ? value : null,
    check: values.check === true,
    goldenDir: values["golden-dir"] ?? OUT_DIR,
  };
}

/** 렌더 러너를 돌려 outDir 에 골든 꼴 파일을 쓴다. 실패하면 거짓이다. */
async function render(outDir: string, sourceCommit: string): Promise<boolean> {
  process.env.PAID_SLOT_GOLDEN_OUT = outDir;
  process.env.PAID_SLOT_GOLDEN_SOURCE = sourceCommit;
  const runner = relative(REPO_ROOT, RUNNER).replaceAll("\\", "/");
  const vitest = await startVitest("test", [runner], { root: REPO_ROOT, run: true, watch: false, include: [runner] });
  // 파일 수집 단계에서 실패하면 실패한 시험 수가 0 이라 파일 결과가 통과인지도 본다.
  const files = vitest?.state.getFiles() ?? [];
  const passed = vitest !== undefined && vitest.state.getCountOfFailedTests() === 0 && files.length === 1 && files[0]?.result?.state === "pass";
  await vitest?.close();
  return passed && REQUIRED_FILES.every((name) => existsSync(join(outDir, name)));
}

/** V3 이 요구하는 ko 골든 셋이다. 하나라도 없으면 렌더 실패로 본다. */
const REQUIRED_FILES = ["guide_card.ko.html", "pre_open.ko.html", "opened.ko.html"] as const;

/** 쓰기 전에 폴더의 옛 골든을 지운다. 이번에 자리가 없는 경우의 옛 파일이 남지 않게 한다. */
function clearGoldenDir(dir: string): void {
  if (!existsSync(dir)) return;
  for (const name of htmlFiles(dir)) rmSync(join(dir, name));
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".html"))
    .sort();
}

/** 다시 렌더한 폴더를 지금 골든 폴더와 견준다. 파일마다 한 줄을 내고 모두 같으면 참이다. */
export function compareGoldenDirs(fresh: string, golden: string, head: string): { same: boolean; lines: string[] } {
  const lines: string[] = [];
  const names = htmlFiles(golden);
  const freshNames = htmlFiles(fresh);
  let same = JSON.stringify(names) === JSON.stringify(freshNames);
  if (!same) lines.push(`파일 목록이 다르다: 골든 ${names.join(",")} / 다시 뽑음 ${freshNames.join(",")}`);
  for (const name of names.filter((file) => freshNames.includes(file))) {
    const [state, locale] = name.replace(/\.html$/, "").split(".") as [PaidSlotGoldenState, "ko" | "en"];
    const goldenText = readFileSync(join(golden, name), "utf8");
    const freshText = readFileSync(join(fresh, name), "utf8");
    const want = parsePaidSlotGolden(goldenText, state, locale);
    const got = parsePaidSlotGolden(freshText, state, locale);
    if (want.sourceCommit === head) {
      const equal = goldenText === freshText;
      same &&= equal;
      lines.push(`${name}: ${equal ? "바이트까지 같다" : "바이트가 다르다"}`);
    } else {
      const equal = normalizePaidSlotMarkup(want.markup) === normalizePaidSlotMarkup(got.markup);
      same &&= equal;
      lines.push(`${name}: ${equal ? "정규화 뒤 같다" : "정규화 뒤에도 다르다"}(골든 ${want.sourceCommit.slice(0, 8)}, 지금 ${head.slice(0, 8)})`);
    }
  }
  return { same, lines };
}

async function main(argv: readonly string[]): Promise<number> {
  const { sourceCommit, check, goldenDir } = dumpArgs(argv);
  const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
  if (check) {
    const fresh = mkdtempSync(join(tmpdir(), "paid-slot-golden-"));
    if (!(await render(fresh, head))) {
      console.error("골든 렌더가 실패했다");
      return 1;
    }
    const { same, lines } = compareGoldenDirs(fresh, goldenDir, head);
    for (const line of lines) console.log(line);
    console.log(same ? "PAID_SLOT_GOLDEN_CHECK=same" : "PAID_SLOT_GOLDEN_CHECK=differ");
    return same ? 0 : 1;
  }
  if (sourceCommit === null) {
    console.error("--source-commit <40자 sha> 가 필요하다");
    return 1;
  }
  if (head !== sourceCommit) {
    console.error(`HEAD(${head}) 가 --source-commit(${sourceCommit}) 과 다르다. 기준 커밋의 worktree 에서 돌린다`);
    return 1;
  }
  clearGoldenDir(OUT_DIR);
  if (!(await render(OUT_DIR, sourceCommit))) {
    console.error("골든 렌더가 실패했다");
    return 1;
  }
  console.log(`골든을 ${relative(REPO_ROOT, OUT_DIR)} 에 썼다(sourceCommit ${sourceCommit})`);
  return 0;
}

if (process.argv[1]?.endsWith("dump-paid-slot-golden.ts")) {
  main(process.argv.slice(2)).then((code) => {
    process.exit(code);
  });
}
