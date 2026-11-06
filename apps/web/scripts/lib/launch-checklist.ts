// 시그니처는 ADR-0015 6절 그대로다.
import type { KstDayWindow } from "../../server/purchases/count-by-channel";
import { parseIsoWithOffset } from "../../server/time";

export type ChecklistStatus = "확인됨" | "해당 없음" | "미확인";

/**
 * 엑심베이 결제를 여는 배포 체크리스트의 열 항목이다. `영어판 켜기 배포` 는 2026-11-01 에 이미 한 일의 기록이라 문턱이 아니다.
 */
export type GlobalLaunchChecklistItem =
  | "영어판 켜기 배포"
  | "이관 적용"
  | "판매 스위치 끈 코드 배포"
  | "검증 배포 확인"
  | "엑심베이 가맹 승인과 운영 채널 키"
  | "모델 검수"
  | "운영자 훑어봄"
  | "공통 영어 약관 운영자 확인"
  | "엑심베이 결제 열기"
  | "90일 해외 결제 건수";

export interface ChecklistItem {
  name: GlobalLaunchChecklistItem;
  status: ChecklistStatus;
  confirmedAt: Date | null;
  evidence: string;
}

export const GLOBAL_LAUNCH_CHECKLIST_ITEMS: readonly GlobalLaunchChecklistItem[] = [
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
];

/** 엑심베이 결제를 열기 전에 확인돼 있어야 하는 일곱 항목이다. `영어판 켜기 배포` 는 지난 기록이라 들지 않는다. */
export const EXIMBAY_OPEN_PREREQUISITES: readonly GlobalLaunchChecklistItem[] = [
  "이관 적용",
  "판매 스위치 끈 코드 배포",
  "검증 배포 확인",
  "엑심베이 가맹 승인과 운영 채널 키",
  "모델 검수",
  "운영자 훑어봄",
  "공통 영어 약관 운영자 확인",
];

const CHECKLIST_STATUSES: readonly ChecklistStatus[] = ["확인됨", "해당 없음", "미확인"];

/** 앞 판 체크리스트가 쓰던 항목 이름이다. 읽을 때 지금 이름으로 바꾼다. */
const LEGACY_ITEM_NAMES: Readonly<Record<string, GlobalLaunchChecklistItem>> = {
  "스위치 끈 코드 배포": "판매 스위치 끈 코드 배포",
};

function splitRow(line: string): string[] {
  const cells = line.split("|").map((cell) => cell.trim());
  // 줄 앞뒤의 `|` 가 만든 빈 칸 둘을 버린다.
  return cells.slice(1, line.trimEnd().endsWith("|") ? -1 : undefined);
}

/**
 * `| 항목 | 상태 | 확인 시각 | 근거 |` 표를 읽는다. 첫 칸이 항목 이름인 줄만 쓰고 같은 이름이 여럿이면 첫 줄을 취한다.
 * 앞 판 이름 `스위치 끈 코드 배포` 는 `판매 스위치 끈 코드 배포` 로 바꿔 읽는다. 지금 이름 행이 있으면 앞 판 이름 행은 버린다.
 * 앞 판 이름 행이 위에 있어도 그 옛 확인 시각이 새 행을 덮어 문턱을 열면 안 되기 때문이다.
 * 근거 칸에는 `|` 를 쓰지 않는다. 쓰면 칸이 밀려 넷째 칸 이후를 다시 이어 붙인다.
 */
export function parseLaunchChecklist(markdown: string): ChecklistItem[] {
  const rowsByName = new Map<string, string[]>();
  const legacyRowsByName = new Map<string, string[]>();
  for (const line of markdown.split("\n")) {
    if (!line.trimStart().startsWith("|")) continue;
    const cells = splitRow(line.trim());
    const rawName = cells[0] ?? "";
    const legacyName = LEGACY_ITEM_NAMES[rawName];
    const name = legacyName ?? rawName;
    if (!(GLOBAL_LAUNCH_CHECKLIST_ITEMS as readonly string[]).includes(name)) continue;
    const target = legacyName === undefined ? rowsByName : legacyRowsByName;
    if (target.has(name)) continue;
    if (cells.length < 4) throw new Error(`체크리스트 행의 칸이 넷 미만이다: ${name}`);
    target.set(name, cells);
  }
  for (const [name, cells] of legacyRowsByName) {
    if (!rowsByName.has(name)) rowsByName.set(name, cells);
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

/**
 * 엑심베이 결제를 열어도 되는지 본다. `EXIMBAY_OPEN_PREREQUISITES` 일곱 항목이 모두 `확인됨` 이고 확인 시각이
 * 둘째 인자 시각보다 앞설 때만 ready 다. 같은 시각은 앞서지 않는다. 막는 항목은 상수 순서로 낸다.
 */
export function checkLaunchReadiness(items: readonly ChecklistItem[], eximbayOpenedAt: Date): LaunchReadiness {
  const blocking = EXIMBAY_OPEN_PREREQUISITES.filter((name) => {
    const item = items.find((candidate) => candidate.name === name);
    return !(
      item !== undefined &&
      item.status === "확인됨" &&
      item.confirmedAt !== null &&
      item.confirmedAt.getTime() < eximbayOpenedAt.getTime()
    );
  });
  return blocking.length === 0 ? { ready: true } : { ready: false, blocking };
}

/** `엑심베이 결제 열기` 항목이 `확인됨` 이고 확인 시각이 있으면 그 시각을, 아니면 null 을 낸다. */
export function eximbayOpenedAtOf(items: readonly ChecklistItem[]): Date | null {
  const item = items.find((candidate) => candidate.name === "엑심베이 결제 열기");
  return item !== undefined && item.status === "확인됨" ? item.confirmedAt : null;
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * 엑심베이를 연 날부터 센 90일 구간이다. 첫날은 연 순간의 KST(+09:00 고정) 날짜이고 실행기 시간대를 읽지 않는다.
 */
export function ninetyDayWindowOf(eximbayOpenedAt: Date): KstDayWindow {
  return { firstDay: new Date(eximbayOpenedAt.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10), days: 90 };
}
