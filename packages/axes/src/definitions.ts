/**
 * 19소축 정의와 발언권.
 *
 * 발언권 매트릭스는 설계 스펙(2026-09-06, 시점 박제) 5.3절에서 출발했고 지금은
 * 아래 AXES 의 participants 가 기준이다. 서양 점성술은 시기
 * 축에서 빠지는데, 태양·달·상승궁만으로는 시점을 말할 수 없기 때문이다.
 * 수비학은 갈등 대응과 압박 내성에서 빠진다. 수 하나로 그 둘을 가르면
 * 근거 없이 지어내는 셈이 된다.
 */

import type { AxisDef, AxisId, Domain } from "./types";

// 이 배열이 막대와 영역 풀이 순서를 정한다. 재물은 애정·직업 뒤에 둔다.
// 결과 화면·유형 페이지·유료 인생 흐름 카드는 순서 목록을 따로 들고 있어 함께 고친다(ADR-0005).
// 아이디 글자(A~E)는 설계 문서의 이름이라 순서와 맞지 않아도 바꾸지 않는다.
export const DOMAINS: Domain[] = [
  { id: "A", label: "성향", blurb: "타고난 기질이 어느 쪽으로 기울어 있는가" },
  { id: "C", label: "관계", blurb: "사람과 어떤 거리에서 편안한가" },
  { id: "D", label: "일", blurb: "어떤 자리에서 실력이 제값을 받는가" },
  { id: "B", label: "재물", blurb: "돈이 어떻게 들어오고 어떻게 남는가" },
  { id: "E", label: "시기", blurb: "인생의 힘이 어느 구간에 실려 있는가" },
];

const ALL = ["saju", "thai", "western", "numerology"] as const;
const NO_NUMEROLOGY = ["saju", "thai", "western"] as const;
const NO_WESTERN = ["saju", "thai", "numerology"] as const;

export const AXES: AxisDef[] = [
  // A. 성향 — 네 체계가 모두 말할 수 있다.
  { id: "A1", domain: "A", label: "에너지 방향", negative: "축적", positive: "발산", participants: [...ALL] },
  { id: "A2", domain: "A", label: "행동 시점", negative: "대응", positive: "선제", participants: [...ALL] },
  { id: "A3", domain: "A", label: "변화 태도", negative: "정착", positive: "이동", participants: [...ALL] },
  { id: "A4", domain: "A", label: "감정 표현", negative: "내재", positive: "직설", participants: [...ALL] },

  // B. 재물 — 시기만 서양이 빠진다.
  { id: "B1", domain: "B", label: "획득 경로", negative: "고정 수입", positive: "변동 수입", participants: [...ALL] },
  { id: "B2", domain: "B", label: "축적 성향", negative: "모으는 힘", positive: "순환시키는 힘", participants: [...ALL] },
  { id: "B3", domain: "B", label: "위험 감수", negative: "보수", positive: "공격", participants: [...ALL] },
  { id: "B4", domain: "B", label: "재물 시기", negative: "조기형", positive: "만기형", participants: [...NO_WESTERN] },

  // C. 관계 — 갈등 대응에서 수비학이 빠진다.
  { id: "C1", domain: "C", label: "몰입 속도", negative: "완만", positive: "급속", participants: [...ALL] },
  { id: "C2", domain: "C", label: "갈등 대응", negative: "회피", positive: "직면", participants: [...NO_NUMEROLOGY] },
  { id: "C3", domain: "C", label: "지속 패턴", negative: "장기 안정", positive: "강렬 단기", participants: [...ALL] },
  { id: "C4", domain: "C", label: "필요 거리", negative: "밀착", positive: "독립", participants: [...ALL] },

  // D. 일 — 압박 내성에서 수비학이 빠진다.
  { id: "D1", domain: "D", label: "소속 형태", negative: "조직", positive: "독립", participants: [...ALL] },
  { id: "D2", domain: "D", label: "성장 방식", negative: "심화", positive: "확장", participants: [...ALL] },
  { id: "D3", domain: "D", label: "인정 경로", negative: "실적", positive: "평판", participants: [...ALL] },
  { id: "D4", domain: "D", label: "압박 내성", negative: "저압에 강함", positive: "고압에 강함", participants: [...NO_NUMEROLOGY] },

  // E. 시기 — 서양 점성술은 전부 빠진다.
  // E2·E3 는 체계 교차가 아니라 출생 입력만 읽는 시기 판정(timing/judge.ts)이 정한다. 그래서 참여 체계가 없다.
  { id: "E1", domain: "E", label: "인생 곡선", negative: "조기형", positive: "만기형", participants: [...NO_WESTERN] },
  { id: "E2", domain: "E", label: "피는 때", negative: "늦게 핌", positive: "일찍 핌", participants: [] },
  { id: "E3", domain: "E", label: "피는 모양", negative: "일찍 다진 것을 지킴", positive: "갈수록 넓어짐", participants: [] },
];

export const AXIS_BY_ID: Record<AxisId, AxisDef> = Object.fromEntries(
  AXES.map((a) => [a.id, a]),
) as Record<AxisId, AxisDef>;

export function axesOfDomain(domain: string): AxisDef[] {
  return AXES.filter((a) => a.domain === domain);
}

/**
 * 규칙 개수. 설계 스펙(2026-09-06)이 약속한 70개에서 출발했고 지금은
 * AXES 의 participants 합이 기준이다. E2·E3 규칙 여섯이 빠져 64개다. 테스트가 이 값을 검산한다.
 */
export const EXPECTED_RULE_COUNT = AXES.reduce(
  (sum, a) => sum + a.participants.length,
  0,
);
