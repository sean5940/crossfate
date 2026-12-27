/** 다 풀린 판과 보내기다. 차례를 바꾸면 판·글·저장 그림이 따라 바뀌고 보내는 주소는 늘 내 이름의 획수다. */
import { useEffect, useRef, useState, type JSX } from "react";

import { matchStrokes, type Side } from "@crossfate/engines/name-match";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_LABEL, KR_READING } from "@/components/newyear/kr-ui";
import { copyShareUrl } from "@/components/omikuji/share-actions";
import { Button } from "@/components/ui/Button";
import type { NameMatchDeskCopy } from "@/content/name-match";
import { bandOf, cellsOf, fill, jamoText, nameTag, sumLine, type Person } from "@/lib/name-match/words";

import { HeldText } from "./HeldText";
import { nameKey } from "./keys";
import { NameBoard } from "./NameBoard";
import { DESK_COLUMNS, SideText, SumBelow } from "./parts";
import { SavePicture } from "./SavePicture";
import { SendBlank } from "./SendBlank";
import { WaysTable } from "./WaysTable";

export function NameResult({
  copy,
  mine,
  yours,
  pageUrl,
  path,
  birthHref,
  onEdit,
}: {
  copy: NameMatchDeskCopy;
  mine: Person;
  /** 받은 빈 칸이면 이름을 모르고 획수만 안다. */
  yours: Person;
  pageUrl: string;
  path: string;
  birthHref: string;
  onEdit: () => void;
}): JSX.Element {
  const received = yours.hangul === null;
  /** 받은 화면에서는 먼저 놓인 획수가 앞이다. */
  const opening: Side = received ? 1 : 0;
  const [ahead, setAhead] = useState<Side>(opening);
  const [swapped, setSwapped] = useState(false);
  const group = useRef<HTMLDivElement>(null);

  // 누른 단추가 사라지므로 포커스를 결과로 옮긴다. 휴대폰 자판이 닫히며 화면이 밀렸으면 판이 보이게 되돌린다.
  useEffect(() => {
    group.current?.focus({ preventScroll: true });
    if ((group.current?.getBoundingClientRect().top ?? 0) < 0) group.current?.scrollIntoView({ block: "start" });
  }, []);

  const people = [mine, yours] as const;
  const [first, second] = ahead === 0 ? [mine, yours] : [yours, mine];
  const { rows, percent } = matchStrokes(first.strokes, second.strokes);
  const back = matchStrokes(second.strokes, first.strokes).percent;
  const { board, result } = copy;
  const head = (person: Person) => fill(board.first, { name: person.shown });
  const line = result.lines[bandOf(percent)] ?? "";

  return (
    <div ref={group} tabIndex={-1} role="group" aria-label={result.group} className="outline-none!">
      <h1 className={KR_DISPLAY}>{copy.title}</h1>
      <div className="mt-1 flex items-center justify-between gap-3 min-[1100px]:max-w-[456px]">
        <p translate="no" className={`${KR_BRAND} min-w-0`}>
          <span className="inline-block">{nameTag(mine)}</span>
          {received ? null : (
            <>
              {" × "}
              <span className="inline-block">{nameTag(yours)}</span>
            </>
          )}
        </p>
        <Button variant="link" uxKey={nameKey("edit")} onClick={onEdit} className="shrink-0">
          {result.edit}
        </Button>
      </div>
      <div className={`${DESK_COLUMNS} mt-1`}>
        <div className="min-w-0">
          <NameBoard
            turn={ahead}
            cells={cellsOf(first, second)}
            below={rows.slice(1)}
            label={fill(board.label, { first: first.shown, percent, second: second.shown, back })}
            table={{ caption: board.table, row: (number) => fill(board.row, { number }) }}
            drop={swapped ? "swap" : "first"}
            left={<SideText name={head(first)} />}
            right={
              <button
                type="button"
                aria-label={fill(board.swapLabel, { name: second.shown, percent: back })}
                data-ux-key={nameKey("swap")}
                onClick={() => {
                  setAhead(ahead === 0 ? 1 : 0);
                  setSwapped(true);
                }}
                className="group/swap block size-full cursor-pointer focus-visible:outline-offset-[-4px]!"
              >
                <SideText name={head(second)} percent={back} swap />
              </button>
            }
          />
          {copy.desk.abroad?.sumBelow ? <SumBelow text={sumLine(copy.picture, first, second)} /> : null}
        </div>
        <div className="min-w-0">
          <div role="status">
            <p className={KR_READING}>
              <span className="sr-only">{`${fill(result.read, { percent })} `}</span>
              <HeldText text={line} />
            </p>
          </div>
          <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>{result.play}</p>
          <div className="mt-4">
            <SendBlank copy={result} strokes={mine.strokes} pageUrl={pageUrl} label={received ? result.sendBack : result.send} uxKey="send" />
            <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{result.sendNote}</p>
          </div>
          {received ? <Reply copy={result} text={fill(result.replyText, { percent, back })} /> : null}
          <SavePicture copy={copy} first={first} second={second} rows={rows} back={back} line={line} address={pageUrl.replace(/^https?:\/\//, "")} />
        </div>
      </div>

      <div className={`mt-8 gap-y-8! ${DESK_COLUMNS}`}>
        <Strokes title={copy.strokes.title} people={people} />
        {mine.hangul === null || yours.hangul === null ? null : (
          <WaysTable copy={copy.ways} heads={people.map(head)} names={[mine.hangul, yours.hangul]} now={ahead} />
        )}
      </div>
      {received ? (
        <a href={path} data-ux-key={nameKey("restart")} className={`${KR_LABEL} mt-4 inline-flex min-h-12 items-center underline underline-offset-4`}>
          {copy.desk.restart}
        </a>
      ) : null}
      <div className="mt-6 max-w-[480px]">
        <p className={KR_BODY}><HeldText text={result.birthNote} /></p>
        <Button variant="secondary" href={birthHref} uxKey={nameKey("birth")} className="mt-3">
          {result.birth}
        </Button>
      </div>
    </div>
  );
}

/** 이름마다 글자를 낱자로 풀어 획수를 보인다. 모르는 이름은 건너뛴다. */
function Strokes({ title, people }: { title: string; people: readonly Person[] }): JSX.Element {
  return (
    <section aria-labelledby="name-strokes">
      <h2 id="name-strokes" className={KR_BRAND}>
        {title}
      </h2>
      <div translate="no" data-ux-key={nameKey("strokes")} className="mt-2 grid grid-cols-2 gap-x-5">
        {people.map(({ hangul, strokes }, at) =>
          hangul === null ? null : (
            <ul key={at} className="border-t-2 border-(--kr-text)">
              {[...hangul].map((syllable, index) => (
                <li key={index} className={`${KR_LABEL} flex min-h-11 flex-wrap items-baseline gap-x-2 border-b border-(--kr-seam-line) py-2 tabular-nums`}>
                  <span className={KR_BRAND}>{syllable}</span>
                  <span className="font-bold">{strokes[index]}</span>
                  <span className="text-(--kr-text-muted)">= {jamoText(syllable)}</span>
                </li>
              ))}
            </ul>
          ),
        )}
      </div>
    </section>
  );
}

/** 보낸 사람에게 돌려줄 글이다. 주소도 이름도 넣지 않는다. */
function Reply({ copy, text }: { copy: NameMatchDeskCopy["result"]; text: string }): JSX.Element {
  const [notice, setNotice] = useState<"none" | "copied" | "denied">("none");
  return (
    <div className="mt-3">
      <Button variant="secondary" uxKey={nameKey("reply")} onClick={() => void copyShareUrl(text).then(setNotice)}>
        {copy.reply}
      </Button>
      <div role="status" className={KR_LABEL}>
        {notice === "none" ? null : <p className="mt-2">{notice === "copied" ? copy.replyCopied : copy.replyFailed}</p>}
        {notice === "denied" ? <p className={`${KR_BODY} mt-1 select-all`}>{text}</p> : null}
      </div>
    </div>
  );
}
