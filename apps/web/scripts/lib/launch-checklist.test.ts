// @vitest-environment node
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  EXIMBAY_OPEN_PREREQUISITES,
  GLOBAL_LAUNCH_CHECKLIST_ITEMS,
  checkLaunchReadiness,
  eximbayOpenedAtOf,
  ninetyDayWindowOf,
  parseLaunchChecklist,
  type ChecklistItem,
} from "./launch-checklist";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const CHECKLIST_PATH = resolve(REPO_ROOT, ".planning/epics/global-launch/deploy-checklist.md");

const EXIMBAY_OPENED_AT = new Date("2026-11-20T09:00:00+09:00");

/** 엑심베이 결제를 열기 전에 확인돼 있어야 하는 일곱 항목이다. 상수와 따로 적었다. */
const PREREQUISITE_NAMES: readonly ChecklistItem["name"][] = [
  "이관 적용",
  "판매 스위치 끈 코드 배포",
  "검증 배포 확인",
  "엑심베이 가맹 승인과 운영 채널 키",
  "모델 검수",
  "운영자 훑어봄",
  "공통 영어 약관 운영자 확인",
];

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

/** 일곱 선행 항목은 앞서 확인됨이고 나머지 셋과 영어판 켜기 배포는 미확인이다. */
function readyItems(): ChecklistItem[] {
  return GLOBAL_LAUNCH_CHECKLIST_ITEMS.map((name) =>
    PREREQUISITE_NAMES.includes(name) ? item(name, "확인됨", "2026-11-19T09:00:00+09:00") : item(name, "미확인", null),
  );
}

describe("실제 deploy-checklist.md", () => {
  const markdown = readFileSync(CHECKLIST_PATH, "utf8");
  const items = parseLaunchChecklist(markdown);
  const evidenceOf = (name: ChecklistItem["name"]): string => items.find((entry) => entry.name === name)?.evidence ?? "";

  it("실제 deploy-checklist.md 를 읽으면 열 항목이 상수 순서로 나온다", () => {
    expect(items.map((entry) => entry.name)).toEqual([...GLOBAL_LAUNCH_CHECKLIST_ITEMS]);
    expect(items).toHaveLength(10);
  });

  // 운영자가 표를 채워 가므로 영어판 켜기 배포 밖 행의 상태는 바뀐다. 시각이 상태와 맞는지만 본다.
  it("실제 deploy-checklist.md 에서 영어판 켜기 배포 밖 행은 확인됨이면 시각이 있고 미확인이면 시각이 null 이다", () => {
    for (const entry of items.filter((candidate) => candidate.name !== "영어판 켜기 배포")) {
      if (entry.status === "확인됨") expect(entry.confirmedAt, entry.name).not.toBeNull();
      if (entry.status === "미확인") expect(entry.confirmedAt, entry.name).toBeNull();
    }
  });

  it("실제 deploy-checklist.md 의 영어판 켜기 배포 행은 2026-11-01 기록 그대로 확인됨이다", () => {
    const english = items.find((entry) => entry.name === "영어판 켜기 배포");

    expect(english?.status).toBe("확인됨");
    expect(english?.confirmedAt?.getTime()).toBe(new Date("2026-11-01T22:40:00+09:00").getTime());
  });

  it("검증 배포 확인 근거 칸에 TC-012·039·043·051 서명 자리와 포트원 콘솔·US$1.99·eu-uk 끝 줄이 든다", () => {
    const evidence = evidenceOf("검증 배포 확인");

    for (const id of ["012", "039", "043", "051"]) {
      expect(evidence, `TC-global-launch-${id}`).toContain(`TC-global-launch-${id}`);
    }
    for (const phrase of ["포트원 콘솔", "US$1.99", "eu_uk_payment_window_opened=0"]) {
      expect(evidence, phrase).toContain(phrase);
    }
  });

  it("엑심베이 결제 열기 근거 칸에 TC-008 서명 자리가 있고 90일 해외 결제 건수 근거 칸에 TC-044 서명 자리가 있다", () => {
    expect(evidenceOf("엑심베이 결제 열기")).toContain("TC-global-launch-008");
    expect(evidenceOf("90일 해외 결제 건수")).toContain("TC-global-launch-044");
  });
});

describe("항목 상수", () => {
  it("엑심베이 결제를 열기 전 선행 항목은 일곱이고 이 순서다", () => {
    expect([...EXIMBAY_OPEN_PREREQUISITES]).toEqual([...PREREQUISITE_NAMES]);
  });

  it("선행 항목에 영어판 켜기 배포가 없고 열 항목 순서의 부분열이다", () => {
    const indexes = EXIMBAY_OPEN_PREREQUISITES.map((name) => GLOBAL_LAUNCH_CHECKLIST_ITEMS.indexOf(name));

    expect([...EXIMBAY_OPEN_PREREQUISITES]).not.toContain("영어판 켜기 배포");
    expect(indexes.every((index) => index >= 0)).toBe(true);
    expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
  });
});

