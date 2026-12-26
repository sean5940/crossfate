/**
 * 1,000원 소원지의 셋째 걸음이다. 걸릴 모습과 조건을 보이고 결제창을 연다.
 * 이름·휴대폰·이메일은 결제창에만 넘기고 저희 서버로 보내지 않는다. 결제창 스크립트는 단추를 누른 뒤에 받는다.
 */
import { useEffect, useEffectEvent, useRef, useState, type JSX, type RefObject } from "react";
import { flushSync } from "react-dom";

import { getPaymentWindowOpener } from "@/components/global-launch/payment-window";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { useSaleBuyerFields } from "@/components/premium/useSaleBuyerFields";
import { Button } from "@/components/ui/Button";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type wishCopy from "@/content/wish/copy.ko.json";

import { WishStage, type HungSheet } from "./HangingPaper";
import { WishPiece } from "./WishPiece";
import { WishChecking } from "./WishChecking";
import { openPage } from "./open-page";
import { confirmWishPayment, startWishPayment, type WishOrderBody, type WishOrderRefusal } from "./wish-api";

type PayCopy = (typeof wishCopy)["pay"];

type Pay =
  | { phase: "idle" }
  | { phase: "opening" }
  /** 결제창을 닫았거나 냈다. 저희 서버가 포트원에 묻고 있다. */
  | { phase: "checking"; key: string; paid: boolean }
  /** `returned` 는 모바일 결제를 그만두고 돌아와 화면이 새로 그려진 때다. 단추가 멀어서 까닭을 제목 아래에 둔다. */
  | { phase: "stopped"; why: "notPaid" | "unavailable" | "busy"; returned?: boolean };

