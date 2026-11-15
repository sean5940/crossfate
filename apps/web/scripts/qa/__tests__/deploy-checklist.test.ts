/**
 * 배포 체크리스트의 꼴을 본다 (TASK-6 V5). ADR-0030 6절의 열셋 항목과 칸 셋(상태·확인 시각·근거)을 읽어 단언한다.
 * 운영자가 상태를 채워 가므로 상태 값 자체가 아니라 상태 칸이 허용 값 안인지와 확인됨 행의 확인 시각 꼴을 본다.
 */
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const CHECKLIST_URL = new URL("../../../../../.planning/epics/epic-20261104/deploy-checklist.md", import.meta.url);

/** ADR-0030 6절 항목 이름이다. 순서까지 같다. */
const ITEM_NAMES = [
  "11/10 결제 판정 끝",
  "앞 에픽 운영 열림",
  "GA4 속성 설정",
  "지난 4주 조회 수",
  "배포할 커밋의 시험 근거",
  "대비·첫 화면 검사",
  "유형 그림 32장",
  "법 고지 새 판 liveAt",
  "운영 배포(D)",
  "배포 뒤 확인",
  "판 넘어감 확인",
  "판정 기간 감시(H)",
  "롤백",
];

const STATES = ["확인됨", "해당 없음", "미확인"];
const ISO_WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;

interface ChecklistRow {
  item: string;
  state: string;
  checkedAt: string;
  evidence: string;
}

/** `## 2. 항목 표` 아래 표의 데이터 행만 읽는다. 표가 네 칸이 아닌 행이 있으면 던진다. */
function readItemRows(): ChecklistRow[] {
  const text = readFileSync(CHECKLIST_URL, "utf8");
  const section = text.split(/^## /m).find((part) => part.startsWith("2. 항목 표"));
  if (section === undefined) throw new Error("`## 2. 항목 표` 절이 없다");
  return section
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(2)
    .map((line) => {
      const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
      if (cells.length !== 4) throw new Error(`칸이 네 개가 아니다(근거 칸에 | 를 썼는지 본다): ${line.slice(0, 40)}`);
      const [item = "", state = "", checkedAt = "", evidence = ""] = cells;
      return { item, state, checkedAt, evidence };
    });
}

describe("배포 체크리스트 꼴", () => {
  it("항목이 ADR-0030 6절의 열셋 이름과 순서대로 있다", () => {
    expect(readItemRows().map((row) => row.item)).toEqual(ITEM_NAMES);
  });

  it("모든 항목의 상태 칸이 확인됨·해당 없음·미확인 셋 중 하나다", () => {
    for (const row of readItemRows()) expect(STATES, row.item).toContain(row.state);
  });

  it("확인됨인 항목은 오프셋이 붙은 ISO 8601 확인 시각이 있다", () => {
    for (const row of readItemRows().filter((candidate) => candidate.state === "확인됨")) {
      expect(row.checkedAt, row.item).toMatch(ISO_WITH_OFFSET);
    }
  });

  it("모든 항목의 근거 칸에 적을 것이 비어 있지 않다", () => {
    for (const row of readItemRows()) expect(row.evidence, row.item).not.toBe("");
  });
});
