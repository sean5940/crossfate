"use client";

/**
 * 종 치는 화면이다. 단추나 종을 누르고 있으면 당목이 물러나고 놓으면 친다.
 * 혼자 치는 종은 울린 횟수를 브라우저 저장소에만 남긴다. 주소의 `n` 으로 넘겨받은 종이 있으면 그것이 먼저다.
 * 여럿이 치는 종(`room`)은 서버가 횟수를 세고 브라우저에는 내가 친 횟수만 남긴다.
 */
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type JSX, type KeyboardEvent, type PointerEvent } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { vibrate } from "@/components/omikuji/sound";
import { usePrefersReducedMotion } from "@/components/omikuji/use-reduced-motion";
import { Button } from "@/components/ui/Button";
import type { BellLine, BellPlayCopy, BellShareCopy } from "@/content/bell";
import { onBellSignal, sendBellSignal } from "@/lib/bell/bell-signal";
import { fillBell } from "@/lib/bell/fill";
import { createBellPainter } from "@/lib/bell/painter";
import { drawBellPicture } from "@/lib/bell/picture";
import { piecesOf } from "@/lib/bell/pieces";
import { createRoom, savedNumber, writeMine, writeNumber } from "@/lib/bell/room";
import { createBellSound, readBellSound, writeBellSound, type BellSound } from "@/lib/bell/sound";
import type { CalendarDay } from "@/lib/bell/when";
import { WISH_LAST_DAY } from "@/lib/bell/wish";

import { createBellEngine, type BellEngine } from "./bell-engine";
import { BELL_NIGHT } from "./bell-night";
import { BellClock } from "./BellClock";
import { BellShare } from "./BellShare";
import { BellStage } from "./BellStage";
import { SavePicture } from "./SavePicture";
import { focusSoon } from "./WishPicker";
import { WishWords } from "./WishWords";
import { useBellRoom } from "./use-bell-room";

/** 혼자 치던 종의 횟수를 남기는 자리다. */
const soloKey = (goal: number) => `bell:solo:${goal}`;
const isStrikeKey = (key: string) => key === " " || key === "Enter";
/** 남이 친 종은 조금 작게 울린다. */
const OTHERS_POWER = 0.6;

/**
 * 종 칸의 높이다. 화면에서 머리와 단추 아래 글(379)과 바닥에 붙은 것을 빼 종 바로 아래의 단추가 첫 화면에 들게 한다.
 * 낮은 휴대폰에서는 `--bell-min` 이 정한다.
 * 좁은 폭에서는 쿠키 안내가 내비 막대(81)를 덮어 둘 가운데 큰 것만 빼고, 폭 840 부터는 막대가 옆으로 가 안내만큼 더 뺀다.
 */
export const BELL_HEIGHT =
  "[--bell-below:max(81px,var(--consent-banner-h,0px))] min-[840px]:[--bell-below:calc(81px+var(--consent-banner-h,0px))] " +
  "h-[clamp(var(--bell-min),calc(100vh-379px-var(--bell-below)),620px)] " +
  "supports-[height:1svh]:h-[clamp(var(--bell-min),calc(100svh-379px-var(--bell-below)),620px)]";

/**
 * 종 칸이 가장 낮아질 수 있는 높이다. 첫 방문의 쿠키 안내가 떠 있어도 치는 단추와 그 아래 보내는 단추가 함께 보여야 한다.
 * 화면 높이 664 부터 240 이고 640 에서는 220 이다. 친구의 소원이 와 있으면 소원과 「같이 걸기」 까지 보이게 더 낮다.
 */
export const BELL_MIN = "[--bell-min:clamp(200px,calc(100vh-420px),240px)] supports-[height:1svh]:[--bell-min:clamp(200px,calc(100svh-420px),240px)]";
const BELL_MIN_WISH = "[--bell-min:184px]";

/** 아래 소원줄로 잇는 글이다. 친구가 보낸 소원이 있으면 `sent` 에 그 글이 온다. */
export interface BellWishDoor {
  open: string;
  join: string;
  sentLabel: string;
  sent: string | null;
  /** 그 글에서 줄을 바꿔도 되는 자리 */
  sentRow?: readonly string[];
}

