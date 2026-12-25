"use client";

/**
 * 혼자 치는 종이다. 단추나 종을 누르고 있으면 당목이 물러나고 놓으면 친다.
 * 판이 밝아도 이 구획만은 밤이다. 구획 안에서 글자·테두리 변수를 밤 색으로 바꿔 공통 단추를 그대로 쓴다.
 * 울린 횟수는 브라우저 저장소에만 남긴다. 주소의 `n` 으로 넘겨받은 종이 있으면 그것이 먼저다.
 */
import { useCallback, useEffect, useRef, useState, type JSX, type KeyboardEvent, type PointerEvent } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { vibrate } from "@/components/omikuji/sound";
import { usePrefersReducedMotion } from "@/components/omikuji/use-reduced-motion";
import { Button } from "@/components/ui/Button";
import type { BellLine, BellPlayCopy, BellShareCopy } from "@/content/bell";
import { fillBell } from "@/lib/bell/fill";
import { createBellPainter } from "@/lib/bell/painter";
import { drawBellPicture } from "@/lib/bell/picture";
import { piecesOf } from "@/lib/bell/pieces";
import { createBellSound, readBellSound, writeBellSound, type BellSound } from "@/lib/bell/sound";
import type { CalendarDay } from "@/lib/bell/when";

import { createBellEngine, type BellEngine } from "./bell-engine";
import { BellClock } from "./BellClock";
import { BellShare } from "./BellShare";
import { BellStage } from "./BellStage";
import { SavePicture } from "./SavePicture";

const COUNT_KEY = "bell:solo";
const isStrikeKey = (key: string) => key === " " || key === "Enter";

/** 이 브라우저에서 치던 횟수다. 남긴 것이 없거나 읽지 못하면 null 이다. */
function readCount(goal: number): number | null {
  try {
    const saved = globalThis.localStorage?.getItem(`${COUNT_KEY}:${goal}`) ?? null;
    if (saved === null) return null;
    const n = Number(saved);
    return Number.isInteger(n) && n > 0 ? Math.min(goal, n) : 0;
  } catch {
    return null;
  }
}

function writeCount(goal: number, n: number): void {
  try {
    globalThis.localStorage?.setItem(`${COUNT_KEY}:${goal}`, String(n));
  } catch {
    // 남기지 못하면 이번 방문 동안만 센다.
  }
}

const NIGHT =
  "relative -mx-4 overflow-hidden bg-(--kr-ottchil) text-(--kr-mosi) min-[840px]:mx-0 " +
  "[--kr-seam-line:var(--kr-seam-night)] [--kr-text-muted:var(--kr-mosi-muted)] [--kr-text:var(--kr-mosi)] " +
  "[&_:focus-visible]:outline-(--kr-jagae)!";

