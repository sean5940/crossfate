/**
 * 유형 그림 에픽 배포 체크리스트의 꼴을 본다(TASK-2 V6). ADR-0051 2.7 의 항목 여덟과 칸 넷(항목·상태·확인 시각·근거)을 읽어 단언한다.
 * 운영자가 상태를 채워 가므로 상태 값 자체가 아니라 상태 칸이 허용 값 안인지와 확인 시각 꼴을 본다.
 */
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const CHECKLIST_URL = new URL("../../../../../.planning/epics/epic-20261122/deploy-checklist.md", import.meta.url);

/** `context/TASK-2.md` 4절 항목 이름이다. 순서까지 같다. */
const ITEM_NAMES = [
  "① 그림 반입 점검",
  "② 그림 64장 바이트 그대로",
  "③ 화면 실측",
  "④ 운영 그림 주소 32개",
  "⑤ 운영 공유 이미지 둘",
  "⑥ GA4 실시간 이벤트",
  "⑦ 배포일 판정 기록",
  "판정 기간 중 점검",
];

const STATES = ["확인됨", "해당 없음", "미확인"];
const ISO_WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;

interface ChecklistRow {
  item: string;
  state: string;
  checkedAt: string;
  evidence: string;
}

function readChecklist(): string {
  return readFileSync(CHECKLIST_URL, "utf8");
}

/** `## 2. 항목 표` 아래 표의 데이터 행만 읽는다. 표가 네 칸이 아닌 행이 있으면 던진다. */
function readItemRows(): ChecklistRow[] {
  const section = readChecklist()
    .split(/^## /m)
    .find((part) => part.startsWith("2. 항목 표"));
  if (section === undefined) throw new Error("`## 2. 항목 표` 절이 없다");
  return section
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(2)
    .map((line) => {
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim());
      if (cells.length !== 4) throw new Error(`칸이 네 개가 아니다(근거 칸에 | 를 썼는지 본다): ${line.slice(0, 40)}`);
      const [item = "", state = "", checkedAt = "", evidence = ""] = cells;
      return { item, state, checkedAt, evidence };
    });
}

describe("유형 그림 에픽 배포 체크리스트 꼴", () => {
  it("항목이 ADR-0051 2.7 의 여덟 이름과 순서대로 있다", () => {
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

  it("확인 시각 칸에 값이 있으면 어느 상태든 오프셋이 붙은 ISO 8601 이다", () => {
    for (const row of readItemRows().filter((candidate) => candidate.checkedAt !== "")) {
      expect(row.checkedAt, row.item).toMatch(ISO_WITH_OFFSET);
    }
  });

  it("모든 항목의 근거 칸에 적을 것이나 확인 내용이 비어 있지 않다", () => {
    for (const row of readItemRows()) expect(row.evidence, row.item).not.toBe("");
  });

  it("배포 순서·롤백·실패 관측 절이 항목 표 뒤에 이 차례로 있다", () => {
    const headings = readChecklist()
      .split("\n")
      .filter((line) => line.startsWith("## "));
    const tableAt = headings.findIndex((heading) => heading.startsWith("## 2. 항목 표"));
    expect(headings.slice(tableAt + 1)).toEqual(["## 3. 배포 순서", "## 4. 롤백", "## 5. 실패 관측"]);
  });
});
