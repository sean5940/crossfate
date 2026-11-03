// @vitest-environment node
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  GLOBAL_LAUNCH_CHECKLIST_ITEMS,
  checkLaunchReadiness,
  checkOverseasSalesReadiness,
  parseLaunchChecklist,
  type ChecklistItem,
} from "./launch-checklist";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const CHECKLIST_PATH = resolve(REPO_ROOT, ".planning/epics/global-launch/deploy-checklist.md");

const LAUNCH_AT = new Date("2026-11-10T09:00:00+09:00");

function table(rows: readonly string[]): string {
  return ["| 항목 | 상태 | 확인 시각 | 근거 |", "|---|---|---|---|", ...rows].join("\n");
}

function rowOf(name: string, status = "미확인", at = ""): string {
  return `| ${name} | ${status} | ${at} | 기록 |`;
}

function allRows(override: Record<string, { status: string; at: string }> = {}): string[] {
  return GLOBAL_LAUNCH_CHECKLIST_ITEMS.map((name) => {
    const value = override[name] ?? { status: "미확인", at: "" };
    return rowOf(name, value.status, value.at);
  });
}

function item(name: ChecklistItem["name"], status: ChecklistItem["status"], at: string | null): ChecklistItem {
  return { name, status, confirmedAt: at === null ? null : new Date(at), evidence: "" };
}

/** 앞 `count` 항목은 확인됨, 나머지는 미확인이다. 영어판은 앞 여섯, 해외 결제는 앞 여덟 항목을 본다. */
function readyItems(count = 6): ChecklistItem[] {
  return GLOBAL_LAUNCH_CHECKLIST_ITEMS.map((name, index) =>
    index < count ? item(name, "확인됨", "2026-11-09T09:00:00+09:00") : item(name, "미확인", null),
  );
}

describe("실제 deploy-checklist.md", () => {
  const markdown = readFileSync(CHECKLIST_PATH, "utf8");

  it("실제 deploy-checklist.md 가 열 항목을 상수 순서로 읽는다", () => {
    const items = parseLaunchChecklist(markdown);

    expect(items.map((entry) => entry.name)).toEqual([...GLOBAL_LAUNCH_CHECKLIST_ITEMS]);
    expect(items).toHaveLength(10);
  });

  // 운영자가 표를 채워 가므로 상태는 바뀐다. 확인됨 행은 확인 시각이 있고 미확인 행은 확인 시각이 비어 있는지만 본다.
  it("실제 deploy-checklist.md 의 확인됨 행은 확인 시각이 있고 미확인 행은 확인 시각이 null 이다", () => {
    const items = parseLaunchChecklist(markdown);

    for (const entry of items) {
      if (entry.status === "확인됨") expect(entry.confirmedAt, entry.name).not.toBeNull();
      if (entry.status === "미확인") expect(entry.confirmedAt, entry.name).toBeNull();
    }
  });

  it("엑심베이 가맹 승인 행 대신 이니시스 해외카드 특약 승인 행이 있고 해외 결제 켜기 배포 행이 영어판 켜기 배포 뒤에 따로 있다", () => {
    const names = parseLaunchChecklist(markdown).map((entry) => entry.name);

    expect(markdown).not.toContain("엑심베이 가맹 승인과 운영 채널 키");
    expect(names.indexOf("이니시스 해외카드 특약 승인")).toBeGreaterThan(names.indexOf("영어판 켜기 배포"));
    expect(names.indexOf("해외 결제 켜기 배포")).toBeGreaterThan(names.indexOf("이니시스 해외카드 특약 승인"));
  });

  it("device_manual TC 여섯 ID 가 근거 칸 설명에 각각 한 번 이상 든다", () => {
    const evidence = parseLaunchChecklist(markdown)
      .map((entry) => entry.evidence)
      .join("\n");

    for (const id of ["008", "012", "039", "043", "044", "051"]) {
      expect(evidence, `TC-global-launch-${id}`).toContain(`TC-global-launch-${id}`);
    }
  });
});

