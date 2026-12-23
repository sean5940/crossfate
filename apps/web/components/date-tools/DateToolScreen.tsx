"use client";

// 만세력·오늘의 일진·택일이 함께 쓰는 화면 틀(ADR-0081 6절). 아직 자리만 있어 빈 폼만 그린다.
import type { JSX } from "react";

import type { DateTool } from "@/lib/date-tools/entries";
import { loadDateTools } from "@/lib/date-tools/load";

export type DateToolStatus = "input" | "loading" | "input_error" | "failed" | "offline" | "result";

export function DateToolScreen({ tool }: { tool: DateTool }): JSX.Element {
  const status: DateToolStatus = "input";
  return (
    <form
      data-date-tool={tool}
      data-status={status}
      onSubmit={(event) => {
        event.preventDefault();
        // 계산 묶음은 제출할 때 처음 받는다. 실패 화면이 아직 없어 오류는 삼킨다.
        loadDateTools().catch(() => undefined);
      }}
    />
  );
}
