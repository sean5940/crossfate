"use client";

import { useEffect, useState } from "react";

/**
 * 계산 중 화면.
 *
 * 생년월일을 넣고 결과가 뜨기까지 사주를 세우고, 요일을 찾고, 별자리를
 * 보고, 숫자를 더한 뒤 한데 맞춘다. 그 사이 화면이 멈춰 있으면 눌린 건지
 * 알 수 없어 다시 누르거나 떠난다. 지금 무엇을 하는 중인지 한 줄씩 보여준다.
 *
 * 폼을 보낸 순간(BirthForm)과 결과 페이지를 곧바로 열 때(loading.tsx)
 * 똑같이 쓴다.
 *
 * 단계는 정해진 간격으로 넘어가고 마지막 단계에서 멈춘다. 되돌아가 다시
 * 돌면 실제 진행과 어긋나 보이기 때문이다.
 */

const STEPS = {
  reading: [
    "생년월일로 사주를 세우는 중",
    "태어난 요일을 찾는 중",
    "그날 하늘의 별자리를 보는 중",
    "생일 숫자를 더하는 중",
    "네 가지 풀이를 맞춰 보는 중",
  ],
  match: [
    "두 사람의 사주를 세우는 중",
    "태어난 요일끼리 맞춰 보는 중",
    "두 사람의 별자리를 겹쳐 보는 중",
    "생일 숫자가 어울리는지 보는 중",
    "궁합 점수를 내는 중",
  ],
} as const;

const HINT = {
  reading: "곧 결과가 나와요",
  match: "곧 궁합이 나와요",
} as const;

/** 한 단계를 보여주는 시간. 대부분 두세 단계 안에 결과가 뜬다. */
const STEP_MS = 900;

export function LoadingScreen({
  variant = "reading",
}: {
  variant?: keyof typeof STEPS;
}) {
  const steps = STEPS[variant];
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => Math.min(s + 1, steps.length - 1));
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [steps.length]);

  // 뒤 화면이 스크롤되지 않게 막는다. 사라지면 되돌린다.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--color-ink)]/95 px-6 backdrop-blur-sm"
    >
      <svg viewBox="0 0 160 160" width={148} height={148} aria-hidden="true">
        <circle
          className="loading-part loading-spin"
          cx="80"
          cy="80"
          r="70"
          fill="none"
          stroke="var(--color-line)"
          strokeWidth="1.5"
          strokeDasharray="2 7"
        />
        <circle
          className="loading-part loading-spin-back"
          cx="80"
          cy="80"
          r="46"
          fill="none"
          stroke="var(--color-gold)"
          strokeOpacity="0.28"
          strokeDasharray="14 10"
        />
        {/* 네 가지 풀이를 뜻하는 점 넷. 가운데를 돌며 모인다. */}
        <g className="loading-part loading-orbit">
          <circle cx="80" cy="34" r="5" fill="var(--color-gold)" />
          <circle cx="126" cy="80" r="5" fill="var(--color-gold-soft)" />
          <circle cx="80" cy="126" r="5" fill="var(--color-consensus)" fillOpacity="0.85" />
          <circle cx="34" cy="80" r="5" fill="var(--color-split)" fillOpacity="0.8" />
        </g>
        <circle
          className="loading-part loading-ripple"
          cx="80"
          cy="80"
          r="16"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="1.5"
        />
        <circle
          className="loading-part loading-core"
          cx="80"
          cy="80"
          r="16"
          fill="var(--color-gold)"
        />
      </svg>

      <p
        key={step}
        className="loading-fade mt-8 text-center font-display text-lg text-[var(--color-gold-soft)]"
      >
        {steps[step]}
      </p>
      <p className="mt-2 text-[13px] text-[var(--color-muted)]">{HINT[variant]}</p>

      <div className="mt-6 flex gap-1.5" aria-hidden="true">
        {steps.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === step
                ? "w-5 bg-[var(--color-gold)]"
                : i < step
                  ? "w-1.5 bg-[var(--color-gold)]/50"
                  : "w-1.5 bg-[var(--color-line)]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
