"use client";

/**
 * 이번 주·올해 상세 자리다 (ADR-0006 6절 `PeriodDeepArea`).
 * 컨테이너 `deep_area` 안에 제목(`deep_title`)을 두고, 그 뒤는 `view.kind` 로 갈린다.
 * 사지 않음이면 `NotBoughtBlock`, 열기 전이면 `PreOpenBlock`, 연 뒤면 `DeepBody` 다. 결제 복귀 요청이면 제목 바로 뒤에 결제 확인 문구를 둔다(사지 않음에는 없다).
 * 열어보기가 성공하면 같은 자리를 본문으로 바꾸고 첫 섹션 제목에 초점을 준다. 같은 인스턴스에 다른 기간의 `view` 가 들어오면 연 본문이 남으므로 부르는 쪽이 `key={periodKey}` 를 준다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { useState } from "react";

import type { PeriodDeepBody } from "@/server/fortune-calendar/deep-content";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import type { PeriodDeepView } from "@/server/fortune-calendar/period-deep-view";

import { AREA_CLASS, AREA_TITLE_CLASS } from "./area-style";
import { DeepBody } from "./DeepBody";
import type { PeriodDeepMessages } from "./messages";
import { NotBoughtBlock } from "./NotBoughtBlock";
import { PaidNotice } from "./PaidNotice";
import { PreOpenBlock } from "./PreOpenBlock";
import { deepScreenOf, fcKeyAttr } from "./ux-key";

export interface PeriodDeepAreaProps {
  view: PeriodDeepView;
  messages: Omit<PeriodDeepMessages, "pastItem">;
  buyHref: string;
  showPaidNotice?: boolean;
  endpoint?: string;
}

export function PeriodDeepArea({ view, messages, buyHref, showPaidNotice, endpoint }: PeriodDeepAreaProps) {
  const [openedBody, setOpenedBody] = useState<PeriodDeepBody | null>(null);
  const screen = deepScreenOf(view.product);

  // 서버가 준 상품과 다른 본문은 이 자리에 맞지 않아 저장하지 않는다.
  function handleOpened(response: { body: PeriodDeepBody }) {
    if (response.body.product === view.product) setOpenedBody(response.body);
  }

  // 무료 열기(ADR-0069 2.8)면 본문만 그린다. 본문이 없는 판은 구매·열기 안내 대신 자리째 뺀다. 결제 확인 문구도 두지 않는다.
  const freeOpen = isFreeOpen();
  if (freeOpen && view.kind !== "opened") return null;
  // 구매·열기 문구가 없는 언어(한국어 밖)는 결제를 받지 않는다. 사지 않은 자리와 열기 전 자리를 그리지 않는다.
  const { notBought, preOpen, paidNotice, weekBody } = messages;
  if (view.kind === "not_bought" && notBought === undefined) return null;
  if (view.kind === "pre_open" && preOpen === undefined) return null;

  return (
    <section className={AREA_CLASS} {...fcKeyAttr(screen, "deep_area")}>
      <h2 className={AREA_TITLE_CLASS}{...fcKeyAttr(screen, "deep_title")}>
        {messages.title}
      </h2>
      {!freeOpen && showPaidNotice && view.kind !== "not_bought" && paidNotice !== undefined ? (
        <PaidNotice screen={screen} text={paidNotice} />
      ) : null}
      {view.kind === "not_bought" ? (
        notBought && <NotBoughtBlock screen={screen} messages={{ ...notBought, contents: view.contents }} buyHref={buyHref} />
      ) : view.kind === "opened" ? (
        <DeepBody body={view.body} weekMessages={weekBody} />
      ) : openedBody !== null ? (
        <DeepBody body={openedBody} weekMessages={weekBody} focusFirst />
      ) : preOpen === undefined ? null : (
        <PreOpenBlock<{ body: PeriodDeepBody }>
          screen={screen}
          product={view.product}
          toc={view.toc}
          messages={preOpen}
          request={{ product: view.product, subjectId: view.subjectId, periodKey: view.periodKey }}
          onOpened={handleOpened}
          endpoint={endpoint}
        />
      )}
    </section>
  );
}
