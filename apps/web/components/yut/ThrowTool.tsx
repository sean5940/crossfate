"use client";

/** 윷을 던지는 자리다. 결과는 누르는 순간 정하고 그림이 멈춘 뒤에 글을 띄운다. 던진 것은 이 화면에만 두고 어디에도 보내지 않는다. */
import { useEffect, useRef, useState, type JSX, type KeyboardEvent, type ReactNode } from "react";

import { KR_BODY, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { usePrefersReducedMotion } from "@/components/omikuji/use-reduced-motion";
import type { YutCopy } from "@/content/yut";
import { FLIGHT_MS, flightPlaces, restPlaces, type Rest } from "@/lib/yut/flight";
import { yutKey as key } from "@/lib/yut/paths";
import { LAYOUTS, nextLayout } from "@/lib/yut/poses";
import { orderWord, randomBits, readSticks, STEPS, throwFrom, turnsOf, type Sticks, type YutName } from "@/lib/yut/throw";

import { MatScene, SmallSticks } from "./Sticks";

/** 이보다 빨리 두 번 누른 것은 한 번으로 친다. */
const DOUBLE_PRESS_MS = 300;
const RECENT_TURNS = 5;
/** 던지기 전에 놓여 있는 모습이다. */
const FIRST: Sticks = [true, true, true, false];
/** 끗수 줄의 차례와 그림이다. */
const SCORE: readonly { name: YutName; up: Sticks }[] = [
  { name: "do", up: [true, false, false, false] },
  { name: "gae", up: [true, true, false, false] },
  { name: "geol", up: [true, true, true, false] },
  { name: "yut", up: [true, true, true, true] },
  { name: "mo", up: [false, false, false, false] },
];

interface Scene {
  layout: number;
  up: Sticks;
}

const restOf = ({ layout, up }: Scene): Rest => ({ layout: LAYOUTS[layout] ?? LAYOUTS[0]!, up });

export function ThrowTool({ copy, names, children }: { copy: YutCopy["tool"]; names: YutCopy["names"]; children: ReactNode }): JSX.Element {
  const reduced = usePrefersReducedMotion();
  const [backDo, setBackDo] = useState(true);
  const [throws, setThrows] = useState<readonly Sticks[]>([]);
  const [scene, setScene] = useState<Scene>({ layout: 0, up: FIRST });
  /** 떠 있는 동안에만 있다. */
  const [flight, setFlight] = useState<{ from: Scene; progress: number } | null>(null);
  const pressedAt = useRef(Number.NEGATIVE_INFINITY);
  const backBox = useRef<HTMLInputElement>(null);
  const flying = flight !== null;

  // 화면 코드가 붙기 전에 끈 것을 상태로 옮긴다.
  useEffect(() => {
    if (backBox.current !== null) setBackDo(backBox.current.checked);
  }, []);

  useEffect(() => {
    if (!flying) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = (now - start) / FLIGHT_MS;
      if (progress >= 1) return setFlight(null);
      setFlight((current) => (current === null ? null : { ...current, progress: Math.max(0, progress) }));
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [flying]);

  const press = () => {
    const now = performance.now();
    if (now - pressedAt.current < DOUBLE_PRESS_MS) return;
    pressedAt.current = now;
    if (flying) return setFlight(null);
    const { up } = throwFrom(randomBits(), backDo);
    setThrows([...throws, up]);
    setScene({ layout: nextLayout(scene.layout, randomBits()[0]), up });
    if (!reduced) setFlight({ from: scene, progress: 0 });
  };
  // 엔터를 누르고 있으면 던지기가 되풀이된다.
  const once = (event: KeyboardEvent) => {
    if (event.repeat) event.preventDefault();
  };

  const wordOf = (up: Sticks) => {
    const { name, back } = readSticks(up, backDo);
    return { name, word: back ? copy.back : names[name], moves: back ? copy.backMoves : copy.moves[name], mark: back ? copy.back : `${names[name]} ${STEPS[name]}` };
  };
  const landed = flying ? throws.slice(0, -1) : throws;
  const turns = turnsOf(landed);
  const last = flying ? undefined : landed.at(-1);
  const result = last === undefined ? null : wordOf(last);
  const chain = turns.at(-1) ?? [];
  const lineOf = (turn: readonly Sticks[]) => turn.map((up) => wordOf(up).mark).join(" + ");
  const places = flight === null ? restPlaces(restOf(scene)) : flightPlaces(restOf(flight.from), restOf(scene), flight.progress);

  return (
    <div data-ux-key={key("tool")} className="grid grid-cols-[minmax(0,1fr)] gap-2 min-[1100px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[1100px]:gap-8">
      <div className="grid min-w-0 content-start gap-2 min-[1100px]:gap-4">
        {/* 멍석은 단추의 덤이다. 자판과 화면 낭독기는 아래 단추를 쓴다. */}
        <div onClick={press} className="cursor-pointer touch-manipulation select-none [-webkit-tap-highlight-color:transparent]">
          <MatScene places={places} marked={backDo} className="block h-auto w-full overflow-visible" />
        </div>
        <div aria-hidden={result === null ? undefined : true} data-ux-key={key("result")} className="flex min-h-14 items-center gap-3">
          {result === null ? (
            flying ? null : (
              <p className={`${KR_LABEL} w-full text-center tabular-nums min-[1100px]:hidden`}>{SCORE.map(({ name }) => `${names[name]} ${STEPS[name]}`).join(" · ")}</p>
            )
          ) : (
            <>
              <p data-yut-word="" className={`${KR_HEADLINE} shrink-0 text-[40px]! leading-[48px]!`}>
                {result.word}
              </p>
              <div className="min-w-0">
                <p data-yut-moves="" className={`${KR_LABEL} font-bold! text-balance`}>
                  {result.moves}
                </p>
                {chain.length > 1 ? (
                  <p data-yut-chain="" className={`${KR_LABEL} tabular-nums`}>
                    {lineOf(chain)}
                  </p>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="grid min-w-0 content-start gap-2 min-[1100px]:gap-4">
        <ul aria-hidden="true" className="hidden border-t border-(--kr-seam-line) min-[1100px]:block">
          {SCORE.map(({ name, up }) => (
            <li
              key={name}
              data-now={result?.name === name ? "" : undefined}
              className={`${KR_BODY} flex min-h-11 items-center gap-4 border-b border-(--kr-seam-line) px-3 data-now:bg-(--kr-yeonchija) data-now:font-bold dark:data-now:bg-(--kr-jjok-night)`}
            >
              <span className="w-6 font-bold">{names[name]}</span>
              <SmallSticks up={up} className="h-9 w-auto" />
              <span className="ml-auto tabular-nums">{`${STEPS[name]}${copy.unit}`}</span>
            </li>
          ))}
        </ul>
        <p aria-live="polite" data-ux-key={key("live")} className="sr-only">
          {result === null ? "" : `${orderWord(landed.length)}, ${result.word}. ${result.moves}`}
        </p>
        <button type="button" onClick={press} onKeyDown={once} data-ux-key={key("throw")} className={`${KR_PRIMARY_BUTTON} touch-manipulation print:hidden`}>
          {copy.throw}
        </button>
        <noscript>
          <p className={KR_LABEL}>{copy.noScript}</p>
        </noscript>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-6 print:hidden">
          <label className={`${KR_LABEL} flex min-h-12 cursor-pointer items-center gap-3`}>
            <input
              ref={backBox}
              type="checkbox"
              role="switch"
              autoComplete="off"
              checked={backDo}
              onChange={(event) => setBackDo(event.target.checked)}
              data-ux-key={key("back")}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={
                "flex h-7 w-12 rounded-[4px] border-[1.5px] border-(--kr-text) p-0.5 peer-checked:justify-end peer-checked:bg-(--kr-jjok) dark:peer-checked:bg-(--kr-jagae) " +
                "*:bg-(--kr-text) peer-checked:*:bg-(--kr-saemosi) dark:peer-checked:*:bg-(--kr-ottchil) " +
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--kr-ottchil) dark:peer-focus-visible:outline-(--kr-jagae)"
              }
            >
              <span className="h-full w-5 rounded-[2px]" />
            </span>
            {copy.back}
          </label>
          <div className="min-w-0 py-1.5">
            <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{copy.recent}</p>
            {turns.length === 0 ? (
              <p className={KR_LABEL}>{copy.recentEmpty}</p>
            ) : (
              <ol data-ux-key={key("recent")} aria-label={copy.recent} reversed className="flex flex-wrap gap-x-4">
                {turns
                  .slice(-RECENT_TURNS)
                  .reverse()
                  .map((turn, index) => (
                    <li key={turns.length - index} className={`${KR_LABEL} tabular-nums`}>
                      {lineOf(turn)}
                    </li>
                  ))}
              </ol>
            )}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
