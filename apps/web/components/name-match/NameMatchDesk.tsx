"use client";

/**
 * 이름 둘을 넣으면 획수를 더해 내려가는 판이다. 받은 빈 칸(`#` 뒤의 획수)이면 내 이름만 묻는다.
 * 이름은 화면이 열린 동안 이 부품의 상태에만 있다. 주소, 저장소, 분석, 서버 어디에도 싣지 않는다.
 * `form` 과 입력칸의 `name` 을 두지 않아 스크립트가 붙기 전에 눌러도 이름이 주소로 나가지 않는다.
 */
import { useEffect, useId, useRef, useState, useSyncExternalStore, type JSX, type KeyboardEvent, type RefObject } from "react";

import { isSyllable, MIN_CELLS, matchStrokes, MAX_SYLLABLES } from "@crossfate/engines/name-match";

import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { FIELD_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { NameMatchDeskCopy } from "@/content/name-match";
import type { NameMatchLocale } from "@/i18n/name-match-locales";
import { readStrokes, SENT_ATTR } from "@/lib/name-match/link";
import { guessName, HANGUL_LOADERS, shownName, type GuessFault, type ToHangul } from "@/lib/name-match/to-hangul";
import { blankCells, cellsOf, fill, personOf, sumLine, type Person } from "@/lib/name-match/words";

import { HangulPicks } from "./HangulPicks";
import { HeldText } from "./HeldText";
import { nameKey } from "./keys";
import { NameBoard } from "./NameBoard";
import { NameResult } from "./NameResult";
import { DESK_COLUMNS, SideText, SumBelow } from "./parts";
import { SendBlank } from "./SendBlank";
import { WaysTable } from "./WaysTable";

const onHash = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

type Fault = GuessFault | "short" | "load";
type Seat = "mine" | "yours";

export function NameMatchDesk({
  locale,
  copy,
  pageUrl,
  path,
  birthHref,
  example,
}: {
  locale: NameMatchLocale;
  copy: NameMatchDeskCopy;
  /** 이 쪽의 절대 주소다. 보내는 주소에 쓴다. */
  pageUrl: string;
  /** 이 쪽의 경로다. */
  path: string;
  birthHref: string;
  /** 처음에 다 풀어 보이는 두 이름이다. */
  example: readonly [string, string];
}): JSX.Element {
  const { desk } = copy;
  const hash = useSyncExternalStore(onHash, () => window.location.hash, () => "");
  const sent = readStrokes(hash);
  const [typed, setTyped] = useState<Readonly<Record<Seat, string>>>({ mine: "", yours: "" });
  /** 조합이 끝난 글이다. 판에는 이것만 놓는다. */
  const [settled, setSettled] = useState<Readonly<Record<Seat, string>>>({ mine: "", yours: "" });
  /** 한글로 옮긴 후보 가운데 고른 차례다. */
  const [picked, setPicked] = useState<Readonly<Record<Seat, number>>>({ mine: 0, yours: 0 });
  const [toHangul, setToHangul] = useState<ToHangul | null>(null);
  const [typing, setTyping] = useState(false);
  const [fault, setFault] = useState<{ seat: Seat; kind: Fault } | null>(null);
  const [done, setDone] = useState<{ mine: Person; yours: Person; from: string } | null>(null);
  const mine = useRef<HTMLInputElement>(null);
  const yours = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const hint = useId();

  // 화면 코드가 붙기 전에 친 글자와 브라우저가 되살린 글자를 상태로 옮긴다.
  useEffect(() => {
    const early = { mine: mine.current?.value ?? "", yours: yours.current?.value ?? "" };
    if (early.mine === "" && early.yours === "") return;
    // 서버가 그린 칸에 사람이 이미 친 값은 붙은 뒤에만 읽을 수 있다
    setTyped(early);
    setSettled(early);
  }, []);

  const load = HANGUL_LOADERS[locale];
  useEffect(() => {
    // 받지 못하면 누를 때 한 번 더 받는다.
    void load?.().then((made) => setToHangul(() => made), () => undefined);
  }, [load]);

  // 언어를 바꾸는 링크는 경로만 안다. 받은 획수를 잃지 않게 누르는 순간 `#` 을 이어 붙인다.
  useEffect(() => {
    const keep = ({ target }: Event) => {
      const link = target instanceof Element ? target.closest<HTMLAnchorElement>("[data-language-links] a") : null;
      if (link !== null) link.hash = readStrokes(window.location.hash) === null ? "" : window.location.hash;
    };
    const events = ["pointerdown", "click"] as const;
    for (const name of events) document.addEventListener(name, keep, true);
    return () => {
      for (const name of events) document.removeEventListener(name, keep, true);
    };
  }, []);

  // 받은 화면을 그린 뒤에 표시를 떼어야 보통 첫 화면이 한 번도 비치지 않는다.
  const waiting = sent === null;
  useEffect(() => {
    if (waiting && readStrokes(window.location.hash) !== null) return;
    root.current?.closest(`[${SENT_ATTR}]`)?.removeAttribute(SENT_ATTR);
  }, [waiting]);

  const shown = done !== null && done.from === hash ? done : null;

  function fail(seat: Seat, kind: Fault) {
    setFault({ seat, kind });
    (seat === "mine" ? mine : yours).current?.focus();
  }

  function type(seat: Seat, value: string, composing: boolean) {
    setTyped((before) => ({ ...before, [seat]: value }));
    if (!composing) {
      if (value !== settled[seat]) setPicked((before) => ({ ...before, [seat]: 0 }));
      setSettled((before) => ({ ...before, [seat]: value }));
    }
    if (fault !== null) setFault(null);
  }

  async function go() {
    let reader = toHangul;
    if (load !== null && reader === null) {
      reader = await load().catch(() => null);
      if (reader === null) return fail("mine", "load");
      setToHangul(() => reader);
    }
    const person = (seat: Seat): Person | GuessFault => {
      const guess = guessName(typed[seat], reader, locale);
      if (!guess.ok) return guess.fault;
      const hangul = guess.options[picked[seat]] ?? guess.options[0]!;
      return personOf(hangul, shownName(typed[seat], hangul));
    };
    const me = person("mine");
    if (typeof me === "string") return fail("mine", me);
    let other: Person;
    if (sent === null) {
      const you = person("yours");
      if (typeof you === "string") return fail("yours", you);
      other = you;
    } else {
      other = { shown: copy.board.sender, hangul: null, strokes: sent };
    }
    if (me.strokes.length + other.strokes.length < MIN_CELLS) return fail("mine", "short");
    setFault(null);
    setDone({ mine: me, yours: other, from: hash });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글을 조합하는 중의 엔터는 글자를 끝내는 엔터다. 사파리는 `isComposing` 대신 229 를 준다.
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (event.currentTarget === mine.current && sent === null && typed.yours.trim() === "") yours.current?.focus();
    else void go();
  }

  if (shown !== null) {
    return (
      <NameResult
        key={hash}
        copy={copy}
        mine={shown.mine}
        yours={shown.yours}
        pageUrl={pageUrl}
        path={path}
        birthHref={birthHref}
        onEdit={() => setDone(null)}
      />
    );
  }

  const guesses = { mine: guessName(settled.mine, toHangul, locale), yours: guessName(settled.yours, toHangul, locale) };
  const mineHangul = guesses.mine.ok ? (guesses.mine.options[picked.mine] ?? guesses.mine.options[0]!) : null;
  /** 옮기는 자료를 받는 동안에는 틀렸다고 하지 않는다. */
  const waitingFor = (seat: Seat) => fault?.seat === seat || (load !== null && toHangul === null && !guesses[seat].ok);
  const field = (seat: Seat, ref: RefObject<HTMLInputElement | null>, label: string) => (
    <div className="min-w-0">
      <label className="block">
        <span className={`${KR_LABEL} mb-1.5 block`}>{label}</span>
        <input
          ref={ref}
          type="text"
          defaultValue={typed[seat]}
          maxLength={60}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint={seat === "mine" && sent === null ? "next" : "go"}
          aria-invalid={fault?.seat === seat || undefined}
          aria-describedby={hint}
          data-ux-key={nameKey(seat)}
          onChange={(event) => type(seat, event.currentTarget.value, (event.nativeEvent as InputEvent).isComposing)}
          onCompositionEnd={(event) => type(seat, event.currentTarget.value, false)}
          onKeyDown={onKeyDown}
          onFocus={() => setTyping(true)}
          onBlur={() => setTyping(false)}
          className={`${FIELD_CLASS} text-center ${load === null ? "text-[20px]!" : "px-2! text-[18px]!"}`}
        />
      </label>
      {load === null ? null : (
        <HangulPicks
          copy={desk}
          guess={waitingFor(seat) ? null : guesses[seat]}
          picked={picked[seat]}
          onPick={(at) => setPicked((before) => ({ ...before, [seat]: at }))}
          uxKey={seat === "mine" ? "mine_hangul" : "yours_hangul"}
        />
      )}
    </div>
  );

  return (
    <div ref={root}>
      <div data-name-wait="">
        <h1 className={KR_DISPLAY}>{sent === null ? copy.title : <HeldText text={desk.sentTitle} />}</h1>
        <p className={`${KR_BODY} mt-1`}>{sent === null ? desk.lead : desk.sentLead}</p>
      </div>
      <div className={`${DESK_COLUMNS} mt-4`}>
        <div className="min-w-0">
          <PatchGrid columns={1}>
            <Patch tone="kr-saemosi" weave className="px-4! pt-3! pb-4!">
              <div className="flex gap-3 [&>*]:flex-1">
                {field("mine", mine, desk.mine)}
                {sent === null ? <div data-name-two="">{field("yours", yours, desk.yours)}</div> : null}
              </div>
              <p id={hint} data-ux-key={nameKey("hint")} className={`mt-2 ${fault === null ? `${KR_CAPTION} text-(--kr-text-muted)` : `${FIELD_ERROR_CLASS} font-bold!`}`}>
                {fault === null ? desk.hint : fault.kind === "load" ? desk.abroad?.load : desk.faults[fault.kind]}
              </p>
              <Button uxKey={nameKey("go")} onClick={() => void go()} className="mt-3">
                {desk.go}
              </Button>
              {sent === null && mineHangul !== null ? (
                <SendBlank copy={copy.result} strokes={personOf(mineHangul).strokes} pageUrl={pageUrl} label={desk.blank} variant="link" uxKey="blank" />
              ) : null}
            </Patch>
          </PatchGrid>
          <div data-name-wait="" className="mt-5">
            {sent === null ? <Example copy={copy} names={example} /> : <Blank copy={copy} sent={sent} letters={mineHangul === null ? lettersOf(settled.mine) : [...mineHangul]} typing={typing} />}
          </div>
        </div>
        <div className="min-w-0">
          {sent === null ? (
            <div data-name-two="">
              <WaysTable copy={copy.ways} heads={desk.exampleNames.map((name) => fill(copy.board.first, { name }))} names={example} now={null} />
            </div>
          ) : (
            // `next/link` 는 `#` 만 없앨 때 화면을 바꾸지 않을 수 있어 보통 링크로 둔다.
            <a href={path} data-ux-key={nameKey("restart")} className={`${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4`}>
              {desk.restart}
            </a>
          )}
          <p className={`${KR_CAPTION} mt-4 text-(--kr-text-muted)`}>{desk.privacy}</p>
        </div>
      </div>
    </div>
  );
}

const lettersOf = (typed: string): string[] => [...typed.normalize("NFC")].filter(isSyllable).slice(0, MAX_SYLLABLES);

/** 끝까지 푼 보기다. 서버가 그린다. */
function Example({ copy, names }: { copy: NameMatchDeskCopy; names: readonly [string, string] }): JSX.Element {
  const { board, desk } = copy;
  const [first, second] = [personOf(names[0], desk.exampleNames[0]!), personOf(names[1], desk.exampleNames[1]!)];
  const { rows, percent } = matchStrokes(first.strokes, second.strokes);
  const back = matchStrokes(second.strokes, first.strokes).percent;
  return (
    <figure>
      <figcaption className={`${KR_LABEL} name-match-example mb-2`}><HeldText text={desk.example} /></figcaption>
      <NameBoard
        cells={cellsOf(first, second)}
        below={rows.slice(1)}
        label={fill(board.label, { first: first.shown, percent, second: second.shown, back })}
        table={{ caption: board.table, row: (number) => fill(board.row, { number }) }}
        left={<SideText name={fill(board.first, { name: first.shown })} />}
        right={<SideText name={fill(board.first, { name: second.shown })} percent={back} />}
      />
      {desk.abroad?.sumBelow ? <SumBelow text={sumLine(copy.picture, first, second)} /> : null}
    </figure>
  );
}

/** 받은 획수만 놓인 판이다. 치는 동안 칸이 줄었다 늘었다 하지 않게 빈 칸 수는 손을 뗀 뒤에 맞춘다. */
function Blank({ copy, sent, letters, typing }: { copy: NameMatchDeskCopy; sent: readonly number[]; letters: readonly string[]; typing: boolean }): JSX.Element {
  const count = typing || letters.length === 0 ? Math.max(sent.length, letters.length) : letters.length;
  const theirs = sent.map((strokes) => ({ side: 0 as const, strokes, letter: null }));
  const ours = blankCells(1, letters, count);
  const cells = Array.from({ length: Math.max(theirs.length, ours.length) }, (_, at) => [theirs[at], ours[at]]).flat().filter((cell) => cell !== undefined);
  return <NameBoard cells={cells} below={null} label={fill(copy.board.blankLabel, { strokes: sent.join(copy.board.comma) })} />;
}