describe("parseLaunchChecklist", () => {
  it("확인 시각이 빈 칸이면 null 이고 오프셋 있는 값은 그 순간으로 읽는다", () => {
    const items = parseLaunchChecklist(
      table(allRows({ "모델 검수": { status: "확인됨", at: "2026-11-09T09:00:00+09:00" } })),
    );

    expect(items[0]?.confirmedAt).toBeNull();
    expect(items[5]?.confirmedAt?.toISOString()).toBe("2026-11-09T00:00:00.000Z");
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

  it("앞 판 이름 스위치 끈 코드 배포 행은 판매 스위치 끈 코드 배포로 읽는다", () => {
    const rows = allRows().map((row) =>
      row.startsWith("| 판매 스위치 끈 코드 배포 ")
        ? rowOf("스위치 끈 코드 배포", "확인됨", "2026-11-09T09:00:00+09:00")
        : row,
    );

    const entry = parseLaunchChecklist(table(rows)).find((candidate) => candidate.name === "판매 스위치 끈 코드 배포");

    expect(entry?.status).toBe("확인됨");
    expect(entry?.confirmedAt?.toISOString()).toBe("2026-11-09T00:00:00.000Z");
  });

  it("앞 판 이름 행이 지금 이름 행보다 위에 있어도 지금 이름 행을 읽는다", () => {
    const rows = [rowOf("스위치 끈 코드 배포", "확인됨", "2026-10-31T19:14:07+09:00"), ...allRows()];

    const entry = parseLaunchChecklist(table(rows)).find((candidate) => candidate.name === "판매 스위치 끈 코드 배포");

    expect(entry?.status).toBe("미확인");
    expect(entry?.confirmedAt).toBeNull();
  });
});

describe("checkLaunchReadiness", () => {
  it("일곱 선행 항목이 앞서 확인됨이면 영어판 켜기 배포가 미확인이어도 ready 다", () => {
    const items = readyItems();

    expect(items.find((entry) => entry.name === "영어판 켜기 배포")?.status).toBe("미확인");
    expect(checkLaunchReadiness(items, EXIMBAY_OPENED_AT)).toEqual({ ready: true });
  });

  it("확인 시각이 연 시각과 같으면 앞서지 않아 막고 1ms 앞서면 ready 다", () => {
    const before = readyItems().map((entry) =>
      entry.name === "모델 검수" ? item("모델 검수", "확인됨", "2026-11-20T08:59:59.999+09:00") : entry,
    );
    const same = readyItems().map((entry) =>
      entry.name === "모델 검수" ? item("모델 검수", "확인됨", "2026-11-20T09:00:00+09:00") : entry,
    );

    expect(checkLaunchReadiness(before, EXIMBAY_OPENED_AT)).toEqual({ ready: true });
    expect(checkLaunchReadiness(same, EXIMBAY_OPENED_AT)).toEqual({ ready: false, blocking: ["모델 검수"] });
  });

  it("미확인이거나 해당 없음인 선행 항목은 상수 순서로 막는다", () => {
    const items = readyItems().map((entry) => {
      if (entry.name === "공통 영어 약관 운영자 확인") return item(entry.name, "미확인", null);
      if (entry.name === "이관 적용") return item(entry.name, "해당 없음", "2026-11-19T09:00:00+09:00");
      return entry;
    });

    expect(checkLaunchReadiness(items, EXIMBAY_OPENED_AT)).toEqual({
      ready: false,
      blocking: ["이관 적용", "공통 영어 약관 운영자 확인"],
    });
  });

  it("선행 항목 밖의 항목이 목록에 없어도 ready 판정에 영향이 없다", () => {
    const outside = ["영어판 켜기 배포", "엑심베이 결제 열기", "90일 해외 결제 건수"];
    const items = readyItems().filter((entry) => !outside.includes(entry.name));

    expect(checkLaunchReadiness(items, EXIMBAY_OPENED_AT)).toEqual({ ready: true });
  });
});

describe("eximbayOpenedAtOf", () => {
  it("엑심베이 결제 열기가 확인됨이면 그 확인 시각을 낸다", () => {
    const items = readyItems().map((entry) =>
      entry.name === "엑심베이 결제 열기" ? item(entry.name, "확인됨", "2026-11-20T09:00:00+09:00") : entry,
    );

    expect(eximbayOpenedAtOf(items)?.getTime()).toBe(EXIMBAY_OPENED_AT.getTime());
  });

  it("엑심베이 결제 열기가 미확인이면 null 을 낸다", () => {
    expect(eximbayOpenedAtOf(readyItems())).toBeNull();
  });
});

describe("ninetyDayWindowOf", () => {
  const WINDOW = { firstDay: "2026-11-20", days: 90 };

  it("KST 로 2026-11-20 인 순간은 UTC 표기와 상관없이 첫날 2026-11-20 부터 90일이다", () => {
    const windows = [
      "2026-11-20T09:00:00+09:00",
      "2026-11-19T15:30:00Z",
      "2026-11-20T14:59:59Z",
      "2026-11-19T15:00:00Z",
    ].map((at) => ninetyDayWindowOf(new Date(at)));

    expect(windows).toEqual([WINDOW, WINDOW, WINDOW, WINDOW]);
  });

  it("KST 로 하루 전인 2026-11-19 23:59:59 는 첫날이 2026-11-19 이다", () => {
    expect(ninetyDayWindowOf(new Date("2026-11-19T14:59:59Z"))).toEqual({ firstDay: "2026-11-19", days: 90 });
  });
});
