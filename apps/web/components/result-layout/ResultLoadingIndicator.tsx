"use client";

/**
 * 결과 페이지를 불러오는 동안 보여주는 표시다 (ADR-0016 3절).
 * 진행 문구와 회색 자리표시만 그린다. 유형 이름·그림·성격 설명은 결과가 도착하기 전이라 담지 않는다.
 * 로캘은 `useParams()` 에서 읽고 읽지 못하면 한국어 문구다.
 * 결과 Key(`01.loading_indicator`)는 `role="status"` 요소에 단다. 인수 시험이 Key 요소의 `role` 과 글을 함께 보기 때문이다.
 * 바깥 요소에는 global-launch 의 첫 로딩 Key(`02.page_loading`)를 단다. 이 표시가 그 에픽이 Key 를 달던 `LoadingScreen` 을 대신하기 때문이다.
 */
import { useParams } from "next/navigation";
import type { JSX } from "react";

import { uxKeyGL } from "@/components/global-launch/ux-key";
import { LoadingOrbit } from "@/components/LoadingScreen";

import { getResultLayoutMessagesForParam } from "./messages";
import type { ResultLayoutMessages } from "./messages";
import { resultUxKey } from "./ux-key";

export interface ResultLoadingIndicatorProps {
  messages?: ResultLayoutMessages;
}

const PULSE = "animate-pulse motion-reduce:animate-none";

export function ResultLoadingIndicator({ messages }: ResultLoadingIndicatorProps): JSX.Element {
  const params = useParams<{ locale?: string | string[] }>();
  const text = messages ?? getResultLayoutMessagesForParam(params?.locale);

  return (
    <div data-ux-key={uxKeyGL("02", "page_loading")} className="flex flex-col gap-6 px-5 py-8">
      <div role="status" data-ux-key={resultUxKey("01", "loading_indicator")} className="flex flex-col items-center gap-3">
        <LoadingOrbit size={32} />
        <p className="text-center text-[var(--color-muted)]">{text.loading}</p>
      </div>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className={`h-28 rounded-2xl bg-[var(--color-card)] ${PULSE}`} />
        <div className={`h-24 rounded-2xl border border-[var(--color-line)] ${PULSE}`} />
        <div className="divide-y divide-[var(--color-line)]">
          {[0, 1, 2].map((index) => (
            <div key={index} className={`h-12 ${PULSE}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
