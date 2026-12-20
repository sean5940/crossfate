"use client";

/**
 * 열기 전 표시와 열어보기 버튼이다 (ADR-0006 6절 `PreOpenBlock`).
 *
 * 목차 머리말, 목차, 단순 변심 환불 불가 안내, 누구나 열기 고지, 열어보기 버튼을 위에서 아래로 그린다. 본문 문장과 제목(`deep_title`)은 그리지 않는다. 제목은 부르는 쪽이 둔다.
 * 고지가 버튼 바로 앞 형제다. 고지 요소 이름은 상품에 따라 `anyone_opens_notice` 또는 `open_notice` 다.
 * 버튼을 누르면 `endpoint`(기본값 `/api/fortune-calendar/open`)로 `request` 를 POST 로 한 번 보낸다.
 * 요청이 나가 있는 동안은 같은 버튼을 막고 안에 진행 문구를 보인다. 화면이 다시 그려지기 전에 연달아 눌러도 요청이 하나만 나가도록 `useRef` 잠금을 함께 둔다.
 * `fetch` 가 거부되면 오프라인 문구를, 응답이 실패이거나 본문이 `{ status: "opened", body: 객체 }` 꼴이 아니면 서버 오류 문구를 버튼 바로 아래에 보인다. 어느 쪽이든 버튼은 다시 눌린다.
 * 자동 재전송은 하지 않는다. 응답을 받은 뒤에만 `onOpened` 에 응답 JSON 전체를 넘기고, 열린 뒤에는 아무것도 그리지 않는다(부모가 같은 자리를 바꾼다).
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { card } from "../ui";
import { useReducer, useRef, type JSX } from "react";

import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import type { PreOpenMessages } from "./messages";
import { periodOpenReducer } from "./period-open-state";
import { fcKeyAttr, openNoticeElement } from "./ux-key";

const DEFAULT_ENDPOINT = "/api/fortune-calendar/open";

export interface PreOpenBlockProps<B> {
  screen: "01" | "03" | "07" | "09";
  product: PeriodProduct;
  toc: readonly string[];
  messages: PreOpenMessages;
  request: { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string };
  onOpened(body: B): void;
  /** 기본값은 '/api/fortune-calendar/open' 이다. */
  endpoint?: string;
}

/** 응답 본문이 `{ status: "opened", body: 객체 }` 꼴이면 그 JSON 전체를, 아니면 null 을 돌려준다. 본문이 JSON 이 아니어도 null 이다. */
async function readOpened(response: Response): Promise<object | null> {
  try {
    const parsed: unknown = await response.json();
    if (typeof parsed === "object" && parsed !== null && "status" in parsed && parsed.status === "opened" && "body" in parsed && typeof parsed.body === "object" && parsed.body !== null) {
      return parsed;
    }
  } catch {
    // 본문을 읽지 못한 것은 서버 쪽 문제라 아래에서 null 로 돌려준다.
  }
  return null;
}

export function PreOpenBlock<B>(props: PreOpenBlockProps<B>): JSX.Element | null {
  const [state, dispatch] = useReducer(periodOpenReducer<object>, { phase: "idle" });
  const requesting = useRef(false);
  const { screen } = props;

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
          body: JSON.stringify(props.request),
        });
      } catch {
        dispatch({ type: "network_failed" });
        return;
      }
      const opened = response.ok ? await readOpened(response) : null;
      if (opened === null) {
        dispatch({ type: "server_failed" });
        return;
      }
      dispatch({ type: "succeeded", body: opened });
      // 꼴은 위에서 `{ status: "opened", body: 객체 }` 까지만 확인했다. 그 안쪽 꼴은 서버 계약이 보장해서 B 로 좁힌다.
      props.onOpened(opened as B);
    } finally {
      requesting.current = false;
    }
  }

  if (state.phase === "opened") return null;
  // 무료 열기 동안은 열기 전 차례(목차·열기 단추)를 그리지 않는다. 서버 뷰가 이미 열린 판을 준다(ADR-0069 2.8).
  if (isFreeOpen()) return null;

  const loading = state.phase === "loading";

  return (
    <>
      <h3 className="mt-8 font-display text-xl font-bold break-keep" {...fcKeyAttr(screen, "toc_heading")}>
        {props.messages.tocHeading}
      </h3>
      <ol
        className={`mt-4 list-decimal space-y-2.5 ${card} py-4 pr-5 pl-9 marker:text-[var(--color-muted)]`}
        {...fcKeyAttr(screen, "toc")}
      >
        {props.toc.map((sectionTitle, index) => (
          <li key={index} className="text-[15px] leading-relaxed break-keep" {...fcKeyAttr(screen, "toc_item")}>
            {sectionTitle}
          </li>
        ))}
      </ol>
      <p className={`mt-6 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr(screen, "pre_open_notice")}>
        {props.messages.preOpenNotice}
      </p>
      <p className={`mt-3 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr(screen, openNoticeElement(props.product))}>
        {props.messages.openNotice}
      </p>
      <button
        type="button"
        disabled={loading}
        aria-busy={loading ? true : undefined}
        onClick={open}
        className="mt-4 flex h-14 w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
        {...fcKeyAttr(screen, "open_button")}
      >
        {loading ? (
          <span role="status" className="inline-flex items-center gap-2" {...fcKeyAttr(screen, "open_progress")}>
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
        <p role="alert" className="mt-3 text-[14px] leading-relaxed font-semibold break-keep text-[var(--color-split)]" {...fcKeyAttr(screen, "open_error")}>
          {state.phase === "error" ? props.messages.errorServer : props.messages.errorOffline}
        </p>
      ) : null}
    </>
  );
}
