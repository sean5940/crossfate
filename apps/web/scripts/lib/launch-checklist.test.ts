// @vitest-environment node
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  GLOBAL_LAUNCH_CHECKLIST_ITEMS,
  checkLaunchReadiness,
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

function readyItems(): ChecklistItem[] {
  return GLOBAL_LAUNCH_CHECKLIST_ITEMS.map((name, index) =>
    index < 7 ? item(name, "확인됨", "2026-11-09T09:00:00+09:00") : item(name, "미확인", null),
  );
}

describe("실제 deploy-checklist.md", () => {
  const markdown = readFileSync(CHECKLIST_PATH, "utf8");

  it("실제 deploy-checklist.md 가 아홉 항목을 상수 순서로 읽는다", () => {
    const items = parseLaunchChecklist(markdown);

    expect(items.map((entry) => entry.name)).toEqual([...GLOBAL_LAUNCH_CHECKLIST_ITEMS]);
  });

  it("실제 deploy-checklist.md 의 아홉 항목은 모두 미확인이고 확인 시각이 null 이다", () => {
    const items = parseLaunchChecklist(markdown);

    expect(items.map((entry) => entry.status)).toEqual(Array(9).fill("미확인"));
    expect(items.map((entry) => entry.confirmedAt)).toEqual(Array(9).fill(null));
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
    expect(items[4]?.confirmedAt?.toISOString()).toBe("2026-11-09T00:00:00.000Z");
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
  it("앞 일곱 항목이 켜기 시각보다 앞서 확인됨이면 ready 다", () => {
    expect(checkLaunchReadiness(readyItems(), LAUNCH_AT)).toEqual({ ready: true });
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

  it("미확인이거나 해당 없음인 앞 일곱 항목은 상수 순서로 막는다", () => {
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

  it("뒤 두 항목이 목록에 없어도 ready 판정에 영향이 없다", () => {
    const items = readyItems().filter((entry) => entry.name !== "영어판 켜기 배포" && entry.name !== "90일 해외 결제 건수");

    expect(checkLaunchReadiness(items, LAUNCH_AT)).toEqual({ ready: true });
  });
});
