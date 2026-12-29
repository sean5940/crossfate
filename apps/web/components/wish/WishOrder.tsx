"use client";

/**
 * 1,000원 소원지를 쓰는 세 걸음이다. 쓰기, 누가 읽을지 고르기, 결제 차례다.
 * 쓰던 글은 이 탭의 `sessionStorage` 에만 두고 주소에 싣지 않는다. 고른 띠는 어디에도 남기지 않는다.
 * 쓰기 칸을 `<form>` 으로 싸지 않는다. 구글 분석의 자동 수집이 폼을 읽을 수 있다. 분석 이벤트도 보내지 않는다.
 */
import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type JSX, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { useSaleBuyerFields } from "@/components/premium/useSaleBuyerFields";
import { Button } from "@/components/ui/Button";
import { FIELD_ERROR_CLASS, choiceClass } from "@/components/ui/Field";
import type wishCopy from "@/content/wish/copy.ko.json";
import type wishLines from "@/content/wish/lines.ko.json";
import { fillBell } from "@/lib/bell/fill";
import { OWN_WISH_UNITS, tidyOwnWish, visibleLetters } from "@/lib/bell/own-wish";
import { WISH_LETTERS, WISH_WHOMS } from "@/lib/wish/product";
import { checkWishText, isReadyLine, type WishTextRefusal } from "@/server/wish/text-rules";

import { LinkedText } from "./LinkedText";
import { WishChecking } from "./WishChecking";
import { WishPay, type EarlyTermsLinks } from "./WishPay";
import { WishPiece } from "./WishPiece";
import { openPage } from "./open-page";
import { confirmWishPayment, type WishOrderRefusal } from "./wish-api";
import { EMPTY_DRAFT, readDraft, writeDraft, type WishDraft } from "./wish-memory";

export type WishOrderCopy = Pick<typeof wishCopy, "order" | "pay" | "refused">;
/** 모바일 결제에서 돌아온 까닭이다. `stopped` 는 결제가 없다고 확인된 때, `checking` 은 아직 모르는 때다. */
export type WishPayReturn = "stopped" | "checking" | null;

type Step = 1 | 2 | 3;
/** 띠를 묻지 않는 자리다. */
const HOME = 9;
/** 결제가 없다고 알린 뒤 이만큼 지나 한 번 더 묻는다. */
const ASK_AGAIN_MS = 3_000;
/** 두 번 두드린 것으로 보는 시간이다. */
const TWICE_MS = 500;

const never = () => () => {};

/** 방문 기록에 적힌 걸음이다. 쓰던 글이 그 걸음에 서기에 모자라면 채울 수 있는 걸음으로 물러선다. */
function stepAt(state: unknown, { whom, open, text }: WishDraft): Step {
  const at = (state as { wishStep?: unknown } | null)?.wishStep;
  if ((at !== 2 && at !== 3) || whom === null || tidyOwnWish(text) === "") return 1;
  return open === null ? 2 : at;
}

/** 세 걸음을 모두 채운 글이다. */
const isWhole = ({ whom, open, text }: WishDraft) => whom !== null && open !== null && tidyOwnWish(text) !== "";

interface WishOrderProps {
  copy: WishOrderCopy;
  lines: typeof wishLines;
  ownOpen: boolean;
  back: WishPayReturn;
  /** 세 문서의 새 판을 미리 보는 주소다. 새 판이 모두에게 적용된 뒤에는 `null` 이다. */
  early: EarlyTermsLinks | null;
}

export function WishOrder(props: WishOrderProps): JSX.Element {
  // 쓰던 글은 브라우저에만 있다. 화면이 붙은 뒤에 읽어 서버가 그린 것과 어긋나지 않게 한다.
  const ready = useSyncExternalStore(never, () => true, () => false);
  return <Steps key={String(ready)} {...props} saved={ready} />;
}

