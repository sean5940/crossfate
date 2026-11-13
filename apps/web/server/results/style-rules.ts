/**
 * 개인 결과 한국어 문장의 문체 규칙 표.
 *
 * `docs/conventions.md` 7번 섹션 「사용자 노출 문구 규약」 표의 133·135·137·138행에서 옮겼다.
 * 기준 커밋 0c86bf31be848bdbaca7b41913d324d991ad398d (`git log -1 --format=%H -- docs/conventions.md`).
 * 134·136행(궁합·FAQ)은 개인 결과 문장 범위 밖이라 넣지 않는다.
 */
export interface StyleRule {
  id: string;
  kind: "banned_word" | "pattern";
  match: string | RegExp;
  source: string;
}

const SURFACE_SOURCE = "docs/conventions.md 133행 개인 결과 내부 용어 금지어";
const TERM_SOURCE = "docs/conventions.md 135행 축별 서술문 전문 용어 금지어";
const AI_SOURCE = "docs/conventions.md 137행 결과 겉면 AI 투 표현 금지어";

function words(prefix: string, source: string, list: readonly string[]): StyleRule[] {
  return list.map((match, i) => ({
    id: `${prefix}-${String(i + 1).padStart(2, "0")}`,
    kind: "banned_word",
    match,
    source,
  }));
}

export const STYLE_RULES_KO: readonly StyleRule[] = [
  ...words("banned-surface", SURFACE_SOURCE, ["체계", "갈림", "일치", "축 가운데", "사주는", "수비학"]),
  ...words("banned-term", TERM_SOURCE, [
    "정재",
    "편재",
    "정관",
    "편관",
    "식신",
    "상관",
    "비견",
    "겁재",
    "정인",
    "편인",
    "타크사",
    "보리완",
    "깔라끼니",
    "웃사하",
    "몬뜨리",
  ]),
  ...words("banned-ai", AI_SOURCE, [
    "뜻입니다",
    "로 봅니다",
    "형태예요",
    "형태입니다",
    "타고났습니다",
    "유일한",
    "드문 유형",
    "이 유형",
    "최대의 적",
    "관건",
    "커리어",
    "번아웃",
    "능력치",
    "협상력",
    "다만",
  ]),
  {
    id: "pattern-comma-01",
    kind: "pattern",
    match: /(다가|는데|지만|면서|어서|아서|니까|고), /,
    source: "docs/conventions.md 138행 결과 겉면 연결어미 뒤 쉼표",
  },
];

export interface StyleViolation {
  ruleId: string;
  index: number;
  matched: string;
}

export function findStyleViolations(text: string): StyleViolation[] {
  const found: { violation: StyleViolation; order: number }[] = [];
  STYLE_RULES_KO.forEach((rule, order) => {
    if (typeof rule.match === "string") {
      for (let at = text.indexOf(rule.match); at !== -1; at = text.indexOf(rule.match, at + rule.match.length)) {
        found.push({ violation: { ruleId: rule.id, index: at, matched: rule.match }, order });
      }
      return;
    }
    const flags = rule.match.flags.includes("g") ? rule.match.flags : `${rule.match.flags}g`;
    for (const m of text.matchAll(new RegExp(rule.match.source, flags))) {
      found.push({ violation: { ruleId: rule.id, index: m.index, matched: m[0] }, order });
    }
  });
  found.sort((a, b) => a.violation.index - b.violation.index || a.order - b.order);
  return found.map((f) => f.violation);
}
