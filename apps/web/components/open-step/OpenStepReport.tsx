"use client";

/**
 * 열기 전 리포트 영역 컴포넌트다 (ADR-0001 6절 `OpenStepReport`).
 *
 * 리포트 제목, 목차, 환불할 수 없다는 안내 문구, 열어보기 버튼을 위에서 아래로 그린다. 본문 문장은 그리지 않는다.
 * 안내 문구는 버튼 바로 앞 형제로 두고 본문 크기 이상의 굵은 글씨, 왼쪽 색 띠, 옅은 배경으로 눈에 띄게 한다. 확인 창과 동의 칸은 두지 않는다.
 * 버튼을 누르면 `endpoint`(기본값 `/api/open-step/open`)로 `{ product, subjectId }` 를 POST 로 한 번 보낸다.
 * 요청이 나가 있는 동안은 같은 버튼을 막고 안에 `여는 중…` 을 보인다. 화면이 다시 그려지기 전에 연달아 눌러도 요청이 하나만 나가도록 `useRef` 잠금을 함께 둔다.
 * `fetch` 가 거부되면 오프라인 문구를, 응답이 실패이거나 본문이 `{ status: "opened", sections }` 꼴이 아니면 서버 오류 문구를 버튼 바로 아래에 보인다. 어느 쪽이든 버튼은 다시 눌린다.
 * 낙관적 표시와 자동 재전송은 하지 않는다. 저장이 끝난 응답을 받은 뒤에만 `OpenedReport` 로 바꾸고 초점을 첫 섹션 제목으로 옮긴다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { useReducer, useRef, type JSX } from "react";

import type { ReportSection } from "@/server/open-step/report-content";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { OpenedReport } from "./OpenedReport";
import type { MatchPaidItemsLabels, OpenStepMessages } from "./messages";
import { openStepReducer } from "./open-step-state";
import { UX_KEY_ATTR, screenOf, uxKey, type OpenStepElement } from "./ux-key";

const DEFAULT_ENDPOINT = "/api/open-step/open";

export interface OpenStepReportProps {
  product: PremiumProduct;
  subjectId: string;
  title: string;
  toc: readonly string[];
  messages: OpenStepMessages;
  // 궁합 유료 항목의 이름표다. 구현 task 가 연 뒤 화면에 그릴 때 쓴다.
  paidItemsLabels?: MatchPaidItemsLabels;
  endpoint?: string;
}

/**
 * 안내 문구 칸의 모양이다. 글자는 16px(`text-base`)에 굵기 700(`font-bold`)이다.
 * 배경은 반투명이 아니라 금색 10%와 카드색 90%를 섞은 불투명색이다. 뒤 배경이 달라져도 글자와의 대비가 색 한 쌍으로 정해진다.
 * 글자색 `--color-text` 와 이 배경의 대비는 4.5:1 이상이어야 한다. 팔레트 토큰을 바꾸면 다시 계산한다.
 */
const NOTICE_CLASS =
  "mt-6 rounded-r-xl border-l-4 border-[var(--color-gold)] bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card))] px-4 py-3.5 text-base font-bold leading-relaxed break-keep text-[var(--color-text)]";

/** 응답이 `{ status: "opened", sections: 배열 }` 꼴이면 sections 를, 아니면 null 을 돌려준다. 본문이 JSON 이 아니어도 null 이다. */
async function readOpenedSections(response: Response): Promise<ReportSection[] | null> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "status" in body && body.status === "opened" && "sections" in body && Array.isArray(body.sections)) {
      return body.sections;
    }
  } catch {
    // 본문을 읽지 못한 것은 서버 쪽 문제라 아래에서 null 로 돌려준다.
  }
  return null;
}

export function OpenStepReport(props: OpenStepReportProps): JSX.Element {
  const [state, dispatch] = useReducer(openStepReducer, { phase: "idle" });
  const requesting = useRef(false);
  const screen = screenOf(props.product);
  const keyAttr = (element: OpenStepElement) => ({ [UX_KEY_ATTR]: uxKey(screen, element) });

  async function open() {
    if (requesting.current) return;
    requesting.current = true;
    dispatch({ type: "press" });
    try {
      let response: Response;
      try {
        response = await fetch(props.endpoint ?? DEFAULT_ENDPOINT, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ product: props.product, subjectId: props.subjectId }),
        });
      } catch {
        dispatch({ type: "network_failed" });
        return;
      }
      const sections = response.ok ? await readOpenedSections(response) : null;
      // 응답의 paidItems 읽기는 구현 task 가 채운다. 그 전에는 null 이라 기존 동작과 같다.
      dispatch(sections === null ? { type: "server_failed" } : { type: "succeeded", sections, paidItems: null });
    } finally {
      requesting.current = false;
    }
  }

  if (state.phase === "opened") {
    return <OpenedReport product={props.product} title={props.title} sections={state.sections} focusFirstSection />;
  }

  const loading = state.phase === "loading";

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
        disabled={loading}
        aria-busy={loading ? true : undefined}
        onClick={open}
        className="mt-4 flex h-14 w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
        {...keyAttr("open_button")}
      >
        {loading ? (
          <span role="status" className="inline-flex items-center gap-2" {...keyAttr("open_progress")}>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
            />
            {props.messages.opening}
          </span>
        ) : (
          props.messages.openButton
        )}
      </button>
      {state.phase === "error" || state.phase === "offline" ? (
        <p role="alert" className="mt-3 text-[14px] leading-relaxed font-semibold break-keep text-[var(--color-split)]" {...keyAttr("open_error")}>
          {state.phase === "error" ? props.messages.errorServer : props.messages.errorOffline}
        </p>
      ) : null}
    </section>
  );
}
