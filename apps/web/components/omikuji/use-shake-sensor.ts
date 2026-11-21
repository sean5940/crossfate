"use client";

/**
 * 흔들기 센서 구독이다 (ADR-0035 2.6). `active` 인 동안 `devicemotion` 표본을 `shakeStep` 으로 쌓아 게이지를 알린다.
 *
 * 가속도 값은 이 안에서만 쓰고 밖으로는 게이지 숫자만 낸다. 게이지가 100 에 닿으면 구독을 끊어 뒤 표본을 버린다.
 * 값이 있는 표본이 SENSOR_SILENCE_MS 동안 하나도 오지 않으면 `onSilent` 를 부른다. 표본이 오면 그 시간을 다시 잰다.
 */

import { useEffect } from "react";

import { INITIAL_SHAKE, SENSOR_SILENCE_MS, shakeStep, type MotionSample } from "./gauge";

type Acceleration = { x: number | null; y: number | null; z: number | null } | null | undefined;

function sampleOf(event: Event): MotionSample {
  const motion = event as Event & { acceleration?: Acceleration; accelerationIncludingGravity?: Acceleration };
  const source = motion.acceleration ?? motion.accelerationIncludingGravity;
  return { x: source?.x ?? null, y: source?.y ?? null, z: source?.z ?? null };
}

export function useShakeSensor(active: boolean, onProgress: (gauge: number) => void, onSilent: () => void): void {
  useEffect(() => {
    if (!active) return;
    let shake = INITIAL_SHAKE;
    let silence = setTimeout(onSilent, SENSOR_SILENCE_MS);

    const stop = () => {
      clearTimeout(silence);
      window.removeEventListener("devicemotion", onMotion);
    };

    function onMotion(event: Event) {
      const sample = sampleOf(event);
      if (sample.x === null && sample.y === null && sample.z === null) return;
      clearTimeout(silence);
      silence = setTimeout(onSilent, SENSOR_SILENCE_MS);
      shake = shakeStep(shake, sample);
      if (shake.gauge >= 100) stop();
      onProgress(shake.gauge);
    }

    window.addEventListener("devicemotion", onMotion);
    return stop;
  }, [active, onProgress, onSilent]);
}
