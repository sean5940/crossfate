/**
 * 한국어 유형 페이지 다섯 절의 게이트 시험(ADR-0053 2.1·6절). 영어 판(`(en)`)과 두 로캘을 합친 판은 영어 문장을 쓰는 task 가 더한다.
 */
import { describe, expect, it } from "vitest";

import { TYPE_PAGE_FIXES, typePageFixTargets, typePageOverlaps } from "../type-page-fixes";

/** `TYPE_PAGE_FIXES.ko` 에 든 위치를 `유형 키|절|자리` 꼴로 낸다. */
function writtenPositions(): string[] {
  const positions: string[] = [];
  for (const [typeKey, sections] of Object.entries(TYPE_PAGE_FIXES.ko)) {
    for (const [section, slots] of Object.entries(sections ?? {})) {
      for (const index of Object.keys(slots ?? {})) positions.push(`${typeKey}|${section}|${index}`);
    }
  }
  return positions.sort();
}

describe("한국어 유형 페이지 다섯 절 게이트", () => {
  it("type page fixes match overlaps (ko)", () => {
    const targets = typePageFixTargets("ko").map((target) => `${target.typeKey}|${target.section}|${target.index}`).sort();

    // 위치가 하나도 없으면 빈 목록끼리 같아 거짓 통과한다. TASK-0a 확인 1 이 센 값이다.
    expect(targets).toHaveLength(1050);
    expect(writtenPositions()).toEqual(targets);
  });

  it("type page sentences do not overlap (ko)", () => {
    const overlaps = typePageOverlaps().filter((overlap) => overlap.locale === "ko");

    expect(
      overlaps.slice(0, 10).map((overlap) => `${overlap.kind} ${JSON.stringify(overlap.a)} / ${JSON.stringify(overlap.b)}: ${overlap.text}`),
      `겹침 ${overlaps.length}건(앞 열)`,
    ).toEqual([]);
  });

  it("새 문장 기록을 비우면 같은 검사가 겹침을 낸다", () => {
    // 위 시험이 검사 자체가 비어서 통과하는 것이 아님을 보인다.
    expect(typePageOverlaps({ fixes: { ko: {}, en: TYPE_PAGE_FIXES.en } }).filter((overlap) => overlap.locale === "ko").length).toBeGreaterThan(0);
  });
});