function Steps({ copy, lines, ownOpen, back, early, saved }: WishOrderProps & { saved: boolean }): JSX.Element {
  const [draft, setDraft] = useState<WishDraft>(() => (saved ? readDraft() : EMPTY_DRAFT));
  const [step, setStep] = useState<Step>(() => (!saved ? 1 : back !== null && isWhole(draft) ? 3 : stepAt(window.history.state, draft)));
  /** 결제를 확인하는 동안이다. 결제창을 연 채 뒤로 가도 이어서 확인하게 걸음 밖에 둔다. `paid` 는 결제창이 냈다고 알린 때다. */
  const [checking, setChecking] = useState<{ key: string | null; paid: boolean } | null>(() => (back === "checking" ? { key: draft.key, paid: false } : null));
  /** 결제가 없다고 확인된 때다. 결제를 다시 시작하거나 다음 걸음으로 가면 지운다. */
  const [notPaid, setNotPaid] = useState(back === "stopped");
  /** 서버가 거절해서 돌아온 까닭이다. 고치면 사라진다. */
  const [refused, setRefused] = useState<WishOrderRefusal | null>(null);
  const [openClosed, setOpenClosed] = useState(!ownOpen);
  const headRef = useRef<HTMLHeadingElement>(null);
  const waitRef = useRef<HTMLDivElement>(null);
  const fieldsRef = useRef<HTMLParagraphElement>(null);
  // 글을 고치고 와도 적은 칸이 남게 여기서 든다. 화면을 닫으면 사라진다.
  const buyer = useSaleBuyerFields("domestic", "");

  const change = useCallback((part: Partial<WishDraft>) => {
    setRefused(null);
    setDraft((had) => {
      const next = { ...had, ...part };
      writeDraft(next);
      return next;
    });
  }, []);

  const arrive = (next: Step) => {
    flushSync(() => setStep(next));
    window.scrollTo({ top: 0 });
    headRef.current?.focus({ preventScroll: true });
  };
  /** 걸음마다 뒤로 가기가 앞 걸음으로 가게 방문 기록을 하나씩 쌓는다. */
  const go = (next: Step) => {
    setNotPaid(false);
    window.history.pushState({ ...window.history.state, wishStep: next }, "");
    arrive(next);
  };
  useEffect(() => {
    // 결제에서 돌아온 표지다. 새로 고쳐도 같은 안내가 다시 나오지 않게 떼어 낸다.
    if (back === null || !saved) return;
    const here = window.history.state as object | null;
    window.history.replaceState(back === "stopped" && isWhole(readDraft()) ? { ...here, wishStep: 3 } : here, "", window.location.pathname);
  }, [back, saved]);
  const onPop = useEffectEvent((event: PopStateEvent) => {
    // 보던 높이는 브라우저가 되돌린다. 초점만 바뀐 걸음의 제목으로 옮긴다.
    flushSync(() => {
      setNotPaid(false);
      setStep(stepAt(event.state, draft));
    });
    headRef.current?.focus({ preventScroll: true });
  });
  useEffect(() => {
    const listen = (event: PopStateEvent) => onPop(event);
    window.addEventListener("popstate", listen);
    return () => window.removeEventListener("popstate", listen);
  }, []);
  useEffect(() => {
    // 긴 결제 화면이 짧은 확인 화면으로 바뀐다. 기다리라는 글이 눈앞에 오게 한다.
    if (checking === null) return;
    window.scrollTo({ top: 0 });
    waitRef.current?.focus({ preventScroll: true });
  }, [checking]);

  if (checking !== null) {
    return (
      <WishPiece>
        <div ref={waitRef} tabIndex={-1} className="outline-none">
          <WishChecking
            wishKey={checking.key}
            paid={checking.paid}
            copy={copy.pay}
            onHung={() => openPage(`/wish/${checking.key}`)}
            onNotPaid={() => {
              flushSync(() => {
                setChecking(null);
                setNotPaid(true);
              });
              headRef.current?.focus({ preventScroll: true });
            }}
          />
        </div>
      </WishPiece>
    );
  }

  // 서버는 쓰던 글이 이 브라우저에 있는지 모른다. 둘 다에 맞는 두 줄만 그린다.
  if (!saved && back === "stopped") {
    return (
      <WishPiece>
        <StoppedHead copy={copy.pay.stopped} headRef={headRef} />
      </WishPiece>
    );
  }

  const text = tidyOwnWish(draft.text);
  if (step === 1 || draft.whom === null) {
    return <WriteStep {...{ copy, lines, draft, change, headRef, notPaid }} refused={refused} onNext={() => go(2)} />;
  }
  if (step === 2 || draft.open === null) {
    return <ReadStep {...{ copy: copy.order, text, change, headRef, openClosed }} open={draft.open} onEdit={() => go(1)} onNext={() => go(3)} />;
  }
  if (notPaid) {
    /** 읽은 안내와 값은 지나 바로 카드에 필요한 칸으로 데려간다. 자판이 올라오지 않게 칸이 아니라 그 위의 글에 초점을 둔다. */
    const again = () => {
      flushSync(() => setNotPaid(false));
      const note = fieldsRef.current;
      note?.scrollIntoView?.({ block: "start" });
      note?.focus({ preventScroll: true });
      // 단추가 있던 자리에 이메일 칸이 온다. 두 번 두드린 둘째 누름이 그 칸을 열지 않게 잠깐 막는다.
      const box = note?.parentElement;
      box?.style.setProperty("pointer-events", "none");
      setTimeout(() => box?.style.removeProperty("pointer-events"), TWICE_MS);
    };
    return <Stopped {...{ copy: copy.pay, text, headRef }} wishKey={draft.key} refill={buyer.customer?.fullName === ""} onAgain={again} onEdit={() => go(1)} />;
  }
  return (
    <WishPay
      copy={copy.pay}
      order={{ whom: draft.whom, open: draft.open, text, key: draft.key }}
      ready={isReadyLine(text)}
      early={early}
      buyer={buyer}
      headRef={headRef}
      fieldsRef={fieldsRef}
      onKey={(key) => change({ key })}
      onChecking={setChecking}
      onEdit={() => go(1)}
      onRefused={(code) => {
        if (code === "own_open_closed") setOpenClosed(true);
        go(code === "own_open_closed" || code === "sick_open" ? 2 : 1);
        setRefused(code);
      }}
    />
  );
}