export function BellPlay({
  copy,
  shareCopy,
  lines,
  goal,
  passed,
  limit,
  together = false,
  pageUrl,
  room = null,
  kakaoKey,
  fortuneHref,
  lunarNewYears,
  wishDoor = null,
  ceremony = null,
}: {
  copy: BellPlayCopy;
  shareCopy: BellShareCopy;
  lines: readonly BellLine[];
  goal: number;
  /** 넘겨받은 종이 이미 울린 횟수. 없으면 0 */
  passed: number;
  /** 여럿이 치는 종에서 한 사람이 칠 수 있는 횟수 */
  limit: number;
  /** 여럿이 이어 치는 종을 열 수 있다. 거짓이면 혼자 치고 주소로 넘긴다. */
  together?: boolean;
  /** 혼자 치는 종의 주소 */
  pageUrl: string;
  /** 여럿이 치는 종이면 그 아이디와 주소 */
  room?: { id: string; url: string } | null;
  kakaoKey: string | null;
  fortuneHref: string | null;
  lunarNewYears: readonly CalendarDay[];
  /** 소원줄이 닫혀 있으면 null */
  wishDoor?: BellWishDoor | null;
  /** 올해 타종 행사의 때를 알리는 한 줄과 그 안내 글의 자리다. 행사가 끝났거나 안내가 없는 언어면 null */
  ceremony?: { text: string; href: string } | null;
}): JSX.Element {
  const [count, setCount] = useState(passed);
  /** 지금 화면의 종이 넘겨받은 종이면 그 횟수다. 새 종이나 내가 치던 종이면 0 이다. */
  const [received, setReceived] = useState(passed);
  const [struck, setStruck] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const [painted, setPainted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [finalSeconds, setFinalSeconds] = useState<number | null>(null);
  /** 오늘 소원지를 걸었다. */
  const [wished, setWished] = useState(false);
  const reduced = usePrefersReducedMotion();
  const router = useRouter();

  const countRef = useRef(passed);
  const engineRef = useRef<BellEngine | null>(null);
  const soundRef = useRef<BellSound | null>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const strikerRef = useRef<HTMLImageElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  /** 내 몫을 다 쳤을 때 치는 단추 자리에 오는 글 */
  const nextRef = useRef<HTMLParagraphElement>(null);
  /** 치는 단추에 초점이 있다. 단추가 사라진 뒤에는 물어볼 수 없어 적어 둔다. */
  const strikeFocused = useRef(false);

  const roomId = room?.id ?? null;
  const [opening, setOpening] = useState(false);
  /** 여럿이 치는 종을 열지 못했다. 다시 누르는 동안에도 넘기는 단추를 남긴다. */
  const [roomOff, setRoomOff] = useState(false);

  /** 종을 울리고 횟수를 `next` 로 맞춘다. 마지막 번째면 크게 울리고 빛이 돈다. */
  const ring = useCallback(
    (next: number, power: number): boolean => {
      const completes = countRef.current < goal && next === goal;
      const strength = completes ? 1.3 : power;
      soundRef.current?.strike(strength);
      engineRef.current?.show(piecesOf(next, goal), strength);
      if (completes) engineRef.current?.shine();
      sendBellSignal({ kind: "ring", power: strength, newYear: false });
      countRef.current = next;
      setCount(next);
      setViewing(null);
      return completes;
    },
    [goal],
  );
  const onOthers = useCallback(
    (strikes: number) => {
      if (strikes <= countRef.current) return;
      engineRef.current?.echo(() => {
        if (strikes > countRef.current) ring(strikes, OTHERS_POWER);
      });
    },
    [ring],
  );
  /** 먼저 울려 둔 횟수를 서버의 답에 맞춘다. 소리는 다시 내지 않는다. */
  const onSettle = useCallback(
    (strikes: number, ok: boolean) => {
      if (ok && strikes <= countRef.current) return;
      countRef.current = strikes;
      setCount(strikes);
      engineRef.current?.show(piecesOf(strikes, goal), ok ? OTHERS_POWER : undefined);
      if (strikes === goal) engineRef.current?.shine();
    },
    [goal],
  );
  const { mine, failed, strike: strikeTogether, askSoon } = useBellRoom({ roomId, goal, initial: passed, onOthers, onSettle });

  const onImpact = useCallback(
    (power: number) => {
      const before = countRef.current;
      const next = Math.min(goal, before + 1);
      const completes = ring(next, power);
      vibrate(completes ? [90, 60, 180] : Math.round(30 + 50 * power));
      if (roomId === null) writeNumber(soloKey(goal), next);
      else if (before < goal) strikeTogether();
      // 넘겨받은 횟수만 주소에서 뗀다. 남겨 두면 새로 고칠 때 방금 친 것이 사라진다. 친구의 소원 번호는 남긴다.
      const url = new URL(window.location.href);
      if (url.searchParams.has("n")) {
        url.searchParams.delete("n");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      setStruck(true);
    },
    [goal, ring, roomId, strikeTogether],
  );

  /**
   * 새해 0시의 타종이다. 소리와 빛만 내고 횟수와 아래쪽 글은 그대로 둔다. 소원을 고르던 사람의 칸이 밀리지 않고
   * 여럿이 치는 종이 켜 둔 탭 수만큼 늘지 않는다.
   */
  const ringNewYear = () => {
    // 가려진 탭에서는 움직임이 멈춰 있어 나중에 돌아왔을 때 뒤늦게 울린다.
    if (document.visibilityState !== "visible") return;
    askSoon();
    engineRef.current?.echo(() => {
      soundRef.current?.strike(1);
      engineRef.current?.show(piecesOf(countRef.current, goal), 1);
      sendBellSignal({ kind: "ring", power: 1, newYear: true });
    });
  };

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
      const passedNow = passed > 0 && new URLSearchParams(window.location.search).has("n");
      const saved = roomId !== null || passedNow ? null : savedNumber(soloKey(goal));
      if (saved !== null) {
        countRef.current = Math.min(goal, saved);
        setCount(countRef.current);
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
  }, [goal, passed, roomId, onImpact]);

  useEffect(() => engineRef.current?.setReduced(reduced), [reduced]);

  useEffect(
    () =>
      onBellSignal((signal) => {
        if (signal.kind === "today") setWished(signal.hung);
      }),
    [],
  );

  useEffect(() => {
    const log = logRef.current;
    if (log !== null) log.scrollLeft = log.scrollWidth;
  }, [count]);

  const full = count >= goal;
  /** 여럿이 치는 종에서 내 몫을 다 쳤다. 다 찬 종은 몫과 상관없이 울려 볼 수 있다. */
  const turnOver = roomId !== null && !full && mine >= limit;
  // 누르고 있는 동안 남이 마지막을 채우면 단추가 사라져 손을 뗀 것을 모른다. 당겨 둔 당목을 놓아준다.
  useEffect(() => {
    if (full || turnOver) engineRef.current?.cancel();
    // 초점이 있던 단추가 글로 바뀌면 그 글로 옮긴다.
    if (turnOver && strikeFocused.current) focusSoon(nextRef);
    if (full || turnOver) strikeFocused.current = false;
  }, [full, turnOver]);

  /** 누르는 손짓 셋을 단추와 종이 함께 쓴다. */
  const press = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      soundRef.current?.unlock();
      if (event.button !== 0 || turnOver) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      engineRef.current?.pull();
    },
    onPointerUp() {
      soundRef.current?.unlock();
      if (!turnOver) engineRef.current?.release();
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
    onFocus() {
      strikeFocused.current = true;
    },
    onBlur() {
      strikeFocused.current = false;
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
    writeNumber(soloKey(goal), 0);
    if (roomId !== null) {
      router.push(new URL(pageUrl).pathname);
      return;
    }
    countRef.current = 0;
    setCount(0);
    setReceived(0);
    setStruck(false);
    setViewing(null);
    engineRef.current?.show(0);
  };

  /** 치던 횟수를 이어받은 종을 서버에 건다. 내가 친 만큼만 내 몫에서 뺀다. 넘겨받은 횟수는 친구가 친 것이다. */
  const openRoom = async () => {
    setOpening(true);
    const strikes = countRef.current;
    const id = await createRoom(goal, strikes);
    if (id === null) {
      setOpening(false);
      setRoomOff(true);
      return;
    }
    writeMine(id, Math.min(limit, strikes - received));
    const wish = new URLSearchParams(window.location.search).get("w");
    router.push(`${new URL(pageUrl).pathname}/${id}${wish === null ? "" : `?${new URLSearchParams({ w: wish })}`}`);
  };

  const draw = () => {
    const fontFamily = getComputedStyle(document.documentElement).getPropertyValue("--kr-font-serif") || "serif";
    return drawBellPicture({ title: copy.done, address: new URL(pageUrl).host + new URL(pageUrl).pathname, fontFamily });
  };

  /** 이 종에 이미 손을 댔다. 그러면 넘기기가 주인공이 된다. */
  const joined = struck || mine > 0;
  const shownAt = viewing ?? (joined || count > received ? count : null);
  const line = shownAt === null ? undefined : lines[shownAt - 1];
  const left = goal - count;
  const sentWish = wishDoor?.sent ?? null;
  /** 다 찬 종에서는 소원지 걸기가 주인공이다. 오늘 이미 걸었으면 그림 저장이 주인공이다. */
  const wishFirst = wishDoor !== null && !wished;
  /** 친구의 소원으로 온 사람이 먼저 종을 쳤다. 「같이 걸기」 를 큰 단추로 남기고 넘기는 단추를 그 아래에 작게 둔다. */
  const friendFirst = wishFirst && sentWish !== null && joined && !full;
  /** 혼자 치던 종을 여럿이 치는 종으로 열 수 있다. */
  const canOpenRoom = roomId === null && together;
  /** 넘겨받은 종이 이미 다 차 있었다. 울려 봐도 그대로라 아래 단추의 차례가 바뀌지 않는다. */
  const receivedDone = full && received >= goal;
  /** 다 찬 종을 받은 사람은 카드에서 새 종을 만들어 보라는 말을 보고 온다. 친구의 소원으로 왔으면 소원이 먼저다. */
  const newBellFirst = receivedDone && sentWish === null;
  const newBellButton = (
    <Button variant={newBellFirst ? "primary" : "secondary"} onClick={newBell} uxKey="ux.bell.01.new_bell">
      {copy.newBell}
    </Button>
  );
  /** 여럿이 치는 종에서 내 몫이 얼마인지 알리는 글이다. */
  const turnNote =
    roomId === null || full || turnOver ? null : (
      <p className={`${KR_LABEL} text-center`}>{fillBell(copy.together.turn, { limit, left: limit - mine })}</p>
    );
  /**
   * 소원 링크가 곧 종 링크라서 소원지를 건 뒤에는 이쪽 단추를 내린다. 여럿이 치는 종은 다음 사람을 불러야 하고
   * 그 종을 열지 못했으면 주소로 넘기라고 알리므로 작게 남긴다.
   * 여럿이 치는 종을 열 수 없는 때에는 이 단추만이 종을 넘기는 길이라 늘 남긴다.
   */
  const share = (quiet: boolean) =>
    wished && together && room === null && !roomOff ? null : (
      <BellShare copy={shareCopy} pageUrl={room?.url ?? pageUrl} strikes={count} goal={goal} kakaoKey={kakaoKey} quiet={quiet || wished} together={room !== null} />
    );

  return (
    <section className={BELL_NIGHT} aria-label={copy.heading}>
      <div className="relative z-10 flex items-start justify-between gap-3 px-5 pt-4">
        <div className="min-w-0">
          <h1 className={KR_BRAND}>{copy.heading}</h1>
          <BellClock
            copy={copy.clock}
            lunarNewYears={lunarNewYears}
            wishesUntil={wishDoor === null ? null : WISH_LAST_DAY}
            onNewYear={ringNewYear}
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
        className={`relative ${BELL_HEIGHT} ${sentWish === null ? BELL_MIN : BELL_MIN_WISH} cursor-pointer touch-pan-y select-none [container-type:size] [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]`}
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
        {finalSeconds === 0 ? (
          <p aria-hidden="true" className={`${KR_DISPLAY} pointer-events-none absolute inset-x-0 top-1/3 px-4 text-center text-[clamp(28px,8.4cqw,56px)]! leading-tight!`}>
            <WishWords text={copy.clock.firstDay} row={copy.clock.firstDayRow} />
          </p>
        ) : finalSeconds === null ? null : (
          <p aria-hidden="true" className={`${KR_DISPLAY} pointer-events-none absolute inset-x-0 top-1/3 text-center text-[112px] leading-none tabular-nums`}>
            {finalSeconds}
          </p>
        )}
      </div>

      <div className="relative mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)] gap-3 px-5 pb-6">
        {/* 이어서 두 번 눌러도 넘기기가 눌리지 않게 치는 단추는 늘 종 바로 아래 같은 자리에 둔다. */}
        {turnOver ? (
          <p ref={nextRef} tabIndex={-1} className={`${KR_BRAND} flex min-h-14 items-center justify-center text-center`}>
            {copy.together.next}
          </p>
        ) : null}
        {full || turnOver ? null : (
          <button
            type="button"
            {...press}
            {...keys}
            data-ux-key="ux.bell.01.strike"
            className={`${joined ? KR_SECONDARY_BUTTON : KR_PRIMARY_BUTTON} min-h-14 touch-manipulation select-none [-webkit-touch-callout:none]`}
          >
            {joined ? copy.strikeAgain : copy.strike}
          </button>
        )}
        {failed ? (
          <p role="alert" className={`${KR_LABEL} text-center text-balance`}>
            {copy.together.failed}
          </p>
        ) : null}

        {/* 덜 찬 종을 친 사람에게는 보내는 단추가 글보다 먼저다. 다 찬 종은 글이 먼저다. 이어 누르던 손가락이 닿는 자리에 단추가 오면 안 된다. */}
        {full || !joined ? null : (
          <>
            {friendFirst ? (
              <Button onClick={() => sendBellSignal({ kind: "go", pick: false })} uxKey="ux.bell.01.wish_join">
                {wishDoor?.join}
              </Button>
            ) : null}
            {canOpenRoom ? null : share(friendFirst)}
            {roomOff ? (
              <>
                {/* 누르던 단추 자리를 이 글이 덮는다. 다시 눌러도 공유 창이 열리지 않고 까닭이 바로 보인다. */}
                <p role="status" className={`${KR_LABEL} flex min-h-14 items-center justify-center text-center text-balance`}>
                  {copy.together.off}
                </p>
                {share(friendFirst)}
              </>
            ) : null}
            {canOpenRoom ? (
              <Button variant={roomOff || friendFirst ? "secondary" : "primary"} onClick={() => void openRoom()} disabled={opening} uxKey="ux.bell.01.together">
                {copy.together.start}
              </Button>
            ) : null}
            {turnNote}
          </>
        )}

        <div role="status" className="flex min-h-[112px] flex-col justify-center">
          {sentWish !== null && !wished && !struck && viewing === null ? (
            <div className="flex flex-col items-center text-center">
              <p className={`${KR_LABEL} text-(--kr-jagae)`}>{wishDoor?.sentLabel}</p>
              <p className={`${KR_BRAND} text-balance`}>
                <WishWords text={sentWish} row={wishDoor?.sentRow} />
              </p>
              {/* 다 찬 종에는 바로 아래에, 이미 친 종에는 바로 위에 같은 단추가 있다. */}
              {full || joined ? null : (
                <Button variant="link" onClick={() => sendBellSignal({ kind: "go", pick: false })} uxKey="ux.bell.01.wish_join">
                  {wishDoor?.join}
                </Button>
              )}
            </div>
          ) : line === undefined ? (
            <div className="text-center">
              {/* 타종 행사가 언제인지 보러 온 사람을 위한 한 줄이다. 치는 글보다 먼저 둬야 낮은 휴대폰의 첫 화면에 들어온다. 친구의 종을 받은 사람에게는 보이지 않는다. */}
              {ceremony === null || received > 0 ? null : (
                <a href={ceremony.href} data-ux-key="ux.bell.01.ceremony" className={`${KR_LABEL} inline-flex min-h-12 items-center break-keep text-balance underline underline-offset-4`}>
                  {ceremony.text}
                </a>
              )}
              <p className={KR_BODY}>{receivedDone ? copy.receivedDone : received > 0 ? fillBell(copy.received, { n: String(count), next: String(count + 1) }) : copy.intro}</p>
              <p className={`${KR_LABEL} mt-1 text-balance text-(--kr-text-muted)`}>{receivedDone ? copy.receivedDoneHint : copy.hint}</p>
            </div>
          ) : (
            <BellLineView copy={copy} line={line} done={full && viewing === null} />
          )}
        </div>

        {full ? (
          <>
            {newBellFirst ? newBellButton : null}
            {wishFirst ? (
              <Button variant={newBellFirst ? "secondary" : "primary"} onClick={() => sendBellSignal({ kind: "go", pick: sentWish === null })} uxKey="ux.bell.01.wish">
                {sentWish === null ? wishDoor?.open : wishDoor?.join}
              </Button>
            ) : null}
            <SavePicture copy={copy} draw={draw} fileName="crossfate-bell.png" variant={wishFirst || newBellFirst ? "secondary" : "primary"} uxKey="ux.bell.01.save" />
            {share(true)}
            {newBellFirst ? null : newBellButton}
            {fortuneHref === null ? null : (
              <Button variant="secondary" href={fortuneHref} uxKey="ux.bell.01.fortune">
                {copy.fortune}
              </Button>
            )}
          </>
        ) : joined ? null : (
          turnNote
        )}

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
