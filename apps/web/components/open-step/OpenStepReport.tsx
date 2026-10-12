"use client";

/**
 * 열기 전 리포트 영역 컴포넌트다 (ADR-0001 6절 `OpenStepReport`).
 *
 * 리포트 제목, 목차, 환불할 수 없다는 안내 문구, 열어보기 버튼을 위에서 아래로 그린다. 본문 문장은 그리지 않는다.
 * 안내 문구는 버튼 바로 앞 형제로 두고 본문 크기 이상의 굵은 글씨, 왼쪽 색 띠, 옅은 배경으로 눈에 띄게 한다. 확인 창과 동의 칸은 두지 않는다.
 * 열어보기 버튼을 눌렀을 때의 동작은 아직 없다. `endpoint`(기본값 `/api/open-step/open`)로 POST 하는 동작은 따로 더한다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { JSX } from "react";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { OpenStepMessages } from "./messages";
import { UX_KEY_ATTR, screenOf, uxKey, type OpenStepElement } from "./ux-key";

export interface OpenStepReportProps {
  product: PremiumProduct;
  subjectId: string;
  title: string;
  toc: readonly string[];
  messages: OpenStepMessages;
  endpoint?: string;
}

/**
 * 안내 문구 칸의 모양이다. 글자는 16px(`text-base`)에 굵기 700(`font-bold`)이다.
 * 배경은 반투명이 아니라 금색 10%와 카드색 90%를 섞은 불투명색이다. 뒤 배경이 달라져도 글자와의 대비가 색 한 쌍으로 정해진다.
 * 글자색 `--color-text` 와 이 배경의 대비는 4.5:1 이상이어야 한다. 팔레트 토큰을 바꾸면 다시 계산한다.
 */
const NOTICE_CLASS =
  "mt-6 rounded-r-xl border-l-4 border-[var(--color-gold)] bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card))] px-4 py-3.5 text-base font-bold leading-relaxed break-keep text-[var(--color-text)]";

export function OpenStepReport(props: OpenStepReportProps): JSX.Element {
  const screen = screenOf(props.product);
  const keyAttr = (element: OpenStepElement) => ({ [UX_KEY_ATTR]: uxKey(screen, element) });

  return (
    <section className="mt-12" {...keyAttr("report_area")}>
      <h2 className="font-display text-2xl font-bold break-keep" {...keyAttr("report_title")}>
        {props.title}
      </h2>
      <h3 className="mt-8 font-display text-xl font-bold break-keep" {...keyAttr("toc_heading")}>
        {props.messages.tocHeading}
      </h3>
      <ol
        className="mt-4 list-decimal space-y-2.5 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] py-4 pr-5 pl-9 marker:text-[var(--color-muted)]"
        {...keyAttr("toc")}
      >
        {props.toc.map((sectionTitle, index) => (
          <li key={index} className="text-[15px] leading-relaxed break-keep" {...keyAttr("toc_item")}>
            {sectionTitle}
          </li>
        ))}
      </ol>
      <p className={NOTICE_CLASS} {...keyAttr("pre_open_notice")}>
        {props.messages.notice}
      </p>
      <button
        type="button"
        className="mt-4 flex h-14 w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
        {...keyAttr("open_button")}
      >
        {props.messages.openButton}
      </button>
    </section>
  );
}
