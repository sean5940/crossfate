// @vitest-environment node
/**
 * 영어판 배포 준비 판정 인수 테스트다. TC-global-launch-007 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `isLocaleEnabled('en')` 이 true 인지 본다.
 * 이 파일은 화면을 그리지 않아 `payButtonCount`·`hangulCount('Life 원 Flow')` 는 부르지 않는다.
 * 체크리스트 마크다운 열 구성은 입력 사본에 없어 `| 항목 | 상태 | 확인 시각 | 근거 |` 로 가정했다.
 * 구현 task 의 실제 열과 다르면 `checklistMarkdown` 한 곳만 고친다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { isLocaleEnabled } from "@/i18n/config";
import {
  GLOBAL_LAUNCH_CHECKLIST_ITEMS,
  checkLaunchReadiness,
  parseLaunchChecklist,
} from "@/scripts/lib/launch-checklist";

import { expectHeads } from "./support/keys";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));

afterEach(restoreEnv);
afterEach(() => expectHeads({ isLocaleEnabled }));

const LAUNCH_AT = new Date("2026-11-10T09:00:00+09:00");
const BEFORE_LAUNCH = "2026-11-09T09:00:00+09:00";

/** 영어판 켜기 전에 확인돼야 하는 앞 일곱 항목이다. 구현 상수를 읽지 않고 따로 적었다. */
const REQUIRED_BEFORE_LAUNCH = [
  "이관 적용",
  "스위치 끈 코드 배포",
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

/** 앞 일곱 항목이 모두 영어판 켜기 전에 확인됨이고 뒤 두 항목은 아직 미확인인 행이다. */
function readyRows(): Row[] {
  const rows: Row[] = REQUIRED_BEFORE_LAUNCH.map((name) => ({ name, status: "확인됨", at: BEFORE_LAUNCH }));
  rows.push({ name: "영어판 켜기 배포", status: "미확인", at: "" }, { name: "90일 해외 결제 건수", status: "미확인", at: "" });
  return rows;
}

function checklistMarkdown(rows: readonly Row[]): string {
  const lines = rows.map((row) => `| ${row.name} | ${row.status} | ${row.at} | 기록 |`);
  return ["| 항목 | 상태 | 확인 시각 | 근거 |", "| --- | --- | --- | --- |", ...lines].join("\n");
}

function readinessOf(rows: readonly Row[]) {
  const items = parseLaunchChecklist(checklistMarkdown(rows));
  return { items, readiness: checkLaunchReadiness(items, LAUNCH_AT) };
}

describe("TC-global-launch-007 배포 준비 판정", () => {
  it("TC-global-launch-007 앞 일곱 항목이 모두 영어판 켜기 시각보다 앞서 확인됨이면 ready 다", () => {
    const { items, readiness } = readinessOf(readyRows());

    expect(items, "읽은 체크리스트 항목").toHaveLength(9);
    expect(readiness).toEqual({ ready: true });
    expect(GLOBAL_LAUNCH_CHECKLIST_ITEMS, "체크리스트 항목 이름").toEqual(expect.arrayContaining(["모델 검수", "운영자 훑어봄"]));
  });

  it("TC-global-launch-007 모델 검수 확인 시각이 영어판 켜기 시각과 같으면 앞서지 않아 모델 검수가 막는다", () => {
    const rows = readyRows().map((row) => (row.name === "모델 검수" ? { ...row, at: "2026-11-10T09:00:00+09:00" } : row));

    const { items, readiness } = readinessOf(rows);

    expect(items, "읽은 체크리스트 항목").toHaveLength(9);
    expect(readiness.ready, "ready").toBe(false);
    expect(readiness.ready ? [] : readiness.blocking, "막는 항목").toContain("모델 검수");
  });

  it("TC-global-launch-007 운영자 훑어봄이 미확인이면 ready 가 아니고 운영자 훑어봄이 막는다", () => {
    const rows = readyRows().map((row): Row => (row.name === "운영자 훑어봄" ? { ...row, status: "미확인", at: "" } : row));

    const { items, readiness } = readinessOf(rows);

    expect(items, "읽은 체크리스트 항목").toHaveLength(9);
    expect(readiness.ready, "ready").toBe(false);
    expect(readiness.ready ? [] : readiness.blocking, "막는 항목").toContain("운영자 훑어봄");
  });
});
