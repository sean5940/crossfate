"use client";

/**
 * 모두의 소원줄이다. 종 아래 새끼줄 하나에 누구나 미리 써 둔 소원 하나를 고르거나 직접 써서 건다.
 * 서버에는 번호만 보낸다. 직접 쓴 글은 이 브라우저에만 남고 번호는 말로는 못 할 소원이라 모두의 줄에는 접힌 종이로 걸린다. 내가 건 것은 이 브라우저에만 남고 줄 아래에 따로 모아 보인다.
 * 줄을 불러오지 못하면 줄과 장수를 감추고 고르기·그림 저장·보내기만 남긴다. 종은 이 부품과 상관없이 늘 친다.
 */
import { useCallback, useEffect, useEffectEvent, useRef, useState, type JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { usePrefersReducedMotion } from "@/components/omikuji/use-reduced-motion";
import { Button } from "@/components/ui/Button";
import { WishOffer } from "@/components/wish/WishOffer";
import type { BellShareCopy, BellWishCopy } from "@/content/bell";
import { bellWishPreviewSrc } from "@/lib/bell/art";
import { onBellSignal, sendBellSignal } from "@/lib/bell/bell-signal";
import { needsCare } from "@/lib/bell/care";
import { fillBell } from "@/lib/bell/fill";
import { ownWishLimit } from "@/lib/bell/own-wish";
import { SECRET_WISH, currentRow, slotBox, wishLayout, wishPlace, type WishLayout } from "@/lib/bell/wish";
import { keepShared, myPapers, readPapers, writePapers, type HungPaper } from "@/lib/bell/wish-paper";
import { drawWishPicture } from "@/lib/bell/wish-picture";
import { LAST_WISH_DAY, hangWish, localDay, readMyWish, readWishes, writeMyWish, type MyWish, type WishBoard } from "@/lib/bell/wish-room";
import { nthWord, rowWord } from "@/lib/bell/wish-words";

import { BELL_NIGHT } from "./bell-night";
import { ShareLink, bellWishUrl } from "./BellShare";
import { MyPapers } from "./MyPapers";
import { SavePicture } from "./SavePicture";
import type { PaidWishSlots } from "./WishBoard";
import { WishCare } from "./WishCare";
import { SENDING_OWN, WishPicker, focusSoon } from "./WishPicker";
import { WishWords } from "./WishWords";
import { createWishEngine, type WishEngine } from "./wish-engine";

/** 보이는 탭에서만 이만큼마다 다시 묻는다. */
const POLL_MS = 60_000;

/** 고른 소원이다. 직접 쓴 글이면 `own` 에 글이 있고 번호는 늘 말로는 못 할 소원이다. */
type Choice = Pick<MyWish, "wish" | "own">;

export function WishLine({
  copy,
  shareCopy,
  locale,
  pageUrl,
  kakaoKey,
  sent,
  offer,
  prayLine,
}: PaidWishSlots & {
  copy: BellWishCopy;
  shareCopy: BellShareCopy;
  locale: string;
  /** 보내는 주소의 바탕. 여럿이 치는 종이면 그 종의 주소다. */
  pageUrl: string;
  kakaoKey: string | null;
  /** 친구가 보낸 소원 번호 */
  sent: number | null;
}): JSX.Element {
  const { line, hang, share, wishes, write } = copy;
  const [board, setBoard] = useState<WishBoard | null>(null);
  const [trouble, setTrouble] = useState<"none" | "busy" | "off">("none");
  const [mine, setMine] = useState<MyWish | null>(null);
  /** 이 브라우저에 남은 내 종이들. 내 줄에 걸었던 것도 있다. */
  const [papers, setPapers] = useState<readonly HungPaper[]>([]);
  const [today, setToday] = useState("");
  const [justHung, setJustHung] = useState(false);
  const [picking, setPicking] = useState(false);
  /** 보내고 답을 기다리는 소원 번호 */
  const [sending, setSending] = useState<number | null>(null);
  /** 줄에서 눌러 본 소원. 친구가 보낸 소원도 여기서 펼친다. */
  const [reading, setReading] = useState<number | null>(sent);
  /** 골랐지만 걸지 못한 소원. 줄이 살아나면 여기서 바로 건다. */
  const [kept, setKept] = useState<Choice | null>(null);
  /** 적고 있는 글이다. 걸릴 때까지 지우지 않는다. */
  const [draft, setDraft] = useState("");
  const [layout, setLayout] = useState<WishLayout>(() => wishLayout(390));
  const reduced = usePrefersReducedMotion();

  /** 지금 화면이 아는 날짜와 내 소원지다. 켜 둔 탭에서 날이 바뀌었는지 여기와 견준다. */
  const dayRef = useRef("");
  const mineRef = useRef<MyWish | null>(null);
  const papersRef = useRef<readonly HungPaper[]>([]);
  /** 지금까지 들은 가장 큰 장수다. 장수는 줄지 않으므로 이보다 작은 답은 늦게 온 옛 답이다. */
  const totalRef = useRef(0);
  const pickingRef = useRef(false);
  const engineRef = useRef<WishEngine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const chooseRef = useRef<HTMLParagraphElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const off = trouble === "off";
  const row = board === null ? null : currentRow(board.total, board.recent);
  const doneToday = mine !== null && mine.day === today;
  /** 화면에 내 것으로 보일 소원지다. 걸고 나서 날이 바뀌어 오늘 몫이 새로 생겨도 이번에 건 것은 보내기·저장과 함께 남긴다. */
  const hungWish = doneToday || justHung ? mine : null;
  const mineAt = mine === null ? null : wishPlace(mine.ordinal);
  const wishText = (wish: number) => wishes[wish - 1] ?? "";
  const countOf = (wish: number) => board?.counts[wish - 1] ?? 0;
  const smooth = reduced ? "auto" : "smooth";

  const choosePicking = useCallback((next: boolean) => {
    pickingRef.current = next;
    setPicking(next);
  }, []);

  const show = useCallback((next: WishBoard, hungOrdinal?: number) => {
    if (next.total < totalRef.current) return;
    totalRef.current = next.total;
    const { row: number, wishes: papers } = currentRow(next.total, next.recent);
    engineRef.current?.setRow(number, papers, hungOrdinal === undefined ? undefined : wishPlace(hungOrdinal).nth - 1);
    setBoard(next);
  }, []);

  /** 날짜를 다시 센다. 날이 바뀌었으면 또 걸 수 있게 하고 종 쪽에도 알린다. */
  const countDay = useCallback(() => {
    const day = localDay(new Date());
    if (day === dayRef.current) return;
    dayRef.current = day;
    mineRef.current = readMyWish() ?? mineRef.current;
    papersRef.current = readPapers() ?? papersRef.current;
    setPapers(papersRef.current);
    setMine(mineRef.current);
    setToday(day);
    sendBellSignal({ kind: "today", hung: mineRef.current?.day === day });
  }, []);

  /** 종 쪽 단추를 눌러 내려온다. 친구와 같이 걸러 왔으면 그사이 다른 종이를 읽었어도 친구의 소원을 다시 펼친다. */
  const onGo = useEffectEvent((pick: boolean) => {
    choosePicking(pick);
    setReading(pick ? null : sent);
    setKept(null);
    sectionRef.current?.scrollIntoView({ block: "start", behavior: smooth });
    focusSoon(pick ? chooseRef : resultRef);
  });

  useEffect(() => {
    const canvas = canvasRef.current, holder = holderRef.current;
    if (canvas === null || holder === null) return;
    const engine = createWishEngine(canvas);
    engineRef.current = engine;
    const watcher = new ResizeObserver(([entry]) => {
      const width = Math.round(entry?.contentRect.width ?? 0);
      if (width > 0) setLayout(engine.resize(width, window.devicePixelRatio));
    });
    watcher.observe(holder);
    const unlisten = onBellSignal((signal) => {
      if (signal.kind === "go") {
        onGo(signal.pick);
      } else if (signal.kind === "ring") {
        if (signal.newYear) {
          engine.brighten();
          countDay();
        }
        engine.strike(signal.power);
      }
    });

    let live = true;
    let known = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      clearTimeout(timer);
      countDay();
      const next = await readWishes();
      if (!live) return;
      if (typeof next === "object") {
        known = true;
        // 고르는 동안에는 위쪽 글과 줄을 그대로 둔다. 높이가 바뀌면 칸이 밀려 옆 소원이 눌린다.
        if (!pickingRef.current) {
          show(next);
          setTrouble("none");
        }
      } else if (!known && !pickingRef.current) setTrouble("off");
      clearTimeout(timer);
      if (document.visibilityState === "visible") timer = setTimeout(() => void poll(), POLL_MS);
    };
    const onVisibility = () => {
      clearTimeout(timer);
      if (document.visibilityState === "visible") void poll();
    };
    const start = setTimeout(() => void poll(), 0);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      live = false;
      clearTimeout(start);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      unlisten();
      watcher.disconnect();
      engine.stop();
    };
  }, [show, countDay]);

  useEffect(() => engineRef.current?.setReduced(reduced), [reduced]);
  useEffect(() => engineRef.current?.highlight(reading), [reading]);
  const mineSlot = mineAt !== null && row !== null && mineAt.row === row.row ? mineAt.nth - 1 : null;
  useEffect(() => engineRef.current?.setMine(mineSlot), [mineSlot]);

  const openPicker = () => {
    choosePicking(true);
    setReading(null);
    setKept(null);
    requestAnimationFrame(() => pickerRef.current?.scrollIntoView({ block: "start", behavior: smooth }));
    focusSoon(chooseRef);
  };

  const pick = async ({ wish, own }: Choice) => {
    if (sending !== null) return;
    // 누른 때의 날짜로 남긴다. 답을 기다리는 사이 0시가 지나도 새해 첫날 몫은 그대로 있어야 한다.
    const day = localDay(new Date());
    const already = readMyWish()?.day === day;
    if (!already) setSending(own === undefined ? wish : SENDING_OWN);
    const next = already ? null : await hangWish(wish);
    setSending(null);
    choosePicking(false);
    // 종 쪽 단추가 내려가 줄이 올라간 뒤에 움직인다.
    requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: "start", behavior: smooth }));
    focusSoon(resultRef);
    setReading(null);
    if (next === null) {
      // 다른 탭에서 오늘 몫을 이미 걸었다. 보내지 않고 그 장을 보인다.
      setKept(null);
      dayRef.current = "";
      countDay();
      return;
    }
    if (typeof next === "string") {
      setKept({ wish, own });
      setTrouble(next);
      return;
    }
    setKept(null);
    setDraft("");
    const hungNow: MyWish = { wish, ordinal: next.total, day, own };
    writeMyWish(hungNow);
    papersRef.current = keepShared(readPapers() ?? papersRef.current, wish, day, own);
    writePapers(papersRef.current);
    setPapers(papersRef.current);
    mineRef.current = hungNow;
    countDay();
    setMine(hungNow);
    setJustHung(true);
    setTrouble("none");
    show(next, next.total);
    sendBellSignal({ kind: "today", hung: day === dayRef.current });
  };

  const placeText = (ordinal: number) => {
    const at = wishPlace(ordinal);
    return fillBell(hang.hung, { row: rowWord(locale, at.row), nth: nthWord(locale, at.nth) });
  };
  const draw = ({ wish, own }: Choice, ordinal: number | null) => {
    const fontFamily = getComputedStyle(document.documentElement).getPropertyValue("--kr-font-serif") || "serif";
    const { host, pathname } = new URL(pageUrl);
    return drawWishPicture({
      sheets: [{ wish, letter: own === undefined ? { text: wishText(wish), rows: copy.rows?.[wish - 1] } : { text: own, own: true } }],
      place: ordinal === null ? line.heading : placeText(ordinal),
      address: host + pathname,
      fontFamily,
    });
  };
  /** 보내는 주소와 글에는 번호와 미리 써 둔 글만 싣는다. 직접 쓴 글은 저장하는 그림에만 적는다. */
  const keepOrSend = ({ wish, own }: Choice, ordinal: number | null, quiet: boolean) => {
    // 걸지 못한 내 글을 간직하는 길은 그림뿐이다. 보내기 대신 저장을 채운다.
    const saveFirst = own !== undefined && ordinal === null && !quiet;
    return (
      <>
        <ShareLink
          copy={shareCopy}
          label={share.pass}
          url={bellWishUrl(pageUrl, wish)}
          text={wish === SECRET_WISH ? share.secretText : fillBell(share.text, { wish: wishText(wish) })}
          image={bellWishPreviewSrc(locale, wish)}
          kakaoKey={kakaoKey}
          quiet={quiet || saveFirst}
          uxKeys={{ pass: "ux.bell.02.send", copy: "ux.bell.02.copy" }}
          note={own === undefined ? undefined : write.share}
        />
        <SavePicture key={`${wish}-${ordinal}-${own}`} copy={share} draw={() => draw({ wish, own }, ordinal)} fileName="crossfate-wish.png" variant={saveFirst ? "primary" : "secondary"} uxKey="ux.bell.02.save" />
      </>
    );
  };
  const sameText = (n: number) => fillBell(hang.same, { n: n.toLocaleString(locale) });

  /** 줄 아래에서 지금 알려 줄 한 가지다. */
  const message = (): JSX.Element | null => {
    const note = `${KR_LABEL} text-(--kr-text-muted)`;
    if (kept?.own !== undefined) {
      return (
        <>
          <p className={`${KR_BRAND} max-w-full text-balance`}><WishWords text="" row={undefined} own={kept.own} /></p>
          <p className={`${note} text-balance`}>{off ? write.off : trouble === "busy" ? hang.busy : write.folded}</p>
          <WishCare own={kept.own} copy={write.care} />
        </>
      );
    }
    const shown = kept?.wish ?? reading;
    if (shown !== null) {
      const count = countOf(shown);
      return (
        <>
          {shown === sent && kept === null ? <p className={`${KR_LABEL} text-(--kr-jagae)`}>{hang.sent}</p> : null}
          <p className={`${KR_BRAND} text-balance`}><WishWords text={wishText(shown)} row={copy.rows?.[shown - 1]} /></p>
          <p className={note}>{off ? hang.off : trouble === "busy" ? hang.busy : board === null ? null : count > 0 ? sameText(count) : hang.none}</p>
        </>
      );
    }
    if (hungWish !== null) {
      const mine = hungWish;
      return (
        <>
          <p className={`${KR_LABEL} text-(--kr-jagae)`}>{placeText(mine.ordinal)}</p>
          <p className={`${justHung ? KR_HEADLINE : KR_BRAND} max-w-full text-balance`}><WishWords text={wishText(mine.wish)} row={copy.rows?.[mine.wish - 1]} own={mine.own} /></p>
          {mine.own !== undefined ? <p className={note}>{write.folded}</p> : board === null ? null : <p className={note}>{countOf(mine.wish) > 1 ? sameText(countOf(mine.wish)) : hang.first}</p>}
          <WishCare own={mine.own} copy={write.care} />
        </>
      );
    }
    if (off) return <p className={KR_BODY}>{hang.off}</p>;
    if (row === null || board === null) return null;
    const empty = board.total === 0;
    return (
      <>
        <p className={KR_BRAND}>{empty ? line.empty : row.left === 0 ? line.rowFull : fillBell(line.left, { left: row.left })}</p>
        <p className={note}>{empty ? line.emptyHint : line.tapHint}</p>
      </>
    );
  };
  const canPick = !doneToday;
  /**
   * 1,000원 소원지를 권할 때다. 무료로 고르거나 읽거나 거는 동안에는 돈 이야기를 하지 않는다. 힘든 말을 적었거나 지난번에 그런 글을 걸었을 때도 같다.
   * 아직 걸지 않은 사람에게는 줄을 한 번 읽은 뒤에 보인다. 줄이 안 되는 때에 나타났다 사라지며 아래를 밀지 않는다.
   */
  const offering = !picking && kept === null && reading === null && !needsCare(draft) && !needsCare(mine?.own ?? "") && (hungWish !== null || (sent === null && board !== null && !off));
  /** 무엇이 남는지는 거는 단추가 있는 곳마다 함께 보인다. */
  const privacy = <p className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>{hang.privacy}</p>;
  /** 마지막 단이 비어 있으면 종이가 걸릴 자리만큼 글을 올린다. 작은 휴대폰에서도 줄과 단추가 함께 보인다. */
  const lastTier = layout.tiers.length - 1;
  const lastTierEmpty = lastTier > 0 && (row === null || (layout.slots[row.wishes.length - 1]?.tier ?? 0) < lastTier);
  const lineHidden = board === null && off;
  const spare = lineHidden ? 12 : lastTierEmpty ? -layout.paper.length * 0.5 : 0;

  return (
    <section ref={sectionRef} className={`${BELL_NIGHT} scroll-mt-2 border-t-2 border-(--kr-seam-line) pt-5 pb-8`} aria-labelledby="wish-line">
      <div className="flex items-baseline justify-between gap-3 px-5">
        <h2 id="wish-line" className={KR_BRAND}>
          {line.heading}
        </h2>
        {row === null || board === null || board.total === 0 ? null : (
          <p className={`${KR_LABEL} shrink-0 tabular-nums text-(--kr-text-muted)`}>{fillBell(line.total, { row: rowWord(locale, row.row), total: board.total.toLocaleString(locale) })}</p>
        )}
      </div>
      {board === null || board.eve === null || board.eve === 0 ? null : (
        <p className={`${KR_LABEL} mt-1 px-5 text-(--kr-text-muted)`}>{fillBell(line.eve, { n: board.eve.toLocaleString(locale) })}</p>
      )}

      <div ref={holderRef} className={`relative mt-2 ${lineHidden ? "hidden" : ""}`} style={{ height: layout.height }}>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
        {row === null ? null : (
          <ol>
            {row.wishes.map((wish, i) => (
              <li key={`${row.row}-${i}`}>
                <button
                  type="button"
                  aria-label={fillBell(line.paper, { nth: nthWord(locale, i + 1), wish: wishText(wish) })}
                  aria-pressed={reading === wish}
                  onClick={() => {
                    choosePicking(false);
                    setKept(null);
                    setReading(reading === wish ? null : wish);
                  }}
                  className="absolute touch-manipulation [-webkit-tap-highlight-color:transparent]"
                  style={slotBox(layout, i)}
                />
              </li>
            ))}
          </ol>
        )}
        {board?.total === 0 && !picking ? <EmptySlot layout={layout} label={line.here} onClick={openPicker} /> : null}
      </div>

      <div className="relative mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)] gap-3 px-5" style={{ marginTop: spare }}>
        {/* 남은 자리의 수는 남이 걸 때마다 바뀐다. 그때마다 소리 내어 읽지 않게 소원이나 알림을 보일 때만 알린다. */}
        <div ref={resultRef} role="status" aria-live={kept === null && reading === null && hungWish === null && !off ? "off" : "polite"} tabIndex={-1} className="flex min-h-[88px] flex-col items-center justify-center gap-1 text-center">
          {message()}
        </div>
        {kept === null || picking ? null : (
          <>
            {/* 줄이 살아나도 단추 자리는 그대로다. 누르려던 단추가 거는 단추로 바뀌지 않는다. */}
            <Button variant={off ? "secondary" : "primary"} onClick={() => void pick(kept)} disabled={sending !== null} uxKey="ux.bell.02.retry">
              {trouble === "none" ? hang.this : hang.retry}
            </Button>
            {keepOrSend(kept, null, !off)}
            <Button variant="secondary" onClick={openPicker} uxKey="ux.bell.02.other">
              {hang.other}
            </Button>
            {kept.own === undefined ? null : <p className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>{write.alone}</p>}
            {privacy}
          </>
        )}
        {hungWish === null || picking || kept !== null ? null : (
          <>
            {reading === null ? null : (
              <>
                {doneToday && today < LAST_WISH_DAY ? <p className={`${KR_LABEL} text-center text-balance text-(--kr-text-muted)`}>{hang.already}</p> : null}
                <Button
                  variant="secondary"
                  onClick={() => {
                    setReading(null);
                    focusSoon(resultRef);
                  }}
                  uxKey="ux.bell.02.mine"
                >
                  {hang.mine}
                </Button>
                <p className={`${KR_LABEL} mt-2 text-center text-balance`}>
                  <span className="text-(--kr-jagae)">{placeText(hungWish.ordinal)}</span>
                  <br />
                  <WishWords text={wishText(hungWish.wish)} row={undefined} own={hungWish.own} />
                </p>
              </>
            )}
            {keepOrSend(hungWish, hungWish.ordinal, canPick && reading !== null)}
            {doneToday && reading === null && today < LAST_WISH_DAY ? <p className={`${KR_LABEL} text-center text-(--kr-text-muted)`}>{hang.again}</p> : null}
          </>
        )}
        {!canPick || picking || kept !== null ? null : reading === null ? (
          <Button variant={hungWish === null ? "primary" : "secondary"} onClick={openPicker} uxKey="ux.bell.02.open">
            {off ? hang.choosing : hang.open}
          </Button>
        ) : (
          <>
            {/* 줄이 안 되는 때에는 위의 글이 권하는 저장과 보내기를 둔다. 건 소원지가 있으면 그 단추가 이미 위에 있다. */}
            {!off ? (
              <Button onClick={() => void pick({ wish: reading })} disabled={sending !== null} uxKey="ux.bell.02.join">
                {reading === sent ? hang.joinSent : hang.join}
              </Button>
            ) : hungWish === null ? (
              keepOrSend({ wish: reading }, null, false)
            ) : null}
            <Button variant="secondary" onClick={openPicker} uxKey="ux.bell.02.other">
              {hang.other}
            </Button>
            {off ? null : privacy}
          </>
        )}
        {offer !== undefined && offering ? <WishOffer copy={offer} own={hungWish?.own} fresh={hungWish === null} /> : null}
      </div>

      {picking && canPick ? (
        <WishPicker
          title={hang.choose}
          wishes={wishes}
          rows={copy.rows}
          draft={{ copy: write, note: write.note, limit: ownWishLimit(locale), text: draft, onText: setDraft, onHang: (own) => void pick({ wish: SECRET_WISH, own }) }}
          sending={sending}
          onPick={(wish) => void pick({ wish })}
          boxRef={pickerRef}
          titleRef={chooseRef}
        >
          {privacy}
        </WishPicker>
      ) : null}

      {prayLine}

      <MyPapers title={line.tied} papers={myPapers(papers)} wishes={wishes} rows={copy.rows} locale={locale} />

      <div className={`${KR_CAPTION} mx-auto mt-4 max-w-[560px] px-5 text-center text-balance text-(--kr-text-muted)`}>
        {off ? null : <p>{line.until}</p>}
        <p>{hang.disclaimer}</p>
      </div>
    </section>
  );
}

/** 한 장도 없을 때 첫 소원지가 걸릴 자리다. 점선 윤곽뿐이라 걸린 종이로 보이지 않는다. */
function EmptySlot({ layout, label, onClick }: { layout: WishLayout; label: string; onClick(): void }): JSX.Element | null {
  const slot = layout.slots[0];
  if (slot === undefined) return null;
  const { width, length } = layout.paper;
  return (
    <button
      type="button"
      onClick={onClick}
      data-ux-key="ux.bell.02.here"
      className={`${KR_LABEL} absolute flex items-end gap-2 text-(--kr-text-muted)`}
      style={{ left: slot.x - width / 2, top: slot.y - 6, height: length + 14 }}
    >
      <svg aria-hidden="true" viewBox="0 0 24 78" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 3.5" className="h-full" style={{ width }}>
        <path d="M7 1.5h10v15l4 7v52H3v-52l4-7zM5 18l14-3" />
      </svg>
      <span className="pb-1">{label}</span>
    </button>
  );
}