export function BellPlay({
  copy,
  shareCopy,
  lines,
  goal,
  passed,
  pageUrl,
  kakaoKey,
  fortuneHref,
  lunarNewYears,
}: {
  copy: BellPlayCopy;
  shareCopy: BellShareCopy;
  lines: readonly BellLine[];
  goal: number;
  /** 넘겨받은 종이 이미 울린 횟수. 없으면 0 */
  passed: number;
  pageUrl: string;
  kakaoKey: string | null;
  fortuneHref: string | null;
  lunarNewYears: readonly CalendarDay[];
}): JSX.Element {
  const [count, setCount] = useState(passed);
  /** 지금 화면의 종이 넘겨받은 종이면 그 횟수다. 새 종이나 내가 치던 종이면 0 이다. */
  const [received, setReceived] = useState(passed);
  const [struck, setStruck] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const [painted, setPainted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [finalSeconds, setFinalSeconds] = useState<number | null>(null);
  const reduced = usePrefersReducedMotion();

  const countRef = useRef(passed);
  const engineRef = useRef<BellEngine | null>(null);
  const soundRef = useRef<BellSound | null>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const strikerRef = useRef<HTMLImageElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logRef = useRef<HTMLOListElement>(null);

  const onImpact = useCallback(
    (power: number) => {
      const before = countRef.current;
      const next = Math.min(goal, before + 1);
      const completes = before < goal && next === goal;
      soundRef.current?.strike(completes ? 1.3 : power);
      vibrate(completes ? [90, 60, 180] : Math.round(30 + 50 * power));
      engineRef.current?.show(piecesOf(next, goal), completes ? 1.3 : power);
      if (completes) engineRef.current?.shine();
      countRef.current = next;
      writeCount(goal, next);
      // 넘겨받은 횟수를 주소에서 뗀다. 남겨 두면 새로 고칠 때 방금 친 것이 사라진다.
      if (window.location.search !== "") window.history.replaceState(null, "", window.location.pathname);
      setCount(next);
      setStruck(true);
      setViewing(null);
    },
    [goal],
  );

  useEffect(() => {
    const striker = strikerRef.current, bell = bellRef.current, halo = haloRef.current, canvas = canvasRef.current;
    if (striker === null || bell === null || halo === null || canvas === null) return;
    const engine = createBellEngine({ striker, bell, halo, onImpact });
    const sound = createBellSound(readBellSound());
    engineRef.current = engine;
    soundRef.current = sound;
    let live = true;
    const start = setTimeout(() => {
      setSoundOn(readBellSound());
      // 방금 넘겨받은 종이 아니면 지난번에 치던 종을 잇는다. 치면 주소의 `n` 을 떼므로 다른 쪽에 갔다 뒤로 오면
      // `passed` 는 남아 있어도 주소에는 `n` 이 없다. 주소에 `n` 이 있으면 남긴 횟수가 더 커도 받은 종이 먼저다.
      const mine = passed > 0 && new URLSearchParams(window.location.search).has("n") ? null : readCount(goal);
      if (mine !== null) {
        countRef.current = mine;
        setCount(mine);
        setReceived(0);
      }
      engine.show(piecesOf(countRef.current, goal));
      if (countRef.current === goal) engine.shine();
      sound.prepare();
      void createBellPainter(canvas).then((painter) => {
        if (!live || painter === null) return;
        engine.setPainter(painter);
        setPainted(true);
      });
    }, 0);
    // 화면 기억이 지워지면 정지 그림으로 돌아간다.
    const onLost = () => {
      engine.setPainter(null);
      setPainted(false);
    };
    const onTilt = (event: DeviceOrientationEvent) => {
      if (event.gamma !== null) engine.tilt(event.gamma / 35);
    };
    const watcher = new IntersectionObserver(([entry]) => engine.setVisible(entry?.isIntersecting ?? true));
    watcher.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLost);
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      live = false;
      clearTimeout(start);
      watcher.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("deviceorientation", onTilt);
      engine.stop();
      sound.close();
    };
  }, [goal, passed, onImpact]);

  useEffect(() => engineRef.current?.setReduced(reduced), [reduced]);

  useEffect(() => {
    const log = logRef.current;
    if (log !== null) log.scrollLeft = log.scrollWidth;
  }, [count]);

  /** 누르는 손짓 셋을 단추와 종이 함께 쓴다. */
  const press = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      soundRef.current?.unlock();
      engineRef.current?.pull();
    },
    onPointerUp() {
      soundRef.current?.unlock();
      engineRef.current?.release();
    },
    onPointerCancel() {
      engineRef.current?.cancel();
    },
    onContextMenu(event: { preventDefault(): void }) {
      event.preventDefault();
    },
  };
  const keys = {
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (!isStrikeKey(event.key)) return;
      event.preventDefault();
      if (event.repeat) return;
      soundRef.current?.unlock();
      engineRef.current?.pull();
    },
    onKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
      if (!isStrikeKey(event.key)) return;
      event.preventDefault();
      engineRef.current?.release();
    },
    onBlur() {
      engineRef.current?.cancel();
    },
    // 화면 낭독기는 누름 없이 click 만 보낸다. 손가락·마우스의 click 은 위에서 이미 쳤다.
    onClick(event: { detail: number }) {
      if (event.detail !== 0) return;
      soundRef.current?.unlock();
      engineRef.current?.tap();
    },
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    writeBellSound(next);
    soundRef.current?.unlock();
    soundRef.current?.setOn(next);
  };

  const newBell = () => {
    countRef.current = 0;
    writeCount(goal, 0);
    setCount(0);
    setReceived(0);
    setStruck(false);
    setViewing(null);
    engineRef.current?.show(0);
  };

  const draw = () => {
    const fontFamily = getComputedStyle(document.documentElement).getPropertyValue("--kr-font-serif") || "serif";
    return drawBellPicture({ title: copy.done, address: new URL(pageUrl).host + new URL(pageUrl).pathname, fontFamily });
  };

  const full = count >= goal;
  const shownAt = viewing ?? (struck || (count > 0 && received === 0) ? count : null);
  const line = shownAt === null ? undefined : lines[shownAt - 1];
  const left = goal - count;

  return (
    <section className={NIGHT} aria-label={copy.heading}>
      <div className="relative z-10 flex items-start justify-between gap-3 px-5 pt-4">
        <div className="min-w-0">
          <h1 className={KR_BRAND}>{copy.heading}</h1>
          <BellClock
            copy={copy.clock}
            lunarNewYears={lunarNewYears}
            onNewYear={() => {
              // 가려진 탭에서는 움직임이 멈춰 있어 나중에 돌아왔을 때 뒤늦게 울린다.
              if (document.visibilityState === "visible") engineRef.current?.tap();
            }}
            onFinal={setFinalSeconds}
          />
        </div>
        <button
          type="button"
          aria-pressed={soundOn}
          onClick={toggleSound}
          data-ux-key="ux.bell.01.sound"
          className={`${KR_LABEL} -mr-2 inline-flex min-h-12 shrink-0 items-center gap-1.5 px-2 text-(--kr-text-muted) aria-pressed:text-(--kr-text)`}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square">
            <path d={`M2.5 6H5l3.5-3v10L5 10H2.5z${soundOn ? "M11 5.5a3.5 3.5 0 0 1 0 5M13 3.5a6 6 0 0 1 0 9" : "M11 6l4 4M15 6l-4 4"}`} />
          </svg>
          {copy.sound}
        </button>
      </div>

      <div
        {...press}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          engineRef.current?.tilt(((event.clientX - box.left) / box.width) * 2 - 1);
        }}
        className="relative h-[clamp(320px,calc(100vh-460px-var(--consent-banner-h,0px)),620px)] supports-[height:1svh]:h-[clamp(320px,calc(100svh-460px-var(--consent-banner-h,0px)),620px)] cursor-pointer touch-pan-y select-none [container-type:size] [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]"
      >
        <BellStage
          pieces={piecesOf(count, goal)}
          alt={fillBell(copy.bellAlt, { n: String(count) })}
          painted={painted}
          bellRef={bellRef}
          strikerRef={strikerRef}
          haloRef={haloRef}
          canvasRef={canvasRef}
        />
        {finalSeconds === null ? null : (
          <p aria-hidden="true" className={`${KR_DISPLAY} pointer-events-none absolute inset-x-0 top-1/3 text-center text-[112px] leading-none tabular-nums`}>
            {finalSeconds}
          </p>
        )}
      </div>

      <div className="relative mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)] gap-3 px-5 pb-6">
        {/* 이어서 두 번 눌러도 넘기기가 눌리지 않게 치는 단추는 늘 종 바로 아래 같은 자리에 둔다. */}
        {full ? null : (
          <button
            type="button"
            {...press}
            {...keys}
            data-ux-key="ux.bell.01.strike"
            className={`${struck ? KR_SECONDARY_BUTTON : KR_PRIMARY_BUTTON} min-h-14 touch-manipulation select-none [-webkit-touch-callout:none]`}
          >
            {struck ? copy.strikeAgain : copy.strike}
          </button>
        )}

        <div role="status" className="flex min-h-[112px] flex-col justify-center">
          {line === undefined ? (
            <div className="text-center">
              <p className={KR_BODY}>{received > 0 && !full ? fillBell(copy.received, { n: String(count), next: String(count + 1) }) : copy.intro}</p>
              <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{copy.hint}</p>
            </div>
          ) : (
            <BellLineView copy={copy} line={line} done={full && viewing === null} />
          )}
        </div>

        {full ? (
          <>
            <SavePicture copy={copy} draw={draw} fileName="crossfate-bell.png" uxKey="ux.bell.01.save" />
            <BellShare copy={shareCopy} pageUrl={pageUrl} strikes={count} goal={goal} kakaoKey={kakaoKey} quiet />
            <Button variant="secondary" onClick={newBell} uxKey="ux.bell.01.new_bell">
              {copy.newBell}
            </Button>
            {fortuneHref === null ? null : (
              <Button variant="secondary" href={fortuneHref} uxKey="ux.bell.01.fortune">
                {copy.fortune}
              </Button>
            )}
          </>
        ) : struck ? (
          <BellShare copy={shareCopy} pageUrl={pageUrl} strikes={count} goal={goal} kakaoKey={kakaoKey} quiet={false} />
        ) : null}

        {count === 0 ? null : (
          <div>
            <p className={`${KR_LABEL} text-center text-(--kr-text-muted)`}>{full ? null : fillBell(copy.progress, { n: String(count), left: String(left) })}</p>
            <ol ref={logRef} aria-label={copy.log} className="mt-2 flex gap-[2px] overflow-x-auto pb-1">
              {lines.slice(0, count).map(({ n }) => (
                <li key={n} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={n === shownAt}
                    aria-label={fillBell(copy.nth, { n: String(n) })}
                    onClick={() => setViewing(n)}
                    className={`${KR_CAPTION} size-11 bg-(--kr-ottchil-raised) tabular-nums text-(--kr-text-muted) aria-pressed:bg-(--kr-jagae) aria-pressed:text-(--kr-ottchil)`}
                  >
                    {n}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

/** 그 번째에 정해진 글이다. 보내는 것 한 줄, 있으면 맞는 것 한 줄이다. */
function BellLineView({ copy, line, done }: { copy: BellPlayCopy; line: BellLine; done: boolean }): JSX.Element {
  return (
    <>
      <p className="flex items-baseline justify-center gap-2">
        <span className={KR_HEADLINE}>{done ? copy.done : fillBell(copy.nth, { n: String(line.n) })}</span>
        {done ? null : <span className={`${KR_CAPTION} text-(--kr-text-muted)`}>{copy.months[line.month - 1]}</span>}
      </p>
      <dl className="mx-auto mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
        <dt className={`${KR_CAPTION} pt-[3px] text-(--kr-text-muted)`}>{copy.send}</dt>
        <dd className={KR_BODY}>{line.send}</dd>
        {line.receive === undefined ? null : (
          <>
            <dt className={`${KR_CAPTION} pt-[3px] text-(--kr-jagae)`}>{copy.receive}</dt>
            <dd className={`${KR_BODY} text-(--kr-jagae)`}>{line.receive}</dd>
          </>
        )}
      </dl>
    </>
  );
}
