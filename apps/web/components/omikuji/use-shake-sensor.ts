"use client";

/**
 * 흔들기 센서 구독이다 (ADR-0035 2.6). `active` 인 동안 `devicemotion` 표본을 `shakeStep` 으로 쌓아 게이지를 알린다.
 *
 * 가속도 값은 이 안에서만 쓰고 밖으로는 게이지 숫자만 낸다. 게이지가 100 에 닿으면 구독을 끊어 뒤 표본을 버린다.
 * 값이 있는 표본이 SENSOR_SILENCE_MS 동안 하나도 오지 않으면 `onSilent` 를 부른다. 표본이 오면 그 시간을 다시 잰다.
 * `onSample` 을 주면 값이 있는 표본마다 그 표본으로 부른다(산통 기울기, ADR-0056 2.1). 부르는 쪽은 표본을 저장하지 않는다.
 */

import { useEffect } from "react";

import { INITIAL_SHAKE, SENSOR_SILENCE_MS, shakeStep, type MotionSample } from "./gauge";

type Acceleration = { x: number | null; y: number | null; z: number | null } | null | undefined;

function sampleOf(event: Event): MotionSample {
  const motion = event as Event & { acceleration?: Acceleration; accelerationIncludingGravity?: Acceleration };
  const source = motion.acceleration ?? motion.accelerationIncludingGravity;
  const sample: MotionSample = { x: source?.x ?? null, y: source?.y ?? null, z: source?.z ?? null };
  // 중력 포함 값에서 왔을 때만 표시한다. 게이지 계산은 이 칸을 읽지 않는다.
  if (motion.acceleration == null && source != null) sample.gravity = true;
  return sample;
}

export function useShakeSensor(
  active: boolean,
  onProgress: (gauge: number) => void,
  onSilent: () => void,
  onSample?: (sample: MotionSample) => void,
): void {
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
      onSample?.(sample);
      shake = shakeStep(shake, sample);
      if (shake.gauge >= 100) stop();
      onProgress(shake.gauge);
    }

    window.addEventListener("devicemotion", onMotion);
    return stop;
  }, [active, onProgress, onSilent, onSample]);
}