export function WishPay({
  copy,
  order,
  ready,
  notPaid,
  headRef,
  onKey,
  onEdit,
  onRefused,
}: {
  copy: PayCopy;
  order: WishOrderBody;
  /** 지어 둔 문장이다. 펴서 걸면 읽지 않고 바로 펴진다. */
  ready: boolean;
  /** 모바일 결제를 그만두고 돌아왔다. */
  notPaid: boolean;
  headRef: RefObject<HTMLHeadingElement | null>;
  onKey(key: string | null): void;
  onEdit(): void;
  onRefused(code: WishOrderRefusal): void;
}): JSX.Element {
  const [pay, setPay] = useState<Pay>(notPaid ? { phase: "stopped", why: "notPaid", returned: true } : { phase: "idle" });
  const [agreed, setAgreed] = useState(false);
  const [agreeMissing, setAgreeMissing] = useState(false);
  const agreeRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const waitRef = useRef<HTMLDivElement>(null);
  const { fields, customer, validate } = useSaleBuyerFields("domestic", "");

  const stop = (why: "notPaid" | "unavailable" | "busy") => {
    flushSync(() => setPay({ phase: "stopped", why }));
    noteRef.current?.scrollIntoView?.({ block: "nearest" });
  };
  const openSheet = (key: string) => openPage(`/wish/${key}`);

  /** 휴대폰에서 결제창으로 넘어갔다가 뒤로 와서 옛 화면이 되살아났다. 냈는지부터 묻는다. */
  const onReturn = useEffectEvent((event: PageTransitionEvent) => {
    if (event.persisted && pay.phase === "opening" && order.key !== null) setPay({ phase: "checking", key: order.key, paid: false });
  });
  useEffect(() => {
    const listen = (event: PageTransitionEvent) => onReturn(event);
    window.addEventListener("pageshow", listen);
    return () => window.removeEventListener("pageshow", listen);
  }, []);

  /** 결제를 시작한다. 앞서 연 결제가 있는데 이 브라우저의 것이 아니면 내지 않은 것을 확인한 뒤 새로 시작한다. */
  const begin = async (key: string | null) => {
    const answer = await startWishPayment({ ...order, key });
    if (!("state" in answer) || key === null) return answer;
    if (answer.state === "down") return await startWishPayment({ ...order, key: null });
    return answer.state === "checking" && (await confirmWishPayment(key)) === "not_paid" ? await startWishPayment({ ...order, key: null }) : answer;
  };

  const press = async () => {
    if (pay.phase === "opening") return;
    if (!validate()) return;
    if (!agreed) {
      flushSync(() => setAgreeMissing(true));
      agreeRef.current?.focus();
      return;
    }
    setPay({ phase: "opening" });
    const answer = await begin(order.key);
    if ("code" in answer) {
      // 그사이 판매가 닫혔다. 껐는지 끝났는지는 서버가 골라 준다.
      if (answer.code === "closed") return window.location.reload();
      if (answer.code === "busy") return stop("busy");
      if (answer.code === "no_payment" || answer.code === "not_agreed" || answer.code === "invalid_input") return stop("unavailable");
      setPay({ phase: "idle" });
      return onRefused(answer.code);
    }
    onKey(answer.key);
    if ("state" in answer) {
      if (answer.state === "hung") return openSheet(answer.key);
      return setPay({ phase: "checking", key: answer.key, paid: false });
    }
    const result = await getPaymentWindowOpener()
      .open({ ...answer.checkout, customer })
      .catch(() => null);
    if (result?.kind === "paid") return setPay({ phase: "checking", key: answer.key, paid: true });
    // 창을 닫았어도 돈이 나갔을 수 있다. 포트원에 물어 결제가 없다고 나온 때만 그렇게 적는다.
    const state = await confirmWishPayment(answer.key);
    if (state === "hung") return openSheet(answer.key);
    if (state === "checking") return setPay({ phase: "checking", key: answer.key, paid: false });
    return stop(result === null ? "unavailable" : "notPaid");
  };

  const { whom, open, text } = order;
  const folded: HungSheet = { whom, body: null, open: false, caption: copy.seenFolded };
  const sheets: HungSheet[] = open
    ? ready
      ? [{ whom, body: text, open: true }]
      : [folded, { whom, body: text, open: true, caption: copy.seenOpened }]
    : [folded, { whom, body: text, open: true, caption: copy.seenByLink }];

  const reason = pay.phase === "stopped" ? copy[pay.why] : null;
  const returned = pay.phase === "stopped" && pay.returned === true;
  const waiting = pay.phase === "checking";
  useEffect(() => {
    // 적는 칸이 사라지면서 화면이 짧아진다. 기다리라는 글이 눈앞에 오게 한다.
    if (!waiting) return;
    waitRef.current?.focus({ preventScroll: true });
    waitRef.current?.scrollIntoView?.({ block: "center" });
  }, [waiting]);

  return (
    <>
      <div className="px-1 pb-3">
        <h1 ref={headRef} tabIndex={-1} className={KR_HEADLINE}>
          {copy.title}
        </h1>
        {returned ? <p role="status" className={`${KR_BODY} mt-1`}>{reason}</p> : null}
      </div>
      <WishStage sheets={sheets} />
      <WishPiece>
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className={KR_LABEL}>{copy.product}</span>
          <span className={KR_BRAND}>{copy.price}</span>
        </p>
        <ul className={`${KR_LABEL} mt-3 grid gap-1.5 border-t border-(--kr-seam-line) pt-3 pl-4`}>
          {copy.notes.map((note) => (
            <li key={note} className="list-disc">
              {note}
            </li>
          ))}
        </ul>
        {pay.phase === "checking" ? (
          <div ref={waitRef} tabIndex={-1} className="mt-5 scroll-mb-40 border-t border-(--kr-seam-line) pt-4">
            <WishChecking wishKey={pay.key} paid={pay.paid} copy={copy} onHung={() => openSheet(pay.key)} onNotPaid={() => stop("notPaid")} />
          </div>
        ) : (
          <>
            <p className={`${KR_LABEL} mt-5 border-t border-(--kr-seam-line) pt-4`}>{copy.fieldsNote}</p>
            <div className="[&_input]:scroll-mb-40">{fields}</div>
            <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{copy.savedNote}</p>
            <label className="mt-3 flex min-h-12 cursor-pointer items-start gap-3 py-2">
              <input
                ref={agreeRef}
                type="checkbox"
                checked={agreed}
                aria-invalid={agreeMissing || undefined}
                aria-describedby={agreeMissing ? "wish-agree-error" : undefined}
                onChange={(event) => {
                  setAgreed(event.target.checked);
                  setAgreeMissing(false);
                }}
                className="mt-0.5 size-6 shrink-0 scroll-mb-40 accent-(--kr-hongwha)"
              />
              <span className={KR_BODY}>{copy.agree}</span>
            </label>
            {agreeMissing ? (
              <p id="wish-agree-error" role="alert" className={FIELD_ERROR_CLASS}>
                {copy.agreeMissing}
              </p>
            ) : null}
            <div ref={noteRef} role="status" className={`${KR_BODY} mt-2 scroll-mb-40`}>
              {returned ? null : reason}
            </div>
            <div className="mt-2 grid gap-1">
              <Button aria-disabled={pay.phase === "opening" || undefined} className="aria-disabled:opacity-60" onClick={() => void press()}>
                {pay.phase === "opening" ? copy.opening : pay.phase === "stopped" && pay.why === "notPaid" ? copy.again : copy.button}
              </Button>
              <Button variant="link" className="mx-auto px-4" disabled={pay.phase === "opening"} onClick={onEdit}>
                {copy.edit}
              </Button>
            </div>
          </>
        )}
      </WishPiece>
    </>
  );
}
