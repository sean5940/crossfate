// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0019 6절).
export interface StyleRule {
  id: string;
  kind: "banned_word" | "pattern";
  match: string | RegExp;
  source: string;
}

export const STYLE_RULES_KO: readonly StyleRule[] = [];

export interface StyleViolation {
  ruleId: string;
  index: number;
  matched: string;
}

export function findStyleViolations(_text: string): StyleViolation[] {
  return [];
}
