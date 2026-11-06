// @vitest-environment node
/**
 * 배포 준비 판정 인수 테스트다. TC-global-launch-007 을 본다.
 *
 * 이 파일은 화면을 그리지 않아 셈 도우미 머리 단언을 두지 않는다.
 * 체크리스트 마크다운 열 구성은 입력 사본에 없어 `| 항목 | 상태 | 확인 시각 | 근거 |` 로 가정했다.
 * 구현 task 의 실제 열과 다르면 `checklistMarkdown` 한 곳만 고친다.
 * 각 시험은 항목 상수 대조를 맨 앞에 둔다. 옛 항목 이름을 쓰는 구현은 새 이름 픽스처를 못 읽으므로
 * 그 구현 위에서도 읽기 결과가 아니라 상수 대조에서 먼저 실패하게 하려는 것이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  EXIMBAY_OPEN_PREREQUISITES,
  GLOBAL_LAUNCH_CHECKLIST_ITEMS,
  checkLaunchReadiness,
  eximbayOpenedAtOf,
  parseLaunchChecklist,
} from "@/scripts/lib/launch-checklist";

import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));

afterEach(restoreEnv);

/** 엑심베이 결제를 연 시각 E 다. */
const EXIMBAY_OPENED_AT = "2026-11-20T09:00:00+09:00";
const E = new Date(EXIMBAY_OPENED_AT);
const BEFORE_E = "2026-11-19T09:00:00+09:00";
const ENGLISH_LAUNCHED_AT = "2026-11-01T21:52:00+09:00";

/** ADR-0015 6절의 열 항목을 그 순서로 따로 적었다. 구현 상수를 읽지 않는다. */
const CHECKLIST_ITEMS = [
  "영어판 켜기 배포",
  "이관 적용",
  "판매 스위치 끈 코드 배포",
  "검증 배포 확인",
  "엑심베이 가맹 승인과 운영 채널 키",
  "모델 검수",
  "운영자 훑어봄",
  "공통 영어 약관 운영자 확인",
  "엑심베이 결제 열기",
  "90일 해외 결제 건수",
] as const;

/** 엑심베이 결제를 열기 전에 확인돼 있어야 하는 일곱 항목이다. `영어판 켜기 배포` 는 들지 않는다. */
const PREREQUISITES = [
  "이관 적용",
  "판매 스위치 끈 코드 배포",
  "검증 배포 확인",
  "엑심베이 가맹 승인과 운영 채널 키",
  "모델 검수",
  "운영자 훑어봄",
  "공통 영어 약관 운영자 확인",
] as const;

interface Row {
  name: string;
  status: "확인됨" | "미확인";
  at: string;
}

/** 픽스처 (a): 일곱 항목은 E 전에 확인됨, 영어판 켜기는 11-01 에 확인됨, 엑심베이 결제 열기는 E 에 확인됨이다. */
function fixtureA(): Row[] {
  return CHECKLIST_ITEMS.map((name): Row => {
    if ((PREREQUISITES as readonly string[]).includes(name)) return { name, status: "확인됨", at: BEFORE_E };
    if (name === "영어판 켜기 배포") return { name, status: "확인됨", at: ENGLISH_LAUNCHED_AT };
    if (name === "엑심베이 결제 열기") return { name, status: "확인됨", at: EXIMBAY_OPENED_AT };
    return { name, status: "미확인", at: "" };
  });
}

/** (a) 에서 이름이 `name` 인 행 하나만 바꾼 픽스처다. */
function fixtureAWith(name: string, change: Partial<Row>): Row[] {
  return fixtureA().map((row) => (row.name === name ? { ...row, ...change } : row));
}

function checklistMarkdown(rows: readonly Row[]): string {
  const lines = rows.map((row) => `| ${row.name} | ${row.status} | ${row.at} | 기록 |`);
  return ["| 항목 | 상태 | 확인 시각 | 근거 |", "| --- | --- | --- | --- |", ...lines].join("\n");
}

