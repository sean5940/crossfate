"use client";

import { useEffect, useState } from "react";

import { useI18n } from "@/i18n/client";

import { KR_BRAND, KR_CAPTION } from "./newyear/kr-ui";

/**
 * 계산하거나 불러오는 동안 보여주는 화면.
 *
 * 생년월일을 넣고 결과가 뜨기까지 사주를 세우고, 요일을 찾고, 별자리를
 * 보고, 숫자를 더한 뒤 한데 맞춘다. 그 사이 화면이 멈춰 있으면 눌린 건지
 * 알 수 없어 다시 누르거나 떠난다. 지금 무엇을 하는 중인지 한 줄씩 보여준다.
 *
 * 쓰는 곳
 * - 생년월일·궁합 폼을 보낸 순간(BirthForm)
 * - 결과·궁합·초대 페이지를 곧바로 열 때(loading.tsx)
 * - 유료 궁합·리포트를 여는 순간(CheckoutForm)
 *
 * 단계는 정해진 간격으로 넘어가고 마지막 단계에서 멈춘다. 되돌아가 다시
 * 돌면 실제 진행과 어긋나 보이기 때문이다. 불러오기만 하는 곳은 한 줄만
 * 두고 진행 점을 숨긴다.
 *
 * 단계 문구는 문구 사전 loading 아래에 언어별로 있다.
 */

export type LoadingVariant = "reading" | "match" | "luck" | "invite";

/** 한 단계를 보여주는 시간. 대부분 두세 단계 안에 결과가 뜬다. */
const STEP_MS = 900;

/**
 * 네 점이 가운데를 돌며 모이는 모양.
 *
 * 네 가지 풀이를 겹쳐 본다는 서비스의 성격을 옮겼다. CSS 로만 돌아서 결과를
 * 그리느라 바쁜 순간에도 끊기지 않는다. 그림 자리처럼 작은 곳에도 쓰도록
 * 크기를 받는다.
 */
export function LoadingOrbit({ size = 148 }: { size?: number }) {
  return (
    <svg viewBox="0 0 160 160" width={size} height={size} aria-hidden="true">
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
  );
}

export function LoadingScreen({
  variant = "reading",
  hint,
  uxKey,
}: {
  variant?: LoadingVariant;
  /** 넘기지 않으면 `variant` 의 안내를 쓴다. */
  hint?: string;
  /** 인수 시험이 요소를 찾는 data-ux-key 값. 넘기지 않으면 속성을 달지 않는다. */
  uxKey?: string;
}) {
  const { t } = useI18n();
  const steps = t.loading.steps[variant];
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (steps.length < 2) return;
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
      data-ux-key={uxKey}
      // 조각 안에서 그려도 이웃 조각과 내비를 덮게 `Patch` 가 이 표지를 보고 조각을 올린다.
      data-loading-cover=""
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-(--kr-bg) px-6 text-(--kr-text)"
    >
      <LoadingOrbit />

      <p key={step} className={`loading-fade mt-8 text-center ${KR_BRAND}`}>
        {steps[step]}
      </p>
      <p className={`mt-2 text-center ${KR_CAPTION} text-(--kr-text-muted)`}>
        {hint ?? t.loading.hint[variant]}
      </p>

      {steps.length > 1 && (
        <div className="mt-6 flex gap-1.5" aria-hidden="true">
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step
                  ? "w-5 bg-(--kr-text)"
                  : i < step
                    ? "w-1.5 bg-(--kr-text-muted)"
                    : "w-1.5 bg-(--kr-seam-line)"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
