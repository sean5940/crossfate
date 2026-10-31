// 시그니처는 ADR-0015 6절 그대로(TASK-0a 스텁). 몸체는 TASK-11 이 채웠다.
import { parseIsoWithOffset } from "../../server/time";

export type ChecklistStatus = "확인됨" | "해당 없음" | "미확인";

export type GlobalLaunchChecklistItem =
  | "이관 적용"
  | "스위치 끈 코드 배포"
  | "검증 배포 확인"
  | "엑심베이 가맹 승인과 운영 채널 키"
  | "모델 검수"
  | "운영자 훑어봄"
  | "공통 영어 약관 운영자 확인"
  | "영어판 켜기 배포"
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
  "엑심베이 가맹 승인과 운영 채널 키",
  "모델 검수",
  "운영자 훑어봄",
  "공통 영어 약관 운영자 확인",
  "영어판 켜기 배포",
  "90일 해외 결제 건수",
];

const CHECKLIST_STATUSES: readonly ChecklistStatus[] = ["확인됨", "해당 없음", "미확인"];

/** 영어판을 켜기 전에 확인돼 있어야 하는 앞 일곱 항목이다. 뒤 두 항목(켜기 배포·90일 건수)은 켠 뒤에 채운다. */
const REQUIRED_BEFORE_LAUNCH = GLOBAL_LAUNCH_CHECKLIST_ITEMS.slice(0, 7);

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

/** 앞 일곱 항목이 모두 `확인됨` 이고 확인 시각이 켜기 시각보다 앞설 때만 ready 다. 같은 시각은 앞서지 않는다. */
export function checkLaunchReadiness(items: readonly ChecklistItem[], launchAt: Date): LaunchReadiness {
  const blocking = REQUIRED_BEFORE_LAUNCH.filter((name) => {
    const item = items.find((candidate) => candidate.name === name);
    return !(
      item !== undefined &&
      item.status === "확인됨" &&
      item.confirmedAt !== null &&
      item.confirmedAt.getTime() < launchAt.getTime()
    );
  });
  return blocking.length === 0 ? { ready: true } : { ready: false, blocking };
}
