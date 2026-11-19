/**
 * 흉 풀이 끝맺음 기준을 필수 게이트(비인수 시험)에서도 지킨다 (ADR-0044 2.5·2.6, TC-omikuji-draw-i4-005·006).
 */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";

import { HYUNG_GRADES } from "../grades";
import { omikujiPreviewPath } from "../paths";
import { HYUNG_CLOSING_CLEAR_MAX, HYUNG_CLOSING_MAX_SAME, HYUNG_POOL_FLOOR, hyungClosingViolations, lastWordOf } from "../verses";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));

describe("lastWordOf", () => {
  it("마지막 문장의 마지막 어절을 낸다", () => {
    expect(lastWordOf("오늘은 쉬어 가요. 구름은 내일이면 걷혀요.")).toBe("걷혀요");
  });

  it("문장은 . ! ? … 뒤 공백으로 나눈다", () => {
    expect(lastWordOf("첫 문장이에요! 둘째 문장이에요? 셋째 마무리예요…")).toBe("마무리예요");
  });

  it("끝 문장부호와 따옴표를 뗀다", () => {
    expect(lastWordOf("이미 충분히 잘하고 있어요!")).toBe("있어요");
    expect(lastWordOf("그래도 괜찮아요.\"")).toBe("괜찮아요");
    expect(lastWordOf("잠깐 쉬어요.’")).toBe("쉬어요");
  });

  it("빈 글은 빈 문자열이다", () => {
    expect(lastWordOf("")).toBe("");
  });
});

describe("hyungClosingViolations", () => {
  it("omikuji hyung closings vary", () => {
    expect(hyungClosingViolations()).toEqual([]);
  });

  it("같은 마지막 어절이 기준을 넘으면 위반을 낸다", () => {
    const same = HYUNG_CLOSING_MAX_SAME + 1;
    const pool = {
      ...OMIKUJI_VERSES_KO,
      sohyung: OMIKUJI_VERSES_KO.sohyung.map((verse, index) =>
        index < same ? { ...verse, reading: "오늘은 천천히 걸어요. 구름은 곧 지나가요." } : verse,
      ),
    };
    expect(hyungClosingViolations(pool).length).toBeGreaterThanOrEqual(1);
  });

  it("걷혀요가 기준을 넘으면 위반을 낸다", () => {
    const pool = {
      ...OMIKUJI_VERSES_KO,
      sohyung: OMIKUJI_VERSES_KO.sohyung.map((verse, index) =>
        index <= HYUNG_CLOSING_CLEAR_MAX ? { ...verse, reading: `오늘은 쉬어 가요. 구름은 ${index}번 걷혀요.` } : verse,
      ),
    };
    // 어절이 서로 달라도(`걷혀요` 로 같다) 위반이다.
    expect(hyungClosingViolations(pool).some((line) => line.includes("걷혀요"))).toBe(true);
  });
});

describe("omikuji hyung pool keeps size", () => {
  for (const grade of HYUNG_GRADES) {
    it(`${grade} 편수가 고치기 전 이상이다`, () => {
      const drawable = OMIKUJI_VERSES_KO[grade].filter((verse) => verse.retired !== true).length;
      expect(drawable).toBeGreaterThanOrEqual(HYUNG_POOL_FLOOR[grade as keyof typeof HYUNG_POOL_FLOOR]);
    });
  }
});

describe("omikuji preview paths have files", () => {
  it("모든 (단계, 문구 번호) 의 미리보기 그림 파일이 public 에 있다", () => {
    const missing: string[] = [];
    for (const [grade, verses] of Object.entries(OMIKUJI_VERSES_KO)) {
      for (const verse of verses) {
        const path = omikujiPreviewPath(grade as keyof typeof OMIKUJI_VERSES_KO, verse.no);
        if (!existsSync(`${PUBLIC_DIR}${path}`)) missing.push(`${grade}#${verse.no} ${path}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