function StoppedHead({ copy, headRef }: { copy: WishOrderCopy["pay"]["stopped"]; headRef: RefObject<HTMLHeadingElement | null> }): JSX.Element {
  return (
    <>
      <h1 ref={headRef} tabIndex={-1} className={KR_HEADLINE}>
        {copy.title}
      </h1>
      <p role="status" className={`${KR_BODY} mt-1`}>
        {copy.money}
      </p>
    </>
  );
}

/** 결제가 안 된 채 돌아온 사람이 먼저 보는 화면이다. 줄에 걸린 그림을 함께 두면 다 된 것으로 읽혀 두지 않는다. */
function Stopped({
  copy,
  text,
  headRef,
  wishKey,
  refill,
  onAgain,
  onEdit,
}: {
  copy: WishOrderCopy["pay"];
  text: string;
  headRef: RefObject<HTMLHeadingElement | null>;
  wishKey: string | null;
  /** 이름과 연락처를 다시 적어야 한다. */
  refill: boolean;
  onAgain(): void;
  onEdit(): void;
}): JSX.Element {
  const { stopped } = copy;
  useEffect(() => {
    // 낸 결제가 늦게 잡혔으면 그 소원지로 간다. 모른다는 답은 통신이 끊겨도 오므로 화면을 바꾸지 않는다.
    if (wishKey === null) return;
    const timer = setTimeout(async () => {
      if ((await confirmWishPayment(wishKey)) === "hung") openPage(`/wish/${wishKey}`);
    }, ASK_AGAIN_MS);
    return () => clearTimeout(timer);
  }, [wishKey]);

  return (
    <WishPiece>
      <StoppedHead copy={stopped} headRef={headRef} />
      <p className={`${KR_BODY} mt-2`}>{stopped.card}</p>
      <div className="mt-4 border-t border-(--kr-seam-line) pt-3">
        <p className={`${KR_LABEL} text-(--kr-text-muted)`}>{stopped.kept}</p>
        <p className={`${KR_BODY} mt-1 font-[family-name:var(--kr-font-serif)]! font-bold [overflow-wrap:anywhere]`} translate="no" dir="auto">
          {text}
        </p>
      </div>
      <div className="mt-4 grid gap-1">
        <Button onClick={onAgain}>{copy.again}</Button>
        {refill ? <p className={`${KR_LABEL} mt-1 text-center text-balance text-(--kr-text-muted)`}>{stopped.refill}</p> : null}
        <div className="flex flex-wrap justify-center">
          <Button variant="link" className="px-4" onClick={onEdit}>
            {copy.edit}
          </Button>
          <Button variant="link" className="px-4" onClick={() => openPage("/bell")}>
            {stopped.bell}
          </Button>
        </div>
      </div>
      <p className={`${KR_LABEL} mt-2 border-t border-(--kr-seam-line) pt-3 text-(--kr-text-muted)`}>
        <LinkedText text={stopped.alarm} />
      </p>
    </WishPiece>
  );
}

