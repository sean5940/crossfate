"use client";

/**
 * 「꾹 눌러서 뽑기」 누르고 있기다 (ADR-0035 2.6). 포인터를 누르고 있거나 포커스한 채 Space·Enter 를 누르고 있는 동안 게이지를 채운다.
 *
 * 진행 표시는 requestAnimationFrame 마다 실제 경과 시각으로 세고 완료는 setTimeout(HOLD_DURATION_MS) 이 정한다.
 * 프레임 간격 때문에 마지막 프레임이 100 에 못 닿아도 시간이 차면 뽑기가 나가게 하려는 것이다.
 * 다 차기 전에 떼면 `onRelease` 를 부르고 그 뒤로는 시간이 흘러도 세지 않는다.
 */

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";

import { HOLD_DURATION_MS, holdGauge } from "./gauge";

export interface HoldPressHandlers {
  onPointerDown(event: PointerEvent<HTMLButtonElement>): void;
  onPointerUp(): void;
  onPointerCancel(): void;
  onPointerLeave(): void;
  onKeyDown(event: KeyboardEvent<HTMLButtonElement>): void;
  onKeyUp(event: KeyboardEvent<HTMLButtonElement>): void;
  onBlur(): void;
  onContextMenu(event: { preventDefault(): void }): void;
}

const isHoldKey = (key: string) => key === " " || key === "Enter";

export function useHoldPress(onProgress: (gauge: number) => void, onRelease: () => void): HoldPressHandlers {
  const timers = useRef<{ frame: number; timeout: ReturnType<typeof setTimeout> } | null>(null);

  const stopTimers = () => {
    if (timers.current === null) return false;
    cancelAnimationFrame(timers.current.frame);
    clearTimeout(timers.current.timeout);
    timers.current = null;
    return true;
  };

  const start = () => {
    if (timers.current !== null) return;
    const startedAt = performance.now();
    const tick = () => {
      if (timers.current === null) return;
      onProgress(holdGauge(performance.now() - startedAt));
      timers.current.frame = requestAnimationFrame(tick);
    };
    const finish = () => {
      stopTimers();
      onProgress(100);
    };
    timers.current = { frame: requestAnimationFrame(tick), timeout: setTimeout(finish, HOLD_DURATION_MS) };
  };

  const release = () => {
    if (stopTimers()) onRelease();
  };

  // 누르는 도중 화면이 사라지면 남은 프레임·타이머를 멈춘다.
  useEffect(() => {
    const held = timers;
    return () => {
      if (held.current === null) return;
      cancelAnimationFrame(held.current.frame);
      clearTimeout(held.current.timeout);
    };
  }, []);

  return {
    onPointerDown: (event) => {
      event.currentTarget.setPointerCapture?.(event.pointerId);
      start();
    },
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: release,
    onKeyDown: (event) => {
      if (!isHoldKey(event.key)) return;
      // Space 의 기본 클릭을 막는다. 꾹 누르는 동안 되풀이되는 keydown 은 시간을 다시 세지 않는다.
      event.preventDefault();
      if (!event.repeat) start();
    },
    onKeyUp: (event) => {
      if (!isHoldKey(event.key)) return;
      event.preventDefault();
      release();
    },
    onBlur: release,
    onContextMenu: (event) => event.preventDefault(),
  };
}
