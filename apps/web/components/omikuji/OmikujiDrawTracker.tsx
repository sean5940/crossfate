"use client";

/**
 * 결과 화면이 그려질 때 방금 뽑은 결과면 뽑기 이벤트를 한 번 보낸다 (ADR-0035 6절, ADR-0042 2.3).
 * 새 발급 표시는 꺼내면서 지워지므로 개발 모드에서 효과가 두 번 돌아도 둘째는 표시가 없어 한 번만 보낸다.
 * 새로고침과 「오늘 마지막 결과 다시 보기」 는 뽑기 판 응답을 거치지 않아 표시가 없으니 보내지 않는다.
 */

import { useEffect } from "react";

import { trackEvent } from "@/lib/analytics/client";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import {
  OMIKUJI_SLIP_GRADE_VALUES,
  type OmikujiAnyGrade,
  type OmikujiDrawIndex,
  type OmikujiSlipGradeValue,
} from "@/server/omikuji/grades";

import { takeFreshDraw } from "./draw-client";

function isSlipGrade(grade: OmikujiAnyGrade): grade is OmikujiSlipGradeValue {
  return (OMIKUJI_SLIP_GRADE_VALUES as readonly string[]).includes(grade);
}

export function OmikujiDrawTracker(props: {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  grade: OmikujiAnyGrade;
  storage?: Storage;
}): null {
  const { kstDay, drawIndex, grade, storage } = props;

  useEffect(() => {
    const fresh = takeFreshDraw(kstDay, drawIndex, storage);
    if (fresh === null) return;
    // 새 발급은 늘 쪽지 열 등급이다. 옛 일곱 단계 값은 허용 표에 없어 보내지 않는다(ADR-0069 2.7).
    if (!isSlipGrade(grade)) return;
    trackEvent("omikuji_draw", {
      grade,
      draw_index: String(drawIndex) as "1" | "2" | "3",
      input: fresh.input,
      visit: fresh.visit,
      render: fresh.render,
    });
  }, [kstDay, drawIndex, grade, storage]);

  return null;
}