function refusedText({ order, refused }: WishOrderCopy, code: WishTextRefusal): ReactNode {
  if (code === "empty") return order.textMissing;
  if (code === "sick_open") return order.openSick;
  if (code === "too_long") return null;
  if (code !== "care") return refused[code];
  return (
    <>
      <LinkedText text={refused.care} />
      <br />
      {refused.careNote}
    </>
  );
}
const TEXT_REFUSALS: readonly string[] = ["empty", "too_long", "care", "contact", "rude"] satisfies WishTextRefusal[];

function WriteStep({
  copy,
  lines,
  draft,
  change,
  headRef,
  notPaid,
  refused,
  onNext,
}: {
  copy: WishOrderCopy;
  lines: typeof wishLines;
  draft: WishDraft;
  change(part: Partial<WishDraft>): void;
  headRef: RefObject<HTMLHeadingElement | null>;
  /** 결제가 안 된 채 이 걸음에 섰다. 거의 모두 쓰던 글이 이 브라우저에 없는 때다. */
  notPaid: boolean;
  refused: WishOrderRefusal | null;
  onNext(): void;
}): JSX.Element {
  const { order } = copy;
  const { stopped } = copy.pay;
  const { whom, text } = draft;
  /** 글이 없는 채로 왔다. 새 글을 적는 동안 안내가 사라져 칸이 밀리지 않게 처음 한 번만 본다. */
  const [lost] = useState(() => tidyOwnWish(text) === "");
  const [zodiac, setZodiac] = useState<number | null>(null);
  /** 쓰기 칸을 펼쳤다. 가져온 글이나 쓰던 글이 있으면 처음부터 펼친다. */
  const [writing, setWriting] = useState(text !== "" || whom === HOME);
  /** 바꿔 넣을지 묻고 있는 첫 문장이다. */
  const [asking, setAsking] = useState<string | null>(null);
  const [whomMissing, setWhomMissing] = useState(false);
  const [checked, setChecked] = useState<WishTextRefusal | null>(null);
  const whomRef = useRef<HTMLDivElement>(null);
  const zodiacRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  const tidy = tidyOwnWish(text);
  const left = WISH_LETTERS - visibleLetters(tidy).length;
  const code = checked ?? (refused !== null && TEXT_REFUSALS.includes(refused) ? (refused as WishTextRefusal) : null);
  const first = whom === HOME ? lines.home : zodiac === null ? null : (lines.zodiac[zodiac] ?? null);
  const bring = (target: RefObject<HTMLElement | null>) => target.current?.scrollIntoView?.({ block: "start", behavior: "smooth" });

  /** 휴대폰 자판이 올라와 「다음」 을 가리면 적는 칸을 화면 위로 올린다. */
  useEffect(() => {
    const view = window.visualViewport;
    if (!writing || !view) return;
    const lift = () => {
      const bottom = actionsRef.current?.getBoundingClientRect().bottom ?? 0;
      if (document.activeElement === areaRef.current && bottom > view.offsetTop + view.height) boxRef.current?.scrollIntoView({ block: "start" });
    };
    view.addEventListener("resize", lift);
    return () => view.removeEventListener("resize", lift);
  }, [writing]);

  const pickWhom = (no: number) => {
    const home = no === HOME;
    flushSync(() => {
      setWhomMissing(false);
      setAsking(null);
      setZodiac(null);
      if (home) setWriting(true);
      change({ whom: no });
    });
    bring(home ? linesRef : zodiacRef);
  };
  const pickZodiac = (i: number) => {
    flushSync(() => {
      setAsking(null);
      setZodiac(i);
      setWriting(true);
    });
    bring(linesRef);
  };
  const put = (line: string) => {
    setAsking(null);
    setChecked(null);
    change({ text: line, carried: false });
  };
  /** 지어 둔 문장끼리는 묻지 않고 바꾼다. 직접 쓴 글이 있을 때만 묻는다. */
  const pickLine = (line: string) => {
    if (line === tidy) return;
    if (tidy === "" || isReadyLine(tidy)) put(line);
    else setAsking(line);
  };
  const next = () => {
    if (whom === null) {
      flushSync(() => setWhomMissing(true));
      whomRef.current?.focus({ preventScroll: true });
      bring(whomRef);
      return;
    }
    const answer = checkWishText(text, false);
    if (!answer.ok) {
      flushSync(() => setChecked(answer.code));
      areaRef.current?.focus();
      return;
    }
    change({ text: answer.body });
    onNext();
  };

  return (
    <WishPiece>
      {notPaid ? (
        <>
          <StoppedHead copy={stopped} headRef={headRef} />
          {lost ? <p className={`${KR_LABEL} mt-2 text-(--kr-text-muted)`}>{stopped.lost}</p> : null}
          <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>
            <LinkedText text={stopped.alarm} />
          </p>
        </>
      ) : (
        <>
          <h1 ref={headRef} tabIndex={-1} className={KR_HEADLINE}>
            {order.title}
          </h1>
          <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{order.intro}</p>
        </>
      )}

      <div ref={whomRef} tabIndex={-1} role="group" aria-labelledby="wish-whom" aria-describedby={whomMissing ? "wish-whom-error" : undefined} className="mt-4 scroll-mt-3">
        <h2 id="wish-whom" className={KR_BRAND}>
          {order.whom}
        </h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {WISH_WHOMS.map(({ no, name }) => (
            <button key={no} type="button" aria-pressed={whom === no} onClick={() => pickWhom(no)} className={choiceClass(whom === no)}>
              {name}
            </button>
          ))}
        </div>
        {whomMissing ? (
          <p id="wish-whom-error" role="alert" className={`${FIELD_ERROR_CLASS} mt-2`}>
            {order.whomMissing}
          </p>
        ) : null}
      </div>

      {whom === null || whom === HOME ? null : (
        <div ref={zodiacRef} role="group" aria-labelledby="wish-zodiac" className="mt-6 scroll-mt-3">
          <h2 id="wish-zodiac" className={KR_BRAND}>
            {order.ask[String(whom) as keyof typeof order.ask]}
          </h2>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {order.zodiac.map((name, i) => (
              <button key={name} type="button" aria-pressed={zodiac === i} onClick={() => pickZodiac(i)} className={`${choiceClass(zodiac === i)} px-0.5! max-[379px]:text-[14px]!`}>
                {name}
              </button>
            ))}
          </div>
          <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{order.zodiacNote}</p>
          {writing ? null : (
            <Button
              variant="link"
              onClick={() => {
                flushSync(() => setWriting(true));
                areaRef.current?.focus({ preventScroll: true });
                boxRef.current?.scrollIntoView?.({ block: "start" });
              }}
            >
              {order.skip}
            </Button>
          )}
        </div>
      )}

      {first === null ? null : (
        <div ref={linesRef} className="mt-5 scroll-mt-3">
          <p className={KR_LABEL}>{whom === HOME ? order.homeLines : fillBell(order.zodiacLines, { zodiac: order.zodiac[zodiac ?? 0] ?? "" })}</p>
          <div className="mt-2 grid gap-2">
            {first.map((line) => (
              <button key={line} type="button" aria-pressed={line === tidy} onClick={() => pickLine(line)} className={`${choiceClass(line === tidy)} justify-start! px-3! text-left! font-[family-name:var(--kr-font-serif)]`}>
                {line}
              </button>
            ))}
          </div>
          {asking === null ? null : (
            <div role="alertdialog" aria-labelledby="wish-swap" className="mt-3 grid gap-2">
              <p id="wish-swap" className={KR_LABEL}>
                {order.swap}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => put(asking)}>
                  {order.swapYes}
                </Button>
                <Button variant="secondary" onClick={() => setAsking(null)}>
                  {order.swapNo}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {!writing ? null : (
        <div ref={boxRef} className="mt-6 scroll-mt-3">
          <label htmlFor="wish-text" className={KR_BRAND}>
            {order.text}
          </label>
          {draft.carried ? <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{order.carried}</p> : null}
          <textarea
            ref={areaRef}
            id="wish-text"
            rows={2}
            value={text}
            maxLength={OWN_WISH_UNITS}
            onChange={(event) => {
              setChecked(null);
              setAsking(null);
              change({ text: event.target.value });
            }}
            aria-describedby={`wish-left wish-note${code === null ? "" : " wish-error"}`}
            aria-invalid={(code !== null && code !== "care") || left < 0 || undefined}
            autoComplete="off"
            spellCheck={false}
            translate="no"
            dir="auto"
            className="mt-2 block max-h-[180px] min-h-[92px] w-full scroll-mb-40 resize-none rounded-[4px] border border-(--kr-text-muted) bg-(--kr-bg) px-4 py-3 font-[family-name:var(--kr-font-serif)] text-[19px] leading-[32px] [field-sizing:content] [overflow-wrap:anywhere] aria-invalid:border-2 aria-invalid:border-(--kr-somok) dark:aria-invalid:border-(--kr-hongwha)"
          />
          <p id="wish-left" role="status" aria-live={left < 0 ? "polite" : "off"} className={`${KR_LABEL} mt-1.5 text-right tabular-nums ${left < 0 ? FIELD_ERROR_CLASS : "text-(--kr-text-muted)"}`}>
            {fillBell(left < 0 ? order.over : order.left, { n: Math.abs(left) })}
          </p>
          {code === null || code === "too_long" ? null : (
            <p id="wish-error" role="alert" className={`${code === "care" ? KR_LABEL : FIELD_ERROR_CLASS} mt-1`}>
              {refusedText(copy, code)}
            </p>
          )}
          <p id="wish-note" className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>
            {order.textNote}
          </p>
          <div ref={actionsRef} className="mt-3">
            <Button onClick={next}>{order.next}</Button>
          </div>
        </div>
      )}
    </WishPiece>
  );
}

function ReadStep({
  copy,
  text,
  open,
  openClosed,
  change,
  headRef,
  onEdit,
  onNext,
}: {
  copy: WishOrderCopy["order"];
  text: string;
  open: boolean | null;
  /** 고쳐 쓴 글은 지금 펴서 걸 수 없다. */
  openClosed: boolean;
  change(part: Partial<WishDraft>): void;
  headRef: RefObject<HTMLHeadingElement | null>;
  onEdit(): void;
  onNext(): void;
}): JSX.Element {
  const [missing, setMissing] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const own = !isReadyLine(text);
  const answer = checkWishText(text, true);
  /** 펴서 걸 수 없는 까닭이다. */
  const blocked = !answer.ok && answer.code === "sick_open" ? copy.openSick : own && openClosed ? copy.openClosed : null;
  const notes = [
    { value: true, ...copy.open, note: blocked ?? (own ? copy.openOwn : copy.openReady) },
    { value: false, ...copy.fold, note: copy.foldNote },
  ];

  const next = () => {
    if (open === null || (open && blocked !== null)) {
      flushSync(() => setMissing(open === null));
      boxRef.current?.focus();
      return;
    }
    onNext();
  };

  return (
    <WishPiece>
      <h1 ref={headRef} tabIndex={-1} id="wish-how" className={KR_HEADLINE}>
        {copy.how}
      </h1>
      <div ref={boxRef} tabIndex={-1} role="group" aria-labelledby="wish-how" aria-describedby={missing ? "wish-how-error" : undefined} className="mt-3 grid scroll-mb-40 gap-2">
        {notes.map(({ value, name, body, note }) => (
          <div key={name}>
            <button
              type="button"
              aria-pressed={open === value}
              aria-describedby={open === value ? "wish-how-note" : undefined}
              onClick={() => {
                setMissing(false);
                change({ open: value });
              }}
              className={`${choiceClass(open === value)} w-full flex-col items-start! gap-0.5 px-4! py-3! text-left!`}
            >
              <span className={KR_BRAND}>{name}</span>
              <span className={`${KR_LABEL} font-normal`}>{body}</span>
            </button>
            {open === value ? (
              <p id="wish-how-note" role="status" className={`${value && blocked !== null ? FIELD_ERROR_CLASS : KR_LABEL} mt-1.5 px-1`}>
                {note}
              </p>
            ) : null}
          </div>
        ))}
        {missing ? (
          <p id="wish-how-error" role="alert" className={FIELD_ERROR_CLASS}>
            {copy.howMissing}
          </p>
        ) : null}
      </div>
      <p className={`${KR_BODY} mt-4 border-t border-(--kr-seam-line) pt-3 font-[family-name:var(--kr-font-serif)]! font-bold [overflow-wrap:anywhere]`} translate="no" dir="auto">
        {text}
      </p>
      <div className="mt-3 grid gap-1">
        <Button onClick={next}>{copy.next}</Button>
        <Button variant="link" className="mx-auto px-4" onClick={onEdit}>
          {copy.edit}
        </Button>
      </div>
    </WishPiece>
  );
}

/** 팔지 않는 동안의 화면이다. */
export function WishOrderClosed({ text, bell, bellHref, waiting, copy }: { text: string; bell: string; bellHref: string; /** 닫기 직전에 낸 결제를 아직 확인하지 못했다. */ waiting: boolean; copy: { checking: string; slow: string } }): JSX.Element {
  const key = useSyncExternalStore(never, () => readDraft().key, () => null);
  const [notPaid, setNotPaid] = useState(false);
  return (
    <WishPiece>
      {waiting && !notPaid ? <WishChecking wishKey={key} copy={copy} onHung={() => openPage(`/wish/${key}`)} onNotPaid={() => setNotPaid(true)} /> : <h1 className={`${KR_HEADLINE} text-balance`}>{text}</h1>}
      <a href={bellHref} className={`${KR_SECONDARY_BUTTON} mt-5`}>
        {bell}
      </a>
    </WishPiece>
  );
}
