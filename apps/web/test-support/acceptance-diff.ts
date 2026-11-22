/**
 * `acceptance-diff.md` 의 표를 읽고 행을 검증한다(ADR-0049 2.6).
 * 행은 TASK-0d 가 더하고 이 파일은 같은 검증을 그 뒤에도 쓴다.
 */

/** 갈래 세 가지. `pre-red` 는 B 에서 이미 red 였던 시험이라 증거가 있어야 한다. */
export const ACCEPTANCE_DIFF_BRANCHES = ["i3-001", "i3-002", "pre-red"] as const;

export interface AcceptanceDiffRow {
  file: string;
  name: string;
  change: string;
  branch: string;
  evidence: string;
}

const HEADER_PREFIX = "| 시험 파일 |";

function cellsOf(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/** 표 머리 줄을 찾아 그 아래 행을 읽는다. 머리 줄이 없으면 던진다. 구분선은 건너뛴다. */
export function parseAcceptanceDiffRows(markdown: string): AcceptanceDiffRow[] {
  const lines = markdown.split("\n");
  const head = lines.findIndex((line) => line.startsWith(HEADER_PREFIX));
  if (head === -1) throw new Error("acceptance-diff 표 머리 줄(`| 시험 파일 |`)이 없다");

  const rows: AcceptanceDiffRow[] = [];
  for (const line of lines.slice(head + 2)) {
    if (!line.trim().startsWith("|")) break;
    const [file = "", name = "", change = "", branch = "", evidence = ""] = cellsOf(line);
    rows.push({ file, name, change, branch, evidence });
  }
  return rows;
}

/** 갈래가 셋 밖이거나 `pre-red` 행에 증거가 비어 있는 행. */
export function invalidAcceptanceDiffRows(rows: readonly AcceptanceDiffRow[]): AcceptanceDiffRow[] {
  return rows.filter((row) => {
    if (!(ACCEPTANCE_DIFF_BRANCHES as readonly string[]).includes(row.branch)) return true;
    return row.branch === "pre-red" && row.evidence === "";
  });
}
