"use client";

/**
 * 열기 전 리포트 영역 컴포넌트다 (ADR-0001 6절 `OpenStepReport`).
 *
 * 리포트 제목과 목차와 단순 변심 환불 불가 안내 문구와 누구나 열기 고지와 열어보기 버튼을 위에서 아래로 그린다. 본문 문장은 그리지 않는다.
 * 안내 문구와 고지는 서로 다른 요소다. 고지가 버튼 바로 앞 형제다. 둘 다 `NOTICE_BOX_CLASS` 로 본문 크기 이상의 굵은 글씨와 위아래 솔기 선을 쓴다. 확인 창과 동의 칸은 두지 않는다.
 * 버튼을 누르면 `endpoint`(기본값 `/api/open-step/open`)로 `{ product, subjectId }`(`locale` prop 이 있으면 `locale` 도) 를 POST 로 한 번 보낸다.
 * 요청이 나가 있는 동안은 같은 버튼을 막고 안에 `여는 중…` 을 보인다. 화면이 다시 그려지기 전에 연달아 눌러도 요청이 하나만 나가도록 `useRef` 잠금을 함께 둔다.
 * `fetch` 가 거부되면 오프라인 문구를, 응답이 실패이거나 본문이 `{ status: "opened", sections }` 꼴이 아니면 서버 오류 문구를 버튼 바로 아래에 보인다. 어느 쪽이든 버튼은 다시 눌린다.
 * 낙관적 표시와 자동 재전송은 하지 않는다. 저장이 끝난 응답을 받은 뒤에만 `OpenedReport` 로 바꾸고 초점을 첫 섹션 제목으로 옮긴다.
 * 응답에 궁합 유료 항목(`paidItems`)이 있으면 `MatchPaidItemsView` 를 `OpenedReport` 바로 앞에 같은 렌더로 그린다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { useReducer, useRef, type JSX } from "react";

import { ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_BRAND, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { patchClass } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";
import type { MatchPaidItems, ReportSection } from "@/server/open-step/report-content";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { MatchPaidItemsView } from "./MatchPaidItemsView";
import { OpenedReport } from "./OpenedReport";
import type { MatchPaidItemsLabels, OpenStepMessages } from "./messages";
import { NOTICE_BOX_CLASS } from "./notice-style";
import { openStepReducer } from "./open-step-state";
import { UX_KEY_ATTR, screenOf, uxKey, type OpenStepElement } from "./ux-key";

const DEFAULT_ENDPOINT = "/api/open-step/open";

export interface OpenStepReportProps {
  product: PremiumProduct;
  subjectId: string;
  title: string;
  toc: readonly string[];
  messages: OpenStepMessages;
  // 궁합 유료 항목의 이름표다. 응답에 항목이 있어도 이름표가 없으면 그리지 않는다.
  paidItemsLabels?: MatchPaidItemsLabels;
  endpoint?: string;
  // 있을 때만 요청 본문에 싣는다. 서버는 없으면 ko 로 읽는다.
  locale?: AppLocale;
}

/** 궁합 유료 항목 꼴인지 본다. 점수는 숫자, 카드는 `strength`·`friction` 과 문장, 조언은 문자열이어야 한다. */
function isMatchPaidItems(value: object): value is MatchPaidItems {
  return (
    "score" in value &&
    typeof value.score === "number" &&
    "cards" in value &&
    Array.isArray(value.cards) &&
    value.cards.every(
      (card: unknown) =>
        typeof card === "object" &&
        card !== null &&
        "kind" in card &&
        (card.kind === "strength" || card.kind === "friction") &&
        "text" in card &&
        typeof card.text === "string",
    ) &&
    "advice" in value &&
    typeof value.advice === "string"
  );
}

