// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0015 6절 그대로.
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

export function parseLaunchChecklist(markdown: string): ChecklistItem[] {
  void markdown;
  return [];
}

export type LaunchReadiness = { ready: true } | { ready: false; blocking: GlobalLaunchChecklistItem[] };

export function checkLaunchReadiness(items: readonly ChecklistItem[], launchAt: Date): LaunchReadiness {
  void items;
  void launchAt;
  return { ready: false, blocking: [] };
}
