"use client";

/**
 * 한 쪽 안의 입력 칸·결과·규칙 표가 함께 보는 계산 결과다. 생년월일은 이 탭 밖으로 나가지 않는다.
 * 같은 탭에서 넣은 적이 있으면 쪽을 옮겨도 이어서 답한다.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type JSX, type ReactNode } from "react";

import { findSinsal, type SinsalReading } from "@crossfate/engines/sinsal";

import { loadDateTools } from "@/lib/date-tools/load";
import { EMPTY_BIRTH, sinsalChart, storedSinsalBirth, type SinsalBirthDraft, type SinsalBirthError, type SinsalChart } from "@/lib/sinsal/birth";

interface Outcome {
  chart: SinsalChart;
  reading: SinsalReading;
}

interface SinsalState {
  draft: SinsalBirthDraft;
  change: (part: Partial<SinsalBirthDraft>) => void;
  outcome: Outcome | null;
  error: SinsalBirthError | "load" | null;
  pending: boolean;
  /** 사람이 눌러 답을 받은 횟수다. 답으로 화면을 옮길 때 쓴다. */
  asked: number;
  submit: () => void;
}

const SinsalContext = createContext<SinsalState | null>(null);

export function useSinsal(): SinsalState {
  const state = useContext(SinsalContext);
  if (state === null) throw new Error("SinsalProvider 밖에서 불렀다");
  return state;
}

/** `resume` 이 거짓이면 이 탭에 남은 생년월일로 칸만 채우고 답은 누를 때까지 기다린다. */
export function SinsalProvider({ resume = true, children }: { resume?: boolean; children: ReactNode }): JSX.Element {
  const [draft, setDraft] = useState(EMPTY_BIRTH);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [error, setError] = useState<SinsalState["error"]>(null);
  const [pending, setPending] = useState(false);
  const [asked, setAsked] = useState(0);

  const answer = useCallback(async (birth: SinsalBirthDraft): Promise<boolean> => {
    setPending(true);
    try {
      const result = sinsalChart(await loadDateTools(), birth, Date.now());
      setError(result.ok ? null : result.error);
      setOutcome(result.ok ? { chart: result.chart, reading: findSinsal(result.chart.pillars) } : null);
      return result.ok;
    } catch {
      setError("load");
      return false;
    } finally {
      setPending(false);
    }
  }, []);

  useEffect(() => {
    const stored = storedSinsalBirth();
    if (stored === null) return;
    // 탭 저장소는 브라우저에만 있어 붙은 뒤에 읽는다.
    const timer = setTimeout(() => {
      setDraft(stored);
      if (resume) void answer(stored);
    });
    return () => clearTimeout(timer);
  }, [answer, resume]);

  const state = useMemo<SinsalState>(
    () => ({
      draft,
      change: (part) => setDraft((before) => ({ ...before, ...part })),
      outcome,
      error,
      pending,
      asked,
      submit: () => {
        void answer(draft).then((ok) => {
          if (ok) setAsked((count) => count + 1);
        });
      },
    }),
    [answer, asked, draft, error, outcome, pending],
  );
  return <SinsalContext value={state}>{children}</SinsalContext>;
}
