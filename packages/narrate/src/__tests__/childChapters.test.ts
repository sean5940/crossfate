import { describe, expect, it } from "vitest";

import type { Locale } from "../locale";
import { pack } from "../packs";

/*
 * 대운 첫 구간이 3~12세에 걸리는 사람의 결과 화면에 어른 장면이 나오지 않는지 본다.
 * 사전 검사는 한국어 사전만 본다. 다른 언어는 번역 파일 키 검사가 모양을 맞춘다.
 */
const KO: Locale = "ko";

// 어린 구간 문장에 쓰면 안 되는 낱말이다. 앞 열한 개(월급~퇴근)는 narrate.test.ts 의
// 검사와 같고 뒤 일곱 개(직함~빚)는 이 파일에서 더했다.
const ADULT_ONLY = [
  "월급", "회의", "결혼", "상사", "경력", "몸값", "연금", "이직", "부업", "가계부", "퇴근",
  "직함", "자격", "사귈", "연애", "연봉", "투자", "빚",
];

const TEN_GODS = ["비견", "겁재", "식신", "상관", "정재", "편재", "정관", "편관", "정인", "편인"];

interface ChildLines {
  childHeadline?: string;
  childCopy?: string;
}

const STAGES = pack(KO).fortune.stages as Record<string, ChildLines>;

describe("어린 구간 문장", () => {
  it("십신 열 개 모두 사전에 어린 구간 제목과 본문이 채워져 있다", () => {
    const empty = TEN_GODS.flatMap((god) =>
      (["childHeadline", "childCopy"] as const)
        .filter((key) => !STAGES[god]?.[key]?.trim())
        .map((key) => `${god}.${key}`),
    );
    expect(empty).toEqual([]);
  });

  it("어린 구간 제목과 본문 사전에는 어른에게만 맞는 말이 없다", () => {
    const hits = TEN_GODS.flatMap((god) =>
      [STAGES[god]?.childHeadline ?? "", STAGES[god]?.childCopy ?? ""].flatMap((text) =>
        ADULT_ONLY.filter((word) => text.includes(word)).map((word) => `${god} "${word}": ${text}`),
      ),
    );
    expect(hits).toEqual([]);
  });
});
