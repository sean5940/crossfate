/**
 * 루트 AGENTS.md 의 배포 규칙 문장 (ADR-0043 2.8, 2026-11-26 운영 승인 관문에 맞춰 고침).
 *
 * 관문 근거는 2026-11-24 사용자 승인 설계 5절(「운영에 이미 판이 있는 프로젝트만 승인을 받는다」)이고
 * 하네스 계약은 `~/.ai-config/references/sdlc/release.md` 9절이다.
 */

export const AGENTS_RULES_DECIDED_ON = "2026-11-26";

/**
 * AGENTS.md 에서 지운 문장이라 다시 나타나면 안 된다.
 * 첫째는 2026-09-25 사용자 결정 문장이다. 둘째는 관문 앞 2026-11-18 결정의 첫 문장이다. 관문을 켜도 승인 없이 오른다고 읽힌다.
 */
export const AGENTS_RETIRED_RULES: readonly string[] = [
  "운영 배포(`cf:deploy`)와 운영 D1 반영(`d1:remote`)은 사용자 승인을 받은 뒤에 에이전트가 실행한다. 승인 없이 실행하지 않는다(2026-09-25 사용자 결정).",
  "release.json target 이 cloudflare-workers 인 에픽은 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포를 잇는다.",
];

/** 2026-09-25 사용자 결정 문장이다. 옛 인수 시험(TC-auto-deploy-s6-008)이 이 이름으로 읽는다. */
export const AGENTS_RETIRED_RULE: string = AGENTS_RETIRED_RULES[0] ?? "";

export const AGENTS_RELEASE_RULES: readonly string[] = [
  "운영 승인 관문(release.promote_gate)을 켠 동안에는 사람이 승인한 뒤에 하네스 프로젝트 실행이 운영 D1 이관과 운영 배포를 잇는다. 에픽 S6 는 스스로 배포하지 않는다.",
  "관문을 켠 동안에는 release:run·cf:deploy·opennextjs-cloudflare deploy 를 손이나 감시 세션이 직접 돌리지 않는다. 사람 승인을 건너뛰고 운영에 올라가기 때문이다.",
  "관문을 끈 동안에는 release.json target 이 cloudflare-workers 인 에픽을 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포로 잇는다.",
  "S6 와 프로젝트 실행 밖에서 손으로 도는 d1:remote 는 사용자 승인 뒤에만 한다. 관문을 끈 동안의 손 cf:deploy 도 같다.",
  "관문을 켠 뒤에도 새로 여는 에픽의 release.json 은 target 을 cloudflare-workers 로 적고 이관이 있으면 db_migrations 에 적는다.",
  "조기 중단 때는 release.json target 을 none 으로 돌려 사용자 승인 배포로 돌아간다.",
];

function fold(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 공백을 접어 견준다. */
export function checkAgentsRules(text: string): {
  retiredPresent: boolean;
  datePresent: boolean;
  missingRules: number[];
} {
  const flat = fold(text);
  const missingRules: number[] = [];
  AGENTS_RELEASE_RULES.forEach((rule, index) => {
    if (!flat.includes(fold(rule))) missingRules.push(index);
  });
  return {
    retiredPresent: AGENTS_RETIRED_RULES.some((rule) => flat.includes(fold(rule))),
    datePresent: flat.includes(AGENTS_RULES_DECIDED_ON),
    missingRules,
  };
}