describe("parseLaunchChecklist", () => {
  it("확인 시각이 빈 칸이면 null 이고 오프셋 있는 값은 그 순간으로 읽는다", () => {
    const items = parseLaunchChecklist(
      table(allRows({ "모델 검수": { status: "확인됨", at: "2026-11-09T09:00:00+09:00" } })),
    );

    expect(items[0]?.confirmedAt).toBeNull();
    expect(items[3]?.confirmedAt?.toISOString()).toBe("2026-11-09T00:00:00.000Z");
  });

  it("오프셋 없는 시각이나 세 값 밖의 상태는 던진다", () => {
    const noOffset = table(allRows({ "모델 검수": { status: "확인됨", at: "2026-11-09T09:00:00" } }));
    const badStatus = table(allRows({ "모델 검수": { status: "완료", at: "" } }));

    expect(() => parseLaunchChecklist(noOffset)).toThrow();
    expect(() => parseLaunchChecklist(badStatus)).toThrow();
  });

  it("항목이 하나 빠진 표는 던진다", () => {
    const missing = table(allRows().filter((row) => !row.startsWith("| 운영자 훑어봄 ")));

    expect(() => parseLaunchChecklist(missing)).toThrow("운영자 훑어봄");
  });
});

describe("checkLaunchReadiness", () => {
  it("앞 여섯 항목이 켜기 시각보다 앞서 확인됨이면 이니시스 특약 승인 전이라도 ready 다", () => {
    const items = readyItems();

    expect(items.find((entry) => entry.name === "이니시스 해외카드 특약 승인")?.status).toBe("미확인");
    expect(checkLaunchReadiness(items, LAUNCH_AT)).toEqual({ ready: true });
  });

  it("켜기 시각과 같은 확인 시각은 앞서지 않아 막는다", () => {
    const before = readyItems().map((entry) =>
      entry.name === "모델 검수" ? item("모델 검수", "확인됨", "2026-11-10T08:59:59.999+09:00") : entry,
    );
    const same = readyItems().map((entry) =>
      entry.name === "모델 검수" ? item("모델 검수", "확인됨", "2026-11-10T09:00:00+09:00") : entry,
    );

    expect(checkLaunchReadiness(before, LAUNCH_AT)).toEqual({ ready: true });
    expect(checkLaunchReadiness(same, LAUNCH_AT)).toEqual({ ready: false, blocking: ["모델 검수"] });
  });

  it("미확인이거나 해당 없음인 앞 여섯 항목은 상수 순서로 막는다", () => {
    const items = readyItems().map((entry) => {
      if (entry.name === "공통 영어 약관 운영자 확인") return item(entry.name, "미확인", null);
      if (entry.name === "이관 적용") return item(entry.name, "해당 없음", "2026-11-09T09:00:00+09:00");
      return entry;
    });

    expect(checkLaunchReadiness(items, LAUNCH_AT)).toEqual({
      ready: false,
      blocking: ["이관 적용", "공통 영어 약관 운영자 확인"],
    });
  });

  it("뒤 네 항목이 목록에 없어도 ready 판정에 영향이 없다", () => {
    const after = ["영어판 켜기 배포", "이니시스 해외카드 특약 승인", "해외 결제 켜기 배포", "90일 해외 결제 건수"];
    const items = readyItems().filter((entry) => !after.includes(entry.name));

    expect(checkLaunchReadiness(items, LAUNCH_AT)).toEqual({ ready: true });
  });
});

describe("checkOverseasSalesReadiness", () => {
  const SALES_AT = new Date("2026-11-20T09:00:00+09:00");

  it("앞 여덟 항목(영어판 켜기 배포·이니시스 특약 승인 포함)이 켜기 시각보다 앞서 확인됨이면 ready 다", () => {
    expect(checkOverseasSalesReadiness(readyItems(8), SALES_AT)).toEqual({ ready: true });
  });

  it("영어판만 켜고 이니시스 특약 승인이 미확인이면 특약 승인이 막는다", () => {
    expect(checkOverseasSalesReadiness(readyItems(7), SALES_AT)).toEqual({
      ready: false,
      blocking: ["이니시스 해외카드 특약 승인"],
    });
  });

  it("영어판 켜기 배포 전에는 영어판 켜기 배포와 특약 승인이 함께 막는다", () => {
    expect(checkOverseasSalesReadiness(readyItems(6), SALES_AT)).toEqual({
      ready: false,
      blocking: ["영어판 켜기 배포", "이니시스 해외카드 특약 승인"],
    });
  });

  it("특약 승인 시각이 해외 결제 켜기 시각과 같으면 앞서지 않아 막는다", () => {
    const items = readyItems(8).map((entry) =>
      entry.name === "이니시스 해외카드 특약 승인" ? item(entry.name, "확인됨", "2026-11-20T09:00:00+09:00") : entry,
    );

    expect(checkOverseasSalesReadiness(items, SALES_AT)).toEqual({ ready: false, blocking: ["이니시스 해외카드 특약 승인"] });
  });
});
