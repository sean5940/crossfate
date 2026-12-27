"use client";

/**
 * 새해 소원지를 거는 「내 줄」 이다. 내가 건 종이와 친구가 보낸 종이만 한 줄에 걸린다.
 * 서버를 부르지 않는다. 건 것은 이 브라우저에만 남고 친구에게 보내는 주소에 소원 번호가 실린다. 직접 쓴 글은 실리지 않는다.
 * 저장소가 막힌 브라우저에서도 걸 수 있다. 이때는 새로 고치면 사라진다.
 */
import { useCallback, useEffect, useEffectEvent, useId, useMemo, useRef, useState, type JSX } from "react";

import { KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { usePrefersReducedMotion } from "@/components/omikuji/use-reduced-motion";
import { Button } from "@/components/ui/Button";
import { WishOffer } from "@/components/wish/WishOffer";
import type { BellPaperCopy, BellShareCopy } from "@/content/bell";
import { bellWishPreviewSrc } from "@/lib/bell/art";
import { onBellSignal, sendBellSignal } from "@/lib/bell/bell-signal";
import { fillBell } from "@/lib/bell/fill";
import { ownWishLimit } from "@/lib/bell/own-wish";
import { SECRET_WISH, slotBox, type WishLayout } from "@/lib/bell/wish";
import {
  friendBeside,
  friendsPaper,
  hangFriends,
  hangMine,
  hungOn,
  paperLayout,
  readPapers,
  writePapers,
  type HungPaper,
} from "@/lib/bell/wish-paper";
import { drawWishPicture } from "@/lib/bell/wish-picture";
import { LAST_WISH_DAY, localDay } from "@/lib/bell/wish-room";

import { BELL_NIGHT } from "./bell-night";
import { ShareLink, bellWishUrl } from "./BellShare";
import { dayText } from "./day-text";
import { SavePicture } from "./SavePicture";
import { createWishEngine, type WishEngine } from "./wish-engine";
import type { PaidWishSlots } from "./WishBoard";
import { WishCare } from "./WishCare";
import { WishPicker, focusSoon } from "./WishPicker";
import { WishWords } from "./WishWords";

/** 켜 둔 탭에서 날이 바뀌었는지 이만큼마다 본다. */
const DAY_CHECK_MS = 30_000;
const NONE: readonly HungPaper[] = [];

export function WishPaper({
  copy,
  shareCopy,
  locale,
  pageUrl,
  kakaoKey,
  sent,
  offer,
  prayLine,
}: PaidWishSlots & {
  copy: BellPaperCopy;
  shareCopy: BellShareCopy;
  locale: string;
  /** 보내는 주소의 바탕 */
  pageUrl: string;
  kakaoKey: string | null;
  /** 친구가 보낸 소원 번호 */
  sent: number | null;
}): JSX.Element {
  const { line, hang, share, wishes, rows, write } = copy;
  const [papers, setPapers] = useState(NONE);
  /** 이 기기의 날짜다. 브라우저 저장소를 읽기 전에는 비어 있다. */
  const [today, setToday] = useState("");
  const [justHung, setJustHung] = useState(false);
  const [picking, setPicking] = useState(false);
  /** 적고 있는 글이다. 걸릴 때까지 지우지 않는다. */
  const [draft, setDraft] = useState("");
  /** 줄에서 눌러 본 종이의 자리 */
  const [reading, setReading] = useState<number | null>(null);
  const [width, setWidth] = useState(390);
  const reduced = usePrefersReducedMotion();
  const id = useId();

  const papersRef = useRef(NONE);
  const dayRef = useRef("");
  /** 저장소에 남길 수 있다. 막혔으면 다시 읽지 않는다. 읽으면 방금 건 것이 사라진다. */
  const keepsRef = useRef(true);
  const engineRef = useRef<WishEngine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const chooseRef = useRef<HTMLParagraphElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const ready = today !== "";
  const todayAt = hungOn(papers, today);
  const canPick = ready && todayAt < 0 && today <= LAST_WISH_DAY;
  /** 오늘 걸 수 있으면 빈자리를 하나 비워 둔다. 걸어도 줄의 배치가 바뀌지 않는다. */
  const seats = papers.length + (canPick ? 1 : 0);
  const layout = useMemo(() => paperLayout(width, seats), [width, seats]);
  const shownAt = reading ?? (todayAt >= 0 ? todayAt : null);
  const shown = shownAt === null ? undefined : papers[shownAt];
  const mineCount = papers.filter(({ from }) => from === undefined).length;
  const wishText = (wish: number) => wishes[wish - 1] ?? "";
  const smooth = reduced ? "auto" : "smooth";

  const keep = useCallback((next: readonly HungPaper[]) => {
    papersRef.current = next;
    keepsRef.current = writePapers(next);
    setPapers(next);
  }, []);

  /** 날짜와 저장소를 다시 본다. 날이 바뀌었으면 또 걸 수 있고 다른 탭에서 걸었으면 여기에도 걸린다. */
  const look = useCallback(() => {
    const day = localDay(new Date());
    const saved = (keepsRef.current ? readPapers() : null) ?? papersRef.current;
    const changed = JSON.stringify(saved) !== JSON.stringify(papersRef.current);
    if (!changed && day === dayRef.current) return;
    if (changed) {
      papersRef.current = saved;
      setPapers(saved);
      setReading(null);
    }
    if (day !== dayRef.current) {
      // 0시가 지나도 방금까지 보던 내 소원지를 펼쳐 둔다. 보내기와 저장이 눈앞에서 사라지지 않는다.
      const before = hungOn(papersRef.current, dayRef.current);
      if (before >= 0) setReading((now) => now ?? before);
      dayRef.current = day;
      setToday(day);
      setJustHung(false);
    }
    sendBellSignal({ kind: "today", hung: hungOn(papersRef.current, day) >= 0 });
  }, []);

  /** 화면이 뜨면 남겨 둔 줄을 걸고 친구가 보낸 종이를 더한다. */
  const onStart = useEffectEvent(() => {
    look();
    if (sent === null) return;
    const before = papersRef.current, next = hangFriends(before, sent, dayRef.current);
    if (next !== before) keep(next);
    // 이미 나란히 걸어 두고 새로 고친 사람에게는 자기 소원지를 먼저 보인다.
    if (next !== before || hungOn(next, dayRef.current) < 0) setReading(friendsPaper(next, sent));
  });

  /** 종 쪽 단추를 눌러 내려온다. 친구와 같이 걸러 왔으면 그사이 다른 종이를 읽었어도 친구의 소원을 다시 펼친다. */
  const onGo = useEffectEvent((pick: boolean) => {
    const friend = sent === null ? -1 : friendsPaper(papersRef.current, sent);
    setPicking(pick);
    setReading(pick || friend < 0 ? null : friend);
    sectionRef.current?.scrollIntoView({ block: "start", behavior: smooth });
    focusSoon(pick ? chooseRef : resultRef);
  });

  useEffect(() => {
    const canvas = canvasRef.current, holder = holderRef.current;
    if (canvas === null || holder === null) return;
    const engine = createWishEngine(canvas, {
      layoutOf: paperLayout,
      letterOf: (wish) => ({ text: wishes[wish - 1] ?? "", rows: rows?.[wish - 1] }),
    });
    engineRef.current = engine;
    const watcher = new ResizeObserver(([entry]) => {
      const next = Math.round(entry?.contentRect.width ?? 0);
      if (next === 0) return;
      engine.resize(next, window.devicePixelRatio);
      setWidth(next);
    });
    watcher.observe(holder);
    const unlisten = onBellSignal((signal) => {
      if (signal.kind === "go") {
        onGo(signal.pick);
      } else if (signal.kind === "ring") {
        if (signal.newYear) {
          engine.brighten();
          look();
        }
        engine.strike(signal.power);
      }
    });
    const start = setTimeout(() => onStart(), 0);
    const timer = setInterval(look, DAY_CHECK_MS);
    document.addEventListener("visibilitychange", look);
    window.addEventListener("storage", look);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
      window.removeEventListener("storage", look);
      unlisten();
      watcher.disconnect();
      engine.stop();
    };
  }, [look, wishes, rows]);

  useEffect(() => engineRef.current?.setReduced(reduced), [reduced]);
  useEffect(() => {
    engineRef.current?.setRow(
      1,
      papers.map(({ wish }) => wish),
      justHung ? todayAt : undefined,
      seats,
    );
    engineRef.current?.setMine(todayAt < 0 ? null : todayAt);
  }, [papers, justHung, todayAt, seats]);
  useEffect(() => engineRef.current?.highlight(reading === null ? null : (papers[reading]?.wish ?? null)), [reading, papers]);

  const openPicker = () => {
    setPicking(true);
    setReading(null);
    requestAnimationFrame(() => pickerRef.current?.scrollIntoView({ block: "start", behavior: smooth }));
    focusSoon(chooseRef);
  };

  const pick = (wish: number, own?: string) => {
    look();
    const before = papersRef.current, next = hangMine(before, wish, dayRef.current, own);
    if (next !== before) {
      keep(next);
      setDraft("");
    }
    setJustHung(next !== before);
    setPicking(false);
    setReading(null);
    sendBellSignal({ kind: "today", hung: true });
    // 종 쪽 단추가 내려가 줄이 올라간 뒤에 움직인다.
    requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: "start", behavior: smooth }));
    focusSoon(resultRef);
  };

  const sheetOf = ({ wish, own }: HungPaper) => ({ wish, letter: own === undefined ? { text: wishText(wish), rows: rows?.[wish - 1] } : { text: own, own: true } });
  const draw = (paper: HungPaper, at: number) => {
    const fontFamily = getComputedStyle(document.documentElement).getPropertyValue("--kr-font-serif") || "serif";
    const { host, pathname } = new URL(pageUrl);
    const side = friendBeside(papers, at);
    const friend = side === null ? undefined : papers[side === "left" ? at - 1 : at + 1];
    const pair = friend === undefined ? [paper] : side === "left" ? [friend, paper] : [paper, friend];
    return drawWishPicture({ sheets: pair.map(sheetOf), place: copy.picture, address: host + pathname, fontFamily });
  };
  const sendAndSave = (paper: HungPaper, at: number, quiet: boolean) => (
    <>
      <ShareLink
        copy={shareCopy}
        label={share.pass}
        url={bellWishUrl(pageUrl, paper.wish)}
        text={paper.wish === SECRET_WISH ? share.secretText : fillBell(share.text, { wish: wishText(paper.wish) })}
        image={bellWishPreviewSrc(locale, paper.wish)}
        kakaoKey={kakaoKey}
        quiet={quiet}
        uxKeys={{ pass: "ux.bell.02.send", copy: "ux.bell.02.copy" }}
        note={paper.own === undefined ? undefined : write.share}
      />
      <SavePicture key={`${paper.day}-${papers.length}`} copy={share} draw={() => draw(paper, at)} fileName="crossfate-wish.png" variant="secondary" uxKey="ux.bell.02.save" />
    </>
  );

  /** 줄 아래에서 지금 알려 줄 한 가지다. */
  const message = (): JSX.Element | null => {
    const note = `${KR_LABEL} text-balance text-(--kr-text-muted)`;
    if (shown !== undefined && shownAt !== null) {
      const own = friendBeside(papers, shownAt) === "left" ? hang.beside : hang.hung;
      const label = shown.from === "friend" ? hang.sent : shownAt === todayAt ? own : fillBell(hang.hungOn, { date: dayText(locale, shown.day) });
      return (
        <>
          <p className={`${KR_LABEL} text-(--kr-jagae)`}>{label}</p>
          <p className={`${justHung && shownAt === todayAt ? KR_HEADLINE : KR_BRAND} max-w-full text-balance`}>
            <WishWords text={wishText(shown.wish)} row={rows?.[shown.wish - 1]} own={shown.own} />
          </p>
          <WishCare own={shown.own} copy={write.care} />
        </>
      );
    }
    if (!canPick) return null;
    const empty = papers.length === 0;
    return (
      <>
        <p className={`${KR_BRAND} text-balance`}>{empty ? line.empty : line.today}</p>
        <p className={note}>{empty ? line.emptyHint : line.tapHint}</p>
      </>
    );
  };

  const privacy = <p className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>{hang.privacy}</p>;
  const back = (
    <Button
      variant="secondary"
      onClick={() => {
        setReading(null);
        focusSoon(resultRef);
      }}
      uxKey="ux.bell.02.mine"
    >
      {hang.back}
    </Button>
  );
  const open = (
    <Button onClick={openPicker} uxKey="ux.bell.02.open">
      {hang.open}
    </Button>
  );

  /** 읽고 있는 종이마다 할 수 있는 일이다. */
  const forFriends = (friend: HungPaper) =>
    canPick ? (
      <>
        <Button onClick={() => pick(friend.wish)} uxKey="ux.bell.02.join">
          {hang.join}
        </Button>
        <Button variant="secondary" onClick={openPicker} uxKey="ux.bell.02.other">
          {hang.other}
        </Button>
        {privacy}
      </>
    ) : todayAt < 0 ? null : (
      back
    );
  const forMine = (mine: HungPaper, at: number) =>
    at === todayAt ? (
      <>
        {sendAndSave(mine, at, false)}
        {today < LAST_WISH_DAY ? <p className={`${KR_LABEL} text-center text-(--kr-text-muted)`}>{hang.again}</p> : null}
        {offer === undefined ? null : <WishOffer copy={offer} own={mine.own} />}
      </>
    ) : (
      <>
        {canPick ? open : null}
        {sendAndSave(mine, at, true)}
        {todayAt < 0 ? null : back}
      </>
    );

  /** 친구의 종이와 내 종이가 크게 나란히 걸렸을 때만 누구 것인지 적는다. */
  const named = layout.letter !== undefined && papers.some(({ from }) => from === "friend");

  return (
    <section ref={sectionRef} className={`${BELL_NIGHT} scroll-mt-2 border-t-2 border-(--kr-seam-line) pt-5 pb-8`} aria-labelledby="wish-line">
      <div className="flex items-baseline justify-between gap-3 px-5">
        <h2 id="wish-line" className={KR_BRAND}>
          {line.heading}
        </h2>
        {mineCount < 2 ? null : <p className={`${KR_LABEL} shrink-0 tabular-nums text-(--kr-text-muted)`}>{fillBell(line.count, { n: mineCount })}</p>}
      </div>

      <div ref={holderRef} className="relative mt-2" style={{ height: layout.height }}>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
        <ol>
          {papers.map((paper, i) => (
            <li key={`${paper.from ?? "me"}-${paper.day}-${paper.wish}-${paper.own ?? ""}`}>
              {/* 직접 쓴 글은 단추의 속성과 단추 안에 두지 않는다. 누른 곳을 기록하는 도구가 붙어도 글이 실리지 않는다. */}
              {paper.own === undefined ? null : (
                <span id={`${id}-${i}`} hidden translate="no">
                  {fillBell(line.minePaper, { wish: paper.own })}
                </span>
              )}
              <button
                type="button"
                aria-label={paper.own === undefined ? fillBell(paper.from === "friend" ? line.friendPaper : line.minePaper, { wish: wishText(paper.wish) }) : undefined}
                aria-labelledby={paper.own === undefined ? undefined : `${id}-${i}`}
                aria-pressed={i === shownAt}
                onClick={() => {
                  setPicking(false);
                  setReading(i === todayAt ? null : i);
                }}
                className="absolute touch-manipulation [-webkit-tap-highlight-color:transparent]"
                style={slotBox(layout, i)}
              />
              {named ? (
                <span aria-hidden="true" className={`${KR_CAPTION} absolute bottom-0 -translate-x-1/2 text-(--kr-text-muted)`} style={{ left: layout.slots[i]?.x }}>
                  {paper.from === "friend" ? line.friend : line.mine}
                </span>
              ) : null}
            </li>
          ))}
        </ol>
        {canPick ? <TodaySlot layout={layout} label={line.here} onClick={openPicker} /> : null}
      </div>

      <div className="relative mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)] gap-3 px-5">
        <div ref={resultRef} role="status" tabIndex={-1} className="flex min-h-[88px] flex-col items-center justify-center gap-1 py-2.5 text-center">
          {message()}
        </div>
        {picking && canPick ? null : shown === undefined || shownAt === null ? (canPick ? open : null) : shown.from === "friend" ? forFriends(shown) : forMine(shown, shownAt)}
      </div>

      {picking && canPick ? (
        <WishPicker
          title={hang.choose}
          wishes={wishes}
          rows={rows}
          draft={{ copy: write, note: write.alone, limit: ownWishLimit(locale), text: draft, onText: setDraft, onHang: (own) => pick(SECRET_WISH, own) }}
          onPick={(wish) => pick(wish)}
          boxRef={pickerRef}
          titleRef={chooseRef}
        >
          {privacy}
        </WishPicker>
      ) : null}

      {prayLine}

      <div className={`${KR_CAPTION} mx-auto mt-4 max-w-[560px] px-5 text-center text-balance text-(--kr-text-muted)`}>
        <p>{line.until}</p>
        <p>{hang.disclaimer}</p>
      </div>
    </section>
  );
}

/** 오늘 걸 자리다. 점선 윤곽뿐이라 걸린 종이로 보이지 않는다. */
function TodaySlot({ layout, label, onClick }: { layout: WishLayout; label: string; onClick(): void }): JSX.Element | null {
  const slot = layout.slots.at(-1);
  if (slot === undefined) return null;
  const width = layout.paper.width * (layout.strip ?? 0.76);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      data-ux-key="ux.bell.02.here"
      className={`${KR_LABEL} absolute touch-manipulation text-(--kr-text-muted)`}
      style={{ left: slot.x - width / 2, top: slot.y - layout.rope * 0.7, width, height: layout.paper.length + layout.rope * 1.3 }}
    >
      <svg aria-hidden="true" viewBox="0 0 100 160" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeDasharray="5 5" className="absolute inset-0 size-full overflow-visible">
        <path vectorEffect="non-scaling-stroke" strokeWidth="1.5" d="M34 0H66V18L99 42V159H1V42L34 18Z" />
      </svg>
      {layout.letter === undefined ? null : <span className="absolute inset-x-2 top-[55%] text-center text-balance">{label}</span>}
    </button>
  );
}
