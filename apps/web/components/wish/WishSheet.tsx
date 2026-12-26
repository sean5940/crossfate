"use client";

/**
 * 소원지 한 장이다. 주소는 쓴 사람과 받은 사람이 같고 서버가 쿠키로 가른다.
 * 글은 화면이 뜬 뒤 저희 API 로 받는다. 서버가 그린 화면에는 글이 없다.
 * 이 화면을 드나드는 단추는 모두 문서를 새로 연다. 분석 이벤트는 보내지 않는다.
 */
import { useCallback, useEffect, useRef, useState, type JSX, type ReactNode } from "react";

import { ShareLink } from "@/components/bell/BellShare";
import { KR_BODY, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type wishCopy from "@/content/wish/copy.ko.json";
import { fillBell } from "@/lib/bell/fill";
import { WISH_WHOMS } from "@/lib/wish/product";
import type { WishPeek } from "@/server/wish/peek";
import type { WishSheet as Sheet } from "@/server/wish/view";

import { WishStage } from "./HangingPaper";
import { LinkedText } from "./LinkedText";
import { WishChecking } from "./WishChecking";
import { WishContract } from "./WishContract";
import { WishPiece } from "./WishPiece";
import { WishReport } from "./WishReport";
import { usePray } from "./use-pray";
import { readWishSheet, takeDownWish } from "./wish-api";
import { clearDraft, dropMine, keepMine, readDraft } from "./wish-memory";

export type WishSheetCopy = Pick<typeof wishCopy, "sheet" | "states" | "reasons" | "closed" | "pray" | "report"> & {
  pay: Pick<(typeof wishCopy)["pay"], "checking" | "slow" | "notPaid" | "again" | "product" | "price">;
};

/** 화면이 그리는 상태다. 서버가 처음 준 것에는 글이 없고 `body` 는 API 답이 와야 찬다. */
type View = WishPeek & { sheet: Sheet | null };

const CLOSED_FOR_GUEST = { hidden: "hidden", down: "down", over: "over" } as const;
/** 글이 지워져 종이를 걸어 보일 수 없는 상태다. */
const TAKEN = new Set<Sheet["state"]>(["taken_down", "removed", "refunded"]);

export function WishSheet({
  wishKey,
  peek,
  lineOver,
  pageUrl,
  image,
  kakaoKey,
  company,
  bellHref,
  newyearHref,
  orderHref,
  copy,
}: {
  wishKey: string;
  /** 서버가 먼저 본 상태다. 읽지 못했으면 null 이고 그런 소원지가 없으면 `gone` 이다. */
  peek: WishPeek | "gone" | null;
  /** 소원줄을 걷은 뒤다. */
  lineOver: boolean;
  pageUrl: string;
  /** 대화방 말풍선에 싣는 접힌 한지 그림 */
  image: string;
  kakaoKey: string | null;
  company: string;
  bellHref: string;
  newyearHref: string;
  orderHref: string;
  copy: WishSheetCopy;
}): JSX.Element {
  const [view, setView] = useState<View | "gone" | null>(() => (peek === null || peek === "gone" ? peek : { ...peek, sheet: null }));
  const [failed, setFailed] = useState(false);
  const [notPaid, setNotPaid] = useState(false);
  /** 이 화면에 오기 바로 전에 걸었다. */
  const [justHung, setJustHung] = useState(false);

  const show = useCallback(
    (sheet: Sheet) => {
      setView({ whom: sheet.whom, mine: sheet.mine, state: sheet.state, over: sheet.over, sheet });
      if (!sheet.mine) return;
      if (TAKEN.has(sheet.state)) dropMine(sheet.id);
      else if (sheet.state !== "checking") {
        // 카드 앱에서 다른 브라우저로 돌아왔을 수도 있다. 쿠키로 쓴 사람임을 안 때마다 열쇠를 적어 둔다.
        keepMine({ id: sheet.id, key: wishKey });
        if (readDraft().key === wishKey) {
          clearDraft();
          setJustHung(true);
        }
      }
    },
    [wishKey],
  );

  const load = useCallback(async () => {
    const answer = await readWishSheet(wishKey);
    setFailed(answer === null);
    if (answer === "gone") setView("gone");
    else if (answer !== null) show(answer);
  }, [wishKey, show]);

  useEffect(() => {
    // 결제에서 돌아온 표지다. 저장하거나 보내는 주소에 남지 않게 떼어 낸다.
    if (window.location.search.includes("pay=")) window.history.replaceState(window.history.state, "", window.location.pathname);
    if (peek === "gone") return;
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load, peek]);

  const onHung = () => {
    setJustHung(true);
    void load();
  };

  const reload = failed ? (
    <div className="grid gap-3 text-center">
      <p role="status" className={`${KR_BODY} text-balance`}>
        {copy.sheet.loadFailed}
      </p>
      <Button variant="secondary" onClick={() => void load()}>
        {copy.sheet.reload}
      </Button>
    </div>
  ) : null;

  if (view === null) return <WishPiece>{reload ?? <div className="min-h-40" />}</WishPiece>;
  if (view === "gone") return <Closed text={lineOver ? copy.closed.over : copy.closed.down} copy={copy} over={lineOver} {...{ bellHref, newyearHref }} />;

  const { state, sheet, whom } = view;
  const title = WISH_WHOMS.find(({ no }) => no === whom)?.title ?? "";
  if (state === "checking") {
    return (
      <WishPiece>
        {notPaid ? (
          <div className="grid gap-3">
            <p role="status" className={KR_BODY}>
              {copy.pay.notPaid}
            </p>
            <a href={orderHref} className={KR_PRIMARY_BUTTON}>
              {copy.pay.again}
            </a>
          </div>
        ) : (
          <WishChecking wishKey={wishKey} copy={copy.pay} onHung={onHung} onNotPaid={() => setNotPaid(true)} />
        )}
      </WishPiece>
    );
  }

  if (!view.mine) {
    if (state !== "readable") {
      return <Closed text={copy.closed[CLOSED_FOR_GUEST[state as keyof typeof CLOSED_FOR_GUEST]]} copy={copy} over={view.over} {...{ bellHref, newyearHref }} />;
    }
    return <Guest {...{ wishKey, title, whom, sheet, pageUrl, image, kakaoKey, bellHref, copy, reload }} />;
  }

  const reason = sheet?.mine === true && sheet.reason !== null ? (copy.reasons[String(sheet.reason) as keyof WishSheetCopy["reasons"]] ?? "") : "";
  const stateText = (name: keyof WishSheetCopy["states"]) => fillBell(copy.states[name], { reason }).replace("  ", " ");
  if (TAKEN.has(state)) {
    return (
      <WishPiece>
        <div className="grid gap-4">
          <div role="status" className={`${KR_BODY} grid gap-1 text-balance`}>
            {/* 운영자가 내린 뒤 환불했으면 내린 까닭을 먼저 알린다. */}
            {state === "refunded" && reason !== "" ? (
              <p>
                <LinkedText text={stateText("removed")} />
              </p>
            ) : null}
            <p>{sheet === null && state === "removed" ? null : <LinkedText text={stateText(state as keyof WishSheetCopy["states"])} />}</p>
          </div>
          {reload}
          {sheet?.mine === true && sheet.receipt !== null ? <WishContract receipt={sheet.receipt} company={company} pay={copy.pay} copy={copy.sheet.contract} /> : null}
          <a href={view.over ? newyearHref : bellHref} className={KR_SECONDARY_BUTTON}>
            {view.over ? copy.closed.newyear : copy.closed.bell}
          </a>
        </div>
      </WishPiece>
    );
  }

  return (
    <>
      <WishStage sheets={[{ whom, body: sheet?.body ?? null, open: sheet !== null }]} />
      <WishPiece>
        <div className="grid gap-3">
          <div className="text-center">
            <h1 className={`${KR_HEADLINE} text-balance`}>{justHung ? copy.sheet.hung : title}</h1>
            <p role="status" className={`${KR_LABEL} mt-1 text-balance text-(--kr-text-muted)`}>
              {view.over ? copy.closed.over : sheet === null ? null : <LinkedText text={stateText(state as keyof WishSheetCopy["states"])} />}
            </p>
          </div>
          {reload}
          {view.over ? null : (
            <SendWish {...{ pageUrl, image, kakaoKey, copy }} label={copy.sheet.send} note={state === "hidden" ? undefined : copy.sheet.sendNote} quiet={false} />
          )}
          {sheet === null ? null : (
            <p className={`${KR_BODY} text-center text-balance`}>{sheet.prayed > 0 ? fillBell(copy.pray.count, { n: sheet.prayed.toLocaleString("ko") }) : view.over ? null : copy.sheet.none}</p>
          )}
          {sheet?.mine === true && sheet.receipt !== null ? <WishContract receipt={sheet.receipt} company={company} pay={copy.pay} copy={copy.sheet.contract} /> : null}
          {sheet === null ? null : <TakeDown wishKey={wishKey} copy={copy.sheet.down} onDown={show} />}
          {view.over ? null : <p className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>{copy.sheet.keep}</p>}
        </div>
      </WishPiece>
    </>
  );
}

function Closed({ text, copy, over, bellHref, newyearHref }: { text: string; copy: WishSheetCopy; over: boolean; bellHref: string; newyearHref: string }): JSX.Element {
  return (
    <WishPiece>
      <div className="grid gap-5 py-6 text-center">
        <h1 className={`${KR_HEADLINE} text-balance`}>{text}</h1>
        <a href={over ? newyearHref : bellHref} className={KR_PRIMARY_BUTTON}>
          {over ? copy.closed.newyear : copy.closed.bell}
        </a>
      </div>
    </WishPiece>
  );
}

function SendWish({ pageUrl, image, kakaoKey, copy, label, note, quiet }: { pageUrl: string; image: string; kakaoKey: string | null; copy: WishSheetCopy; label: string; note?: string; quiet: boolean }): JSX.Element {
  return <ShareLink copy={copy.sheet} label={label} url={pageUrl} text={copy.sheet.sendText} image={image} kakaoKey={kakaoKey} quiet={quiet} uxKeys={{ pass: "ux.wish.01.send", copy: "ux.wish.01.copy" }} note={note} tagged />;
}

/** 링크를 받은 사람의 화면이다. 접힌 한지와 제목과 「펴 보기」 만 먼저 보인다. 이 화면에서는 1,000원 소원지를 권하지 않는다. */
function Guest({
  wishKey,
  title,
  whom,
  sheet,
  pageUrl,
  image,
  kakaoKey,
  bellHref,
  copy,
  reload,
}: {
  wishKey: string;
  title: string;
  whom: number;
  sheet: Sheet | null;
  pageUrl: string;
  image: string;
  kakaoKey: string | null;
  bellHref: string;
  copy: WishSheetCopy;
  reload: ReactNode;
}): JSX.Element {
  const [pressed, setPressed] = useState(false);
  const open = pressed && sheet !== null;

  return (
    <>
      <WishStage sheets={[{ whom, body: sheet?.body ?? null, open }]} />
      <WishPiece>
        <div className="grid gap-2.5">
          {/* 접힌 때의 제목 높이가 편 뒤의 제목과 횟수를 더한 높이와 같다. 그래서 펴도 단추가 제자리에 있다. */}
          <h1 className={`${open ? `${KR_LABEL} -mb-2.5` : `${KR_HEADLINE} flex min-h-12 items-center justify-center`} text-center text-balance`}>{title}</h1>
          {pressed && reload !== null ? (
            reload
          ) : open ? (
            <Opened wishKey={wishKey} sheet={sheet} bellHref={bellHref} copy={copy}>
              {sheet.opened ? <SendWish {...{ pageUrl, image, kakaoKey, copy }} label={copy.sheet.sendOther} quiet /> : null}
            </Opened>
          ) : (
            // 글이 아직 오지 않았으면 오는 대로 펴진다.
            <Button aria-busy={pressed || undefined} onClick={() => setPressed(true)}>
              {copy.sheet.unfold}
            </Button>
          )}
        </div>
      </WishPiece>
    </>
  );
}

function Opened({ wishKey, sheet, bellHref, copy, children }: { wishKey: string; sheet: Sheet; bellHref: string; copy: WishSheetCopy; children: ReactNode }): JSX.Element {
  const target = { key: wishKey };
  const { count, done, trouble, sending, pray } = usePray({ id: sheet.id, target, prayed: sheet.prayed });
  const countRef = useRef<HTMLParagraphElement>(null);

  // 「펴 보기」 단추가 사라진 자리에서 초점이 길을 잃지 않게 한다.
  useEffect(() => countRef.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <p ref={countRef} tabIndex={-1} role="status" className={`${KR_BODY} text-center text-balance`}>
        {count > 0 ? fillBell(copy.pray.count, { n: count.toLocaleString("ko") }) : copy.pray.first}
      </p>
      {done ? (
        <a href={`${bellHref}#wish-line`} className={KR_PRIMARY_BUTTON}>
          {copy.sheet.wishToo}
        </a>
      ) : (
        // 「펴 보기」 와 같은 자리에 나온다. 두 번 두드린 둘째 누름이 비는 것으로 세지지 않게 한다.
        <Button aria-disabled={sending || undefined} onClick={(event) => (event.detail > 1 ? undefined : void pray())}>
          {copy.pray.button}
        </Button>
      )}
      <p role="status" className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>
        {trouble !== null ? copy.pray[trouble] : done ? copy.pray.done : copy.pray.privacy}
      </p>
      {children}
      <WishReport target={target} copy={copy.report} />
      <p className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>{copy.sheet.disclaimer}</p>
    </>
  );
}

function TakeDown({ wishKey, copy, onDown }: { wishKey: string; copy: WishSheetCopy["sheet"]["down"]; onDown(sheet: Sheet): void }): JSX.Element {
  const [asking, setAsking] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const boxRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    if (asking) {
      boxRef.current?.focus({ preventScroll: true });
      boxRef.current?.scrollIntoView?.({ block: "nearest" });
    } else openRef.current?.focus({ preventScroll: true });
  }, [asking]);

  const ask = (next: boolean) => {
    moved.current = true;
    setState("idle");
    setAsking(next);
  };
  const take = async () => {
    if (state === "sending") return;
    setState("sending");
    const sheet = await takeDownWish(wishKey);
    if (sheet === null) setState("failed");
    else onDown(sheet);
  };

  if (!asking) {
    return (
      <button ref={openRef} type="button" onClick={() => ask(true)} className={`${KR_LABEL} mx-auto inline-flex min-h-12 items-center px-4 underline underline-offset-4`}>
        {copy.open}
      </button>
    );
  }
  return (
    <div ref={boxRef} tabIndex={-1} className="grid scroll-mb-40 gap-3 border-t border-(--kr-seam-line) pt-4">
      <p className={`${KR_LABEL} text-balance`}>
        <LinkedText text={copy.warn} />
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" aria-disabled={state === "sending" || undefined} onClick={() => void take()}>
          {copy.yes}
        </Button>
        <Button variant="secondary" onClick={() => ask(false)}>
          {copy.no}
        </Button>
      </div>
      <p role="status" className={KR_LABEL}>
        {state === "failed" ? copy.failed : null}
      </p>
    </div>
  );
}