/**
 * 응답이 `{ status: "opened", sections: 배열 }` 꼴이면 sections 와 paidItems 를, 아니면 null 을 돌려준다. 본문이 JSON 이 아니어도 null 이다.
 * paidItems 는 키가 없거나 null 이면 null 로 받는다(luck-deep 응답). 객체인데 꼴이 어긋나면 응답 전체를 실패로 본다.
 */
async function readOpenedBody(response: Response): Promise<{ sections: ReportSection[]; paidItems: MatchPaidItems | null } | null> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "status" in body && body.status === "opened" && "sections" in body && Array.isArray(body.sections)) {
      const paidItems = "paidItems" in body ? body.paidItems : null;
      if (paidItems === null || paidItems === undefined) return { sections: body.sections, paidItems: null };
      if (typeof paidItems === "object" && isMatchPaidItems(paidItems)) return { sections: body.sections, paidItems };
    }
  } catch {
    // 본문을 읽지 못한 것은 서버 쪽 문제라 아래에서 null 로 돌려준다.
  }
  return null;
}

export function OpenStepReport(props: OpenStepReportProps): JSX.Element | null {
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
          body: JSON.stringify({
            product: props.product,
            subjectId: props.subjectId,
            ...(props.locale !== undefined ? { locale: props.locale } : {}),
          }),
        });
      } catch {
        dispatch({ type: "network_failed" });
        return;
      }
      const opened = response.ok ? await readOpenedBody(response) : null;
      dispatch(opened === null ? { type: "server_failed" } : { type: "succeeded", sections: opened.sections, paidItems: opened.paidItems });
    } finally {
      requesting.current = false;
    }
  }

  if (state.phase === "opened") {
    // 궁합 유료 항목과 본문을 한 번의 렌더에 함께 넣어 본문만 먼저 보이는 중간 문서가 없게 한다.
    return (
      <>
        {state.paidItems !== null && props.paidItemsLabels !== undefined ? (
          <MatchPaidItemsView items={state.paidItems} labels={props.paidItemsLabels} />
        ) : null}
        <OpenedReport product={props.product} title={props.title} sections={state.sections} focusFirstSection />
      </>
    );
  }

  // 무료 열기 동안은 열기 전 차례(목차·열기 단추)를 그리지 않는다. 화면은 무료 리포트를 대신 그린다(ADR-0069 2.8).
  if (isFreeOpen()) return null;

  const loading = state.phase === "loading";

  return (
    <section data-ui="patch" className={patchClass("kr-saemosi")} {...keyAttr("report_area")}>
      <h2 className={`${KR_BRAND} break-keep`} {...keyAttr("report_title")}>
        {props.title}
      </h2>
      <h3 className={`${ROW_TITLE_CLASS} mt-6`} {...keyAttr("toc_heading")}>
        {props.messages.tocHeading}
      </h3>
      <ol
        className="mt-3 list-decimal space-y-2 pl-6 marker:text-(--kr-text-muted)"
        {...keyAttr("toc")}
      >
        {props.toc.map((sectionTitle, index) => (
          <li key={index} className={`${KR_BODY} break-keep`} {...keyAttr("toc_item")}>
            {sectionTitle}
          </li>
        ))}
      </ol>
      <p className={`mt-6 ${NOTICE_BOX_CLASS}`} {...keyAttr("pre_open_notice")}>
        {props.messages.notice}
      </p>
      <p className={`mt-3 ${NOTICE_BOX_CLASS}`} {...keyAttr("anyone_opens_notice")}>
        {props.messages.anyoneOpensNotice}
      </p>
      <button
        type="button"
        disabled={loading}
        aria-busy={loading ? true : undefined}
        onClick={open}
        data-ui="button-secondary"
        className={`${KR_SECONDARY_BUTTON} mt-4 touch-manipulation disabled:opacity-60`}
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
        <p role="alert" className={`${FIELD_ERROR_CLASS} mt-3 break-keep`} {...keyAttr("open_error")}>
          {state.phase === "error" ? props.messages.errorServer : props.messages.errorOffline}
        </p>
      ) : null}
    </section>
  );
}
