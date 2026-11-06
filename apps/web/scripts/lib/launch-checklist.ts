// 시그니처는 ADR-0015 6절 그대로(TASK-0a 스텁). 몸체는 TASK-11 이 채웠다.
import type { KstDayWindow } from "../../server/purchases/count-by-channel";
import { parseIsoWithOffset } from "../../server/time";

export type ChecklistStatus = "확인됨" | "해당 없음" | "미확인";

/**
 * 2026-11-01 해외 결제를 엑심베이에서 KG이니시스 해외카드로 바꾸고 영어판과 해외 결제를 따로 켜기로 했다.
 * 그래서 `엑심베이 가맹 승인과 운영 채널 키` 를 `이니시스 해외카드 특약 승인` 으로 바꾸고
 * 영어판 켜기(`GLOBAL_LAUNCH`) 뒤에 해외 결제 켜기(`OVERSEAS_SALES`) 배포 행을 따로 뒀다.
 */
export type GlobalLaunchChecklistItem =
  | "이관 적용"
  | "스위치 끈 코드 배포"
  | "검증 배포 확인"
  | "모델 검수"
  | "운영자 훑어봄"
  | "공통 영어 약관 운영자 확인"
  | "영어판 켜기 배포"
  | "이니시스 해외카드 특약 승인"
  | "해외 결제 켜기 배포"
  | "90일 해외 결제 건수";

export interface ChecklistItem {
  name: GlobalLaunchChecklistItem;
  status: ChecklistStatus;
  confirmedAt: Date | null;
  evidence: string;
}

export const GLOBAL_LAUNCH_CHECKLIST_ITEMS: readonly GlobalLaunchChecklistItem[] = [
  "이관 적용",
  "스위치 끈 코드 배포",
  "검증 배포 확인",
  "모델 검수",
  "운영자 훑어봄",
  "공통 영어 약관 운영자 확인",
  "영어판 켜기 배포",
  "이니시스 해외카드 특약 승인",
  "해외 결제 켜기 배포",
  "90일 해외 결제 건수",
];

const CHECKLIST_STATUSES: readonly ChecklistStatus[] = ["확인됨", "해당 없음", "미확인"];

/** 영어판(`GLOBAL_LAUNCH`)을 켜기 전에 확인돼 있어야 하는 앞 여섯 항목이다. 이니시스 특약 승인은 기다리지 않는다. */
const REQUIRED_BEFORE_LAUNCH = GLOBAL_LAUNCH_CHECKLIST_ITEMS.slice(0, 6);

/** 해외 결제(`OVERSEAS_SALES`)를 켜기 전에 확인돼 있어야 하는 앞 여덟 항목이다. 영어판 켜기 배포와 이니시스 특약 승인까지다. */
const REQUIRED_BEFORE_OVERSEAS_SALES = GLOBAL_LAUNCH_CHECKLIST_ITEMS.slice(0, 8);

function splitRow(line: string): string[] {
  const cells = line.split("|").map((cell) => cell.trim());
  // 줄 앞뒤의 `|` 가 만든 빈 칸 둘을 버린다.
  return cells.slice(1, line.trimEnd().endsWith("|") ? -1 : undefined);
}

/**
 * `| 항목 | 상태 | 확인 시각 | 근거 |` 표를 읽는다. 첫 칸이 항목 이름인 줄만 쓰고 같은 이름이 여럿이면 첫 줄을 취한다.
 * 근거 칸에는 `|` 를 쓰지 않는다. 쓰면 칸이 밀려 넷째 칸 이후를 다시 이어 붙인다.
 */
export function parseLaunchChecklist(markdown: string): ChecklistItem[] {
  const rowsByName = new Map<string, string[]>();
  for (const line of markdown.split("\n")) {
    if (!line.trimStart().startsWith("|")) continue;
    const cells = splitRow(line.trim());
    const name = cells[0] ?? "";
    if (!(GLOBAL_LAUNCH_CHECKLIST_ITEMS as readonly string[]).includes(name) || rowsByName.has(name)) continue;
    if (cells.length < 4) throw new Error(`체크리스트 행의 칸이 넷 미만이다: ${name}`);
    rowsByName.set(name, cells);
  }

  return GLOBAL_LAUNCH_CHECKLIST_ITEMS.map((name) => {
    const cells = rowsByName.get(name);
    if (!cells) throw new Error(`체크리스트에 항목이 없다: ${name}`);
    const status = cells[1] as ChecklistStatus;
    if (!CHECKLIST_STATUSES.includes(status)) throw new Error(`상태가 세 값 밖이다: ${name} / ${cells[1]}`);
    const rawAt = cells[2] ?? "";
    return {
      name,
      status,
      confirmedAt: rawAt === "" ? null : parseIsoWithOffset(rawAt),
      evidence: cells.slice(3).join("|").trim(),
    };
  });
}

export type LaunchReadiness = { ready: true } | { ready: false; blocking: GlobalLaunchChecklistItem[] };

function readinessOf(
  required: readonly GlobalLaunchChecklistItem[],
  items: readonly ChecklistItem[],
  at: Date,
): LaunchReadiness {
  const blocking = required.filter((name) => {
    const item = items.find((candidate) => candidate.name === name);
    return !(
      item !== undefined &&
      item.status === "확인됨" &&
      item.confirmedAt !== null &&
      item.confirmedAt.getTime() < at.getTime()
    );
  });
  return blocking.length === 0 ? { ready: true } : { ready: false, blocking };
}

/**
 * 영어판을 켜도 되는지 본다. 앞 여섯 항목이 모두 `확인됨` 이고 확인 시각이 둘째 인자 시각보다 앞설 때만 ready 다. 같은 시각은 앞서지 않는다.
 * 둘째 인자 이름은 ADR-0015 6절을 따라 `eximbayOpenedAt` 으로 먼저 바꿨다. 지금 판정은 여전히 영어판 켜기 시각을 받는 옛 뜻이고 뒤 task 가 ADR 대로 맞춘다.
 */
export function checkLaunchReadiness(items: readonly ChecklistItem[], eximbayOpenedAt: Date): LaunchReadiness {
  return readinessOf(REQUIRED_BEFORE_LAUNCH, items, eximbayOpenedAt);
}

/** 엑심베이 결제를 열기 전에 확인돼 있어야 하는 항목. 타입 기본값 스텁이고 TASK-15 가 채운다. */
export const EXIMBAY_OPEN_PREREQUISITES: readonly GlobalLaunchChecklistItem[] = [];

/** 체크리스트에서 엑심베이를 연 시각을 읽는다. 타입 기본값 스텁이고 TASK-15 가 채운다. */
export function eximbayOpenedAtOf(items: readonly ChecklistItem[]): Date | null {
  void items;
  return null;
}

/** 엑심베이를 연 날부터 90일 기간. 타입 기본값 스텁이고 TASK-15 가 채운다. */
export function ninetyDayWindowOf(eximbayOpenedAt: Date): KstDayWindow {
  void eximbayOpenedAt;
  return { firstDay: "", days: 0 };
}

/**
 * 해외 결제를 켜도 되는지 본다. 앞 여덟 항목(영어판 켜기 배포와 이니시스 해외카드 특약 승인 포함)이 모두 `확인됨` 이고
 * 확인 시각이 켜기 시각보다 앞설 때만 ready 다.
 */
export function checkOverseasSalesReadiness(items: readonly ChecklistItem[], salesAt: Date): LaunchReadiness {
  return readinessOf(REQUIRED_BEFORE_OVERSEAS_SALES, items, salesAt);
}
