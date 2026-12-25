"use client";

/**
 * 여럿이 치는 종의 상태다. 내가 친 것은 서버에 보내고, 보고 있는 동안 남이 친 것을 물어 온다.
 * 화면은 답을 기다리지 않고 먼저 울린다. 서버의 답이 다르면 `onSettle` 로 바로잡는다.
 */
import { useCallback, useEffect, useRef, useState } from "react";

import { readMine, readRoom, roomPollDelay, strikeRoom, writeMine } from "@/lib/bell/room";

export interface BellRoom {
  /** 이 종에 내가 친 횟수 */
  mine: number;
  /** 마지막으로 친 것이 서버에 닿지 않았는가 */
  failed: boolean;
  strike(): void;
  /** 몇 초 안에 한 번 묻고 다시 자주 묻는다. 새해 0시처럼 모두가 함께 깨는 때에 부른다. */
  askSoon(): void;
}

/** 모두가 함께 깨는 때에 요청이 한꺼번에 몰리지 않게 흩는 폭(ms)이다. */
const SCATTER_MS = 4_000;

export function useBellRoom({
  roomId,
  goal,
  initial,
  onOthers,
  onSettle,
}: {
  /** 혼자 치는 종이면 null 이다. 이때는 아무것도 보내거나 묻지 않는다. */
  roomId: string | null;
  goal: number;
  /** 서버가 화면을 그릴 때의 횟수 */
  initial: number;
  /** 남이 쳐서 횟수가 늘었다. 부르는 쪽이 바뀌지 않는 함수를 준다. */
  onOthers(strikes: number): void;
  /** 내가 친 것의 답이 왔다. `ok` 가 거짓이면 그 타종은 없던 일이다. */
  onSettle(strikes: number, ok: boolean): void;
}): BellRoom {
  const [mine, setMine] = useState(0);
  const [failed, setFailed] = useState(false);
  const mineRef = useRef(0);
  const confirmed = useRef(initial);
  const wakeRef = useRef<() => void>(() => {});
  const askSoonRef = useRef<() => void>(() => {});

  const count = useCallback(
    (step: number) => {
      if (roomId === null) return;
      mineRef.current += step;
      writeMine(roomId, mineRef.current);
      setMine(mineRef.current);
    },
    [roomId],
  );

  const strike = useCallback(() => {
    if (roomId === null) return;
    count(1);
    setFailed(false);
    wakeRef.current();
    void strikeRoom(roomId).then((struck) => {
      if (struck === null || !struck.rung) count(-1);
      setFailed(struck === null);
      if (struck !== null) confirmed.current = Math.max(confirmed.current, struck.strikes);
      onSettle(confirmed.current, struck !== null);
    });
  }, [roomId, count, onSettle]);

  useEffect(() => {
    if (roomId === null) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let changedAt = Date.now();
    const schedule = () => {
      clearTimeout(timer);
      if (!live || document.visibilityState !== "visible" || confirmed.current >= goal) return;
      timer = setTimeout(() => void poll(), roomPollDelay(Date.now() - changedAt));
    };
    const poll = async () => {
      const strikes = await readRoom(roomId);
      if (!live) return;
      if (strikes !== null && strikes > confirmed.current) {
        confirmed.current = strikes;
        changedAt = Date.now();
        onOthers(strikes);
      }
      schedule();
    };
    const wake = () => {
      changedAt = Date.now();
      schedule();
    };
    const onVisibility = () => {
      clearTimeout(timer);
      if (document.visibilityState !== "visible") return;
      changedAt = Date.now();
      void poll();
    };
    wakeRef.current = wake;
    askSoonRef.current = () => {
      wake();
      if (!live || confirmed.current >= goal) return;
      clearTimeout(timer);
      timer = setTimeout(() => void poll(), Math.random() * SCATTER_MS);
    };
    const start = setTimeout(() => {
      mineRef.current = readMine(roomId);
      setMine(mineRef.current);
      schedule();
    }, 0);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      live = false;
      clearTimeout(start);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [roomId, goal, onOthers]);

  const askSoon = useCallback(() => askSoonRef.current(), []);

  return { mine, failed, strike, askSoon };
}
