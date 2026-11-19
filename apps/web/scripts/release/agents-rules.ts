/**
 * 루트 AGENTS.md 의 배포 규칙 문장 (ADR-0043 2.8). 상수 셋은 실제 값이고 `checkAgentsRules` 는 스텁이다.
 * 본문과 AGENTS.md 고치기는 TASK-1 이 맡는다.
 */

export const AGENTS_RULES_DECIDED_ON = "2026-11-18";

/** 2026-09-25 사용자 결정 문장이다. AGENTS.md 「배포」 절 117행에서 글자 그대로 옮겼다. TASK-1 이 AGENTS.md 에서 지운다. */
export const AGENTS_RETIRED_RULE =
  "운영 배포(`cf:deploy`)와 운영 D1 반영(`d1:remote`)은 사용자 승인을 받은 뒤에 에이전트가 실행한다. 승인 없이 실행하지 않는다(2026-09-25 사용자 결정).";

export const AGENTS_RELEASE_RULES: readonly [string, string, string, string] = [
  "release.json target 이 cloudflare-workers 인 에픽은 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포를 잇는다.",
  "S6 밖에서 손으로 도는 cf:deploy·d1:remote 는 사용자 승인 뒤에만 한다.",
  "새로 여는 에픽의 release.json 은 target 을 cloudflare-workers 로 적고 이관이 있으면 db_migrations 에 적는다.",
  "조기 중단 때는 release.json target 을 none 으로 돌려 사용자 승인 배포로 돌아간다.",
];

/** 공백을 접어 견준다. 스텁은 모두 없다고 답한다. */
export function checkAgentsRules(_text: string): {
  retiredPresent: boolean;
  datePresent: boolean;
  missingRules: number[];
} {
  return { retiredPresent: false, datePresent: false, missingRules: [0, 1, 2, 3] };
}
