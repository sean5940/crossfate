// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 바꾸기 전 커밋(B)에서 이미 실패하던 인수 시험과, B 뒤에 바뀐 인수 시험 목록을 판정한다(ADR-0053 2.5).
// 실패 이름 목록(`baseline-red.json`)과 기대값 변경 목록(`acceptance-diff.md`)은 인수 시험을 쓰는 QA 가 옮겨 둔다.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/** 기대값 변경 목록 경로(저장소 뿌리 기준)다. 인수 시험을 쓰는 QA 가 만든다. */
export const ACCEPTANCE_DIFF_LIST_PATH: string = "integration_test/acceptance/epic-20261116-i4/acceptance-diff.md";

/** 이 증분이 새로 만든 인수 시험 폴더다. 바뀐 시험 목록에서 뺀다. */
const OWN_EPIC_DIR = "/epic-20261116-i4/";

const DIFF_LIST_HEADER = ["시험 파일", "시험 이름", "B 와 달라진 기대값", "근거 AC"];

export interface AcceptanceBaselineRed {
  /** B 의 40자 sha 다. */
  sourceCommit: string;
  /** 인수 시험을 돌린 고정 이미지 `이름@digest` 다. */
  image: string;
  /** `<저장소 기준 경로> › <전체 이름>` 목록이다. 정렬되어 있고 중복이 없다. 파일 단위 실패는 `<경로> › (파일 실패)` 다. */
  failures: readonly string[];
}

/** vitest JSON 리포트에서 셈에 쓰는 칸만 적은 모양이다. */
export interface VitestJsonReport {
  testResults: readonly {
    /** 시험 파일의 절대 경로다. */
    name: string;
    status: string;
    assertionResults: readonly { status: string; fullName: string }[];
  }[];
}

/**
 * 리포트에서 실패한 시험 가운데 `baseline.failures` 에 없는 이름을 정렬해서 낸다.
 * 이름은 `<저장소 기준 경로> › <전체 이름>` 이다. 실패한 시험 항목이 없는데 파일이 실패했으면 `<경로> › (파일 실패)` 로 센다.
 * 통과·건너뜀·todo 는 세지 않는다.
 */
export function newAcceptanceFailures(baseline: AcceptanceBaselineRed, report: VitestJsonReport): readonly string[] {
  const known = new Set(baseline.failures);
  const names = new Set<string>();
  for (const file of report.testResults) {
    const path = relative(REPO_ROOT, file.name).replaceAll("\\", "/");
    const failed = file.assertionResults.filter((assertion) => assertion.status === "failed");
    for (const assertion of failed) names.add(`${path} › ${assertion.fullName}`);
    if (file.status === "failed" && failed.length === 0) names.add(`${path} › (파일 실패)`);
  }
  return [...names].filter((name) => !known.has(name)).sort();
}

/**
 * B 뒤(`<base>..HEAD`)에 바뀐 인수 시험 파일(`*.test.ts`·`*.test.tsx`)이다. 지워진 파일도 센다.
 * 이 증분이 새로 만든 `epic-20261116-i4/` 아래 시험은 뺀다. B 커밋이 저장소에 없으면 「B 커밋 없음」 으로 던진다.
 */
export function changedAcceptanceTests(base: string, repoRoot: string = REPO_ROOT): readonly string[] {
  try {
    execFileSync("git", ["cat-file", "-e", `${base}^{commit}`], { cwd: repoRoot, stdio: "ignore" });
  } catch {
    throw new Error(`B 커밋 없음: ${base}`);
  }
  // 이름 바꾸기를 옛 경로 삭제와 새 경로 추가로 나눠 센다. 옛 시험을 이 증분 폴더로 옮겨도 옛 경로가 남는다.
  const out = execFileSync("git", ["diff", "--name-only", "--no-renames", `${base}..HEAD`, "--", "**/acceptance/**"], {
    cwd: repoRoot,
    encoding: "utf8",
  }).trim();
  if (out === "") return [];
  return out.split("\n").filter((path) => /\.test\.tsx?$/.test(path) && !`/${path}`.includes(OWN_EPIC_DIR));
}

export interface AcceptanceDiffRow {
  file: string;
  name: string;
  changed: string;
  ac: string;
}

function cellsOf(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/**
 * 기대값 변경 목록 글에서 표 머리(`시험 파일 | 시험 이름 | B 와 달라진 기대값 | 근거 AC`) 아래 행을 읽는다.
 * 표가 끝나는 줄(`|` 로 시작하지 않는 줄)에서 멈춘다. 표 머리가 없거나 행의 칸이 넷이 아니면 던진다.
 */
export function parseAcceptanceDiffList(markdown: string): readonly AcceptanceDiffRow[] {
  const lines = markdown.split("\n");
  const header = lines.findIndex((line) => JSON.stringify(cellsOf(line)) === JSON.stringify(DIFF_LIST_HEADER));
  if (header === -1) throw new Error(`표 머리가 없다: ${DIFF_LIST_HEADER.join(" | ")}`);

  const rows: AcceptanceDiffRow[] = [];
  for (const line of lines.slice(header + 2)) {
    if (!line.trim().startsWith("|")) break;
    const cells = cellsOf(line);
    if (cells.length !== DIFF_LIST_HEADER.length) throw new Error(`표 행의 칸이 ${DIFF_LIST_HEADER.length}개가 아니다: ${line}`);
    const [file, name, changed, ac] = cells as [string, string, string, string];
    rows.push({ file, name, changed, ac });
  }
  return rows;
}

/** `acceptance-diff.md` 의 표 행이다. 파일이 없으면 던진다. */
export function readAcceptanceDiffList(): readonly AcceptanceDiffRow[] {
  return parseAcceptanceDiffList(readFileSync(resolve(REPO_ROOT, ACCEPTANCE_DIFF_LIST_PATH), "utf8"));
}
