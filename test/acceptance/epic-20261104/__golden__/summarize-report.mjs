// vitest JSON 리포트에서 TASK-0b 가 쓴 TC 열다섯을 `it` 별로 센다.
//
// 사용: node summarize-report.mjs <리포트.json> [--require-all]
//
// - 열하나(RED)는 TASK-0a 스텁 위에서 AssertionError 로 실패해야 한다.
// - baseline: green 넷(GREEN_BASELINE)은 통과하거나 스텁 때문에 실패한다. 판정은 사람이 표를 보고 한다.
// - 종료 코드 1: RED 의 `it` 이 AssertionError 가 아닌 것으로 실패했거나 통과했을 때, 파일 수준 실패(import 오류 등)가 있을 때.
//   `--require-all` 이면 열다섯 TC 가운데 리포트에 `it` 이 하나도 없는 TC 가 있을 때도 1 이다.

import { readFileSync } from "node:fs";

const RED = ["012", "015", "016", "017", "018", "019", "022", "023", "024", "025", "041"];
const GREEN_BASELINE = ["020", "021", "026", "027"];
const TC_PREFIX = /^TC-epic-20261104-(\d{3})\b/;

const [, , reportPath, ...flags] = process.argv;
if (reportPath === undefined) {
  console.error("사용: node summarize-report.mjs <리포트.json> [--require-all]");
  process.exit(2);
}
const requireAll = flags.includes("--require-all");

const report = JSON.parse(readFileSync(reportPath, "utf8"));

/** 실패 메시지 첫 줄에서 오류 종류를 읽는다. 시간 초과는 따로 센다. */
function failureKind(messages) {
  const first = String(messages?.[0] ?? "").split("\n")[0];
  if (/timed out/i.test(first)) return "Timeout";
  const match = /^([A-Za-z]*Error)\b/.exec(first);
  return match === null ? "알 수 없음" : match[1];
}

const rows = [];
const fileFailures = [];
for (const file of report.testResults ?? []) {
  const results = file.assertionResults ?? [];
  if (file.status === "failed" && results.length === 0) {
    fileFailures.push({ file: file.name, message: String(file.message ?? "").split("\n")[0] });
  }
  for (const result of results) {
    const tc = TC_PREFIX.exec(result.title ?? "")?.[1];
    if (tc === undefined || !(RED.includes(tc) || GREEN_BASELINE.includes(tc))) continue;
    const failed = result.status === "failed";
    rows.push({
      tc,
      file: file.name.replace(/^.*\/(test|integration_test)\//, "$1/"),
      title: result.title,
      status: failed ? "실패" : result.status === "passed" ? "통과" : result.status,
      kind: failed ? failureKind(result.failureMessages) : "-",
    });
  }
}

rows.sort((a, b) => a.tc.localeCompare(b.tc));
for (const row of rows) {
  console.log(`TC-${row.tc} | ${row.status} | ${row.kind} | ${row.file} | ${row.title}`);
}
for (const failure of fileFailures) console.log(`파일 수준 실패 | ${failure.file} | ${failure.message}`);

const passed = rows.filter((row) => row.status === "통과").length;
const failedCount = rows.filter((row) => row.status === "실패").length;
const seen = new Set(rows.map((row) => row.tc));
const missing = [...RED, ...GREEN_BASELINE].filter((tc) => !seen.has(tc));

console.log(`TC ${seen.size}건 (it ${rows.length}개: 통과 ${passed} · 실패 ${failedCount}) · 파일 수준 실패 ${fileFailures.length}건`);
if (missing.length > 0) console.log(`리포트에 없는 TC: ${missing.join(", ")}`);

const redNotAssertion = rows.filter((row) => RED.includes(row.tc) && (row.status !== "실패" || row.kind !== "AssertionError"));
for (const row of redNotAssertion) console.log(`기대와 다름 | TC-${row.tc} | ${row.status} | ${row.kind} | ${row.title}`);

const problem = redNotAssertion.length > 0 || fileFailures.length > 0 || (requireAll && missing.length > 0);
process.exit(problem ? 1 : 0);
