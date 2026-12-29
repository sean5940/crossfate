"use client";

/**
 * 「같이 비는 소원지」 줄이다. 모두의 소원줄 아래에 한 줄 더 치고 옆으로 넘겨 본다.
 * 글은 화면이 뜬 뒤 따로 받는다. 걸린 것이 없으면 아무것도 그리지 않는다.
 * 이 화면에는 방문 통계가 돈다. 그래서 열쇠를 링크 주소로 적지 않고 누를 때만 쓴다.
 */
import { useEffect, useRef, useState, type JSX } from "react";
import { flushSync } from "react-dom";

import { KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type wishCopy from "@/content/wish/copy.ko.json";
import { fillBell } from "@/lib/bell/fill";
import { visibleLetters } from "@/lib/bell/own-wish";
import { wishPaper } from "@/lib/bell/wish";
import { WISH_WHOMS } from "@/lib/wish/product";
import type { WishOnLine } from "@/server/wish/wish-store";

import { PaperWords } from "./PaperWords";
import { WishReport } from "./WishReport";
import { openPage } from "./open-page";
import { usePray } from "./use-pray";
import { readWishLine } from "./wish-api";
import { PAPER_MARGIN, ROPE_WIDTH, ROPE_Y, paintRope, paperHeight, paperPicture, paperSize } from "./wish-canvas";
import { readMine } from "./wish-memory";

export type PrayLineCopy = Pick<typeof wishCopy, "line" | "pray" | "report"> & { closed: Pick<(typeof wishCopy)["closed"], "down"> };

/** 이 브라우저가 건 소원지에는 열쇠가 있다. 보는 사이에 내려간 종이는 글을 치우고 자리만 남긴다. */
type Paper = WishOnLine & { key?: string; gone?: true };

const SIZE = paperSize(132, 186, 14);
const HEIGHT = paperHeight(SIZE);
const titleOf = (whom: number) => WISH_WHOMS.find(({ no }) => no === whom)?.title ?? "";

export function PrayLine({ copy }: { copy: PrayLineCopy }): JSX.Element | null {
  const [papers, setPapers] = useState<readonly Paper[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const ropeRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      const wishes = await readWishLine();
      if (!live) return;
      const keys = new Map(readMine().map(({ id, key }) => [id, key]));
      const mine = wishes.filter(({ id }) => keys.has(id)).map((wish) => ({ ...wish, key: keys.get(wish.id) }));
      setPapers([...mine, ...wishes.filter(({ id }) => !keys.has(id))]);
    }, 0);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, []);

  const hung = papers.length > 0;
  useEffect(() => {
    if (!hung) return;
    paintRope(ropeRef.current, HEIGHT, SIZE.rope, [], SIZE);
    // 소원지 한 장에서 이 줄을 보러 왔다. 줄은 화면이 뜬 뒤에 그려져 브라우저가 찾아오지 못한다.
    if (window.location.hash !== "#pray-line") return;
    sectionRef.current?.scrollIntoView?.({ block: "center" });
    sectionRef.current?.focus({ preventScroll: true });
  }, [hung]);
  useEffect(() => {
    if (chosen !== null) panelRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [chosen]);

  if (!hung) return null;
  const open = papers.find(({ id }) => id === chosen);
  const change = (id: string, next: (paper: Paper) => Paper) => setPapers((list) => list.map((paper) => (paper.id === id ? next(paper) : paper)));
  return (
    <section ref={sectionRef} tabIndex={-1} className="mt-9 outline-none" aria-labelledby="pray-line">
      <h2 id="pray-line" className={`${KR_BRAND} px-5`}>
        {copy.line.title}
      </h2>
      <p className={`${KR_LABEL} mt-0.5 px-5 text-(--kr-text-muted)`}>{copy.line.hint}</p>
      <div className="relative mt-2 overflow-hidden">
        <canvas ref={ropeRef} aria-hidden="true" className="absolute top-0 left-1/2 max-w-none -translate-x-1/2" style={{ width: ROPE_WIDTH, height: HEIGHT }} />
        {/* 옆으로 넘기는 칸이라 자판으로도 넘길 수 있게 초점을 받는다. */}
        <ul tabIndex={0} aria-labelledby="pray-line" className="relative flex overflow-x-auto px-3 pb-3 focus-visible:-outline-offset-2">
          {papers.map((paper) => (
            <HungPaper key={paper.id} paper={paper} copy={copy.line} pressed={paper.id === chosen} onPress={() => (paper.key === undefined ? setChosen(paper.id === chosen ? null : paper.id) : openPage(`/wish/${paper.key}`))} />
          ))}
        </ul>
      </div>
      <div ref={panelRef} className="mx-auto max-w-[560px] scroll-mb-40 px-5">
        {open === undefined ? null : (
          // 종이를 닫았다 다시 열어도 방금 더한 횟수가 남게 목록에 적는다. 놓인 차례는 그대로다.
          <PrayPanel key={open.id} paper={open} copy={copy} onPrayed={(prayed) => change(open.id, (paper) => ({ ...paper, prayed }))} onGone={() => change(open.id, ({ id, whom, prayed }) => ({ id, whom, prayed, folded: true, gone: true }))} />
        )}
      </div>
    </section>
  );
}

