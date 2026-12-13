/**
 * ADR-0064 2.5 가 운영 기록에 더한 꼴을 본다. 「검색 도구」 표의 덧붙인 세 열과 「색인 조건 확인」 표다.
 * 덧붙인 열이 빈 옛 줄은 그 검사를 받지 않고 seo-geo-aeo 의 도구 검사(도구마다 한 줄)도 덧붙인 줄을 세지 않는다.
 */
import { describe, expect, it } from "vitest";

import { checkSeoRecords, parseSeoRecords } from "../records";

const TOOL_HEADER =
  "| tool | origin | verification | verified_on | sitemap_url | sitemap_status | submitted_on | sitemap_read_count | checked_on | epic |\n" +
  "|---|---|---|---|---|---|---|---|---|---|\n";
const OLD_ROWS =
  "| google_search_console | https://crossfate.app | 확인됨 | 2026-11-03 | https://crossfate.app/sitemap.xml | 성공 | 2026-12-09 | | | |\n" +
  "| naver_search_advisor | https://crossfate.app | 확인됨 | 2026-11-04 | https://crossfate.app/sitemap.xml | 성공 | 2026-12-09 | | | |\n";

function opsLog(toolRows: string, indexRows = ""): string {
  const index = indexRows === "" ? "" : `\n## 색인 조건 확인\n\n| check | url | status | result | checked_on |\n|---|---|---|---|---|\n${indexRows}`;
  return `## 검색 도구\n\n${TOOL_HEADER}${OLD_ROWS}${toolRows}${index}`;
}

function adrProblems(log: string): string[] {
  const records = parseSeoRecords({ queryResearch: "", opsLog: log, metrics: "" });
  return checkSeoRecords(records, { stage: "baseline" })
    .filter((p) => p.ac === "ADR-0064 2.5" || p.ac === "AC-seo-geo-aeo-025")
    .map((p) => `${p.ac}: ${p.message}`);
}

describe("운영 기록의 색인 조건 칸", () => {
  it("덧붙인 열이 빈 옛 줄과 꼴이 맞는 덧붙인 줄은 문제가 없다", () => {
    const appended =
      "| google_search_console | https://crossfate.app | 확인됨 | 2026-11-03 | https://crossfate.app/sitemap.xml | success | 2026-12-20 | 41 | 2026-12-21 | ko-omikuji-2026-11-i2-redo |\n" +
      "| naver_search_advisor | https://crossfate.app | 확인됨 | 2026-11-04 | https://crossfate.app/sitemap.xml | pending | 2026-12-20 | 0 | 2026-12-22 | ko-omikuji-2026-11-i2-redo |\n";
    const index =
      "| fetch curl/8.7.1 | https://crossfate.app/sitemap.xml | 200 | ok | 2026-12-21 |\n" +
      "| sitemap_url | https://crossfate.app/type |  | request_failed | 2026-12-21 |\n";
    expect(adrProblems(opsLog(appended, index))).toEqual([]);
    expect(adrProblems(opsLog(""))).toEqual([]);
  });

  it("덧붙인 줄의 날짜·읽은 수·상태·epic 과 색인 조건 표 칸이 틀리면 문제로 낸다", () => {
    const appended =
      "| google_search_console | https://crossfate.app | 확인됨 | 2026-11-03 | https://crossfate.app/sitemap.xml | 성공 | 2026-12-20 | -1 | 12/21 | |\n";
    const index = "| | https://crossfate.app/ | 2xx | | 2026-13-01 |\n";
    const problems = adrProblems(opsLog(appended, index));
    expect(problems.filter((p) => p.startsWith("AC-seo-geo-aeo-025"))).toEqual([]);
    expect(problems.map((p) => p.replace(/:.*$/, ""))).toEqual(Array(8).fill("ADR-0064 2.5"));
    for (const word of ["epic", "checked_on", "sitemap_read_count", "sitemap_status", "check 가", "status", "result", "checked_on 이"]) {
      expect(problems.some((p) => p.includes(word)), word).toBe(true);
    }
  });
});