function judge(rows: readonly Row[]) {
  const items = parseLaunchChecklist(checklistMarkdown(rows));
  return { items, openedAt: eximbayOpenedAtOf(items), readiness: checkLaunchReadiness(items, E) };
}

/** 항목 상수가 ADR-0015 6절 열 항목과 일곱 선행 항목을 그 순서로 담는지 먼저 본다. */
function expectChecklistConstants(): void {
  expect([...GLOBAL_LAUNCH_CHECKLIST_ITEMS], "GLOBAL_LAUNCH_CHECKLIST_ITEMS").toEqual([...CHECKLIST_ITEMS]);
  expect([...EXIMBAY_OPEN_PREREQUISITES], "EXIMBAY_OPEN_PREREQUISITES").toEqual([...PREREQUISITES]);
  expect([...EXIMBAY_OPEN_PREREQUISITES] as string[], "선행 항목에 영어판 켜기 배포").not.toContain("영어판 켜기 배포");
}

describe("TC-global-launch-007 배포 준비 판정", () => {
  it("TC-global-launch-007 (a) 일곱 선행 항목이 모두 엑심베이 결제를 연 시각보다 앞서 확인됨이면 연 시각을 읽고 ready 다", () => {
    expectChecklistConstants();
    const { openedAt, readiness } = judge(fixtureA());

    expect(openedAt?.getTime(), "엑심베이 결제를 연 시각").toBe(E.getTime());
    expect(readiness).toEqual({ ready: true });
  });

  it("TC-global-launch-007 (b) 모델 검수 확인 시각이 엑심베이 결제를 연 시각과 같으면 앞서지 않아 모델 검수가 막는다", () => {
    expectChecklistConstants();
    const { readiness } = judge(fixtureAWith("모델 검수", { at: EXIMBAY_OPENED_AT }));

    expect(readiness.ready, "ready").toBe(false);
    expect(readiness.ready ? [] : readiness.blocking, "막는 항목").toContain("모델 검수");
  });

  it("TC-global-launch-007 (c) 운영자 훑어봄이 미확인이면 ready 가 아니고 운영자 훑어봄이 막는다", () => {
    expectChecklistConstants();
    const { readiness } = judge(fixtureAWith("운영자 훑어봄", { status: "미확인" }));

    expect(readiness.ready, "ready").toBe(false);
    expect(readiness.ready ? [] : readiness.blocking, "막는 항목").toContain("운영자 훑어봄");
  });

  it("TC-global-launch-007 (d) 영어판 켜기 배포가 미확인이어도 ready 다", () => {
    expectChecklistConstants();
    const { readiness } = judge(fixtureAWith("영어판 켜기 배포", { status: "미확인" }));

    expect(readiness).toEqual({ ready: true });
  });

  it("TC-global-launch-007 (e) 지난 판 이름 스위치 끈 코드 배포 행은 판매 스위치 끈 코드 배포로 읽히고 ready 다", () => {
    expectChecklistConstants();
    const { items, readiness } = judge(fixtureAWith("판매 스위치 끈 코드 배포", { name: "스위치 끈 코드 배포" }));

    const renamed = items.find((item) => (item.name as string) === "판매 스위치 끈 코드 배포");
    expect(renamed, "판매 스위치 끈 코드 배포로 읽힌 행").toBeDefined();
    expect(renamed?.status, "그 행의 상태").toBe("확인됨");
    expect(readiness).toEqual({ ready: true });
  });

  it("TC-global-launch-007 (f) 엑심베이 결제 열기가 미확인이면 엑심베이 결제를 연 시각이 없다", () => {
    expectChecklistConstants();
    const { openedAt } = judge(fixtureAWith("엑심베이 결제 열기", { status: "미확인" }));

    expect(openedAt, "엑심베이 결제를 연 시각").toBeNull();
  });
});