function HungPaper({ paper, copy, pressed, onPress }: { paper: Paper; copy: PrayLineCopy["line"]; pressed: boolean; onPress(): void }): JSX.Element {
  const { id, whom, folded, key } = paper;
  const small = folded || visibleLetters(paper.body).length > 21;
  return (
    <li className="relative shrink-0 snap-start text-center" style={{ width: SIZE.width + PAPER_MARGIN * 2 }}>
      <div className="relative bg-size-[100%_100%]" style={{ height: HEIGHT, backgroundImage: `url(${paperPicture(SIZE, wishPaper(whom), folded)})` }}>
        {folded ? null : (
          <div className="absolute flex items-center justify-center text-(--kr-ottchil)" style={{ left: PAPER_MARGIN + 10, right: PAPER_MARGIN + 10, top: ROPE_Y + 44, height: SIZE.length * 0.9 - 36 }}>
            <p id={`pray-${id}`} className={`${small ? "text-[13px] leading-[19px]" : "text-[15px] leading-[22px]"} max-w-full font-[family-name:var(--kr-font-serif)] font-bold text-balance`}>
              <PaperWords body={paper.body} />
            </p>
          </div>
        )}
      </div>
      <p id={`pray-${id}-who`} className={`${KR_CAPTION} px-1 text-balance ${pressed ? "text-(--kr-jagae)" : "text-(--kr-text-muted)"}`}>
        {key === undefined ? null : <span className="block font-bold text-(--kr-jagae)">{copy.mine}</span>}
        {titleOf(whom)}
      </p>
      {/* 쓴 글은 단추의 속성과 단추 안에 두지 않는다. 누른 곳을 기록하는 도구가 붙어도 글이 실리지 않는다. */}
      <button type="button" aria-labelledby={folded ? `pray-${id}-who` : `pray-${id} pray-${id}-who`} aria-pressed={key === undefined ? pressed : undefined} onClick={onPress} className="absolute inset-0 touch-manipulation focus-visible:-outline-offset-4 [-webkit-tap-highlight-color:transparent]" />
    </li>
  );
}

/** 줄에서 누른 종이다. */
function PrayPanel({ paper, copy, onPrayed, onGone }: { paper: Paper; copy: PrayLineCopy; onPrayed(count: number): void; /** 보는 사이에 내려갔다. */ onGone(): void }): JSX.Element {
  const { id, whom, folded } = paper;
  const goneRef = useRef<HTMLParagraphElement>(null);
  /** 누른 단추가 사라진 자리에서 초점이 길을 잃지 않게 한다. */
  const leave = () => {
    flushSync(onGone);
    goneRef.current?.focus({ preventScroll: true });
  };
  const { count, done, trouble, sending, pray } = usePray({ id, target: { id }, prayed: paper.prayed, onPrayed, onGone: leave });
  if (paper.gone) {
    return (
      <p ref={goneRef} tabIndex={-1} role="status" className={`${KR_LABEL} pt-3 text-center text-balance`}>
        {copy.closed.down}
      </p>
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pt-3">
      <div role="status" className="text-center">
        <p className={`${KR_LABEL} text-(--kr-jagae)`}>{titleOf(whom)}</p>
        {folded ? (
          <p className={`${KR_LABEL} mt-1 text-balance`}>{copy.line.folded}</p>
        ) : (
          <p className={`${KR_BRAND} mt-1 text-balance`}>
            <PaperWords body={paper.body} />
          </p>
        )}
        <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{count > 0 ? fillBell(copy.pray.count, { n: count.toLocaleString("ko") }) : copy.pray.first}</p>
      </div>
      <Button variant="secondary" aria-disabled={sending || done || undefined} className={sending ? "opacity-60" : undefined} onClick={() => void pray()}>
        {done ? copy.pray.done : copy.pray.button}
      </Button>
      <p role="status" className={`${KR_CAPTION} text-center text-balance text-(--kr-text-muted)`}>
        {trouble === null || trouble === "gone" ? copy.pray.privacy : copy.pray[trouble]}
      </p>
      {folded ? null : <WishReport target={{ id }} copy={copy.report} onGone={leave} />}
    </div>
  );
}
