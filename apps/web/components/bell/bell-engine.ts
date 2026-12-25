/**
 * 당목과 종의 움직임이다. 브라우저에서만 쓴다.
 * 화면 상태(React)를 거치지 않고 요소의 `transform` 과 붓을 바로 움직여 누른 손과 어긋나지 않게 한다.
 */
import { STRIKER_GAP, STRIKER_SKEW } from "@/lib/bell/art";
import type { BellPainter } from "@/lib/bell/painter";

/** 앞 타종에서 다음 타종까지의 가장 짧은 사이(초) */
export const STRIKE_GAP_SECONDS = 1.6;
const PULL_FULL = 1.1;
/** 짧게 눌러도 이만큼은 물러났다 친다. */
const PULL_TAP = 0.5;
const SWING_SECONDS = 0.15;
const STRIKER_PERIOD = 2.3;
const BELL_PERIOD = 1.75;
const WAVE_SECONDS = 4.5;
/** 손을 떼고 이만큼 지나면 빛을 멈춰 전기를 아낀다. */
const IDLE_SECONDS = 14;
/** 기울기만으로 깨우면 빛이 따라오는 동안만 그린다. 휴대폰을 손에 들고만 있어도 신호가 끊이지 않는다. */
const TILT_SECONDS = 1.5;
/** 이만큼(기기 기울기로 1도쯤) 달라져야 다시 깨운다. */
const TILT_STEP = 0.03;

export interface BellEngineParts {
  striker: HTMLElement;
  bell: HTMLElement;
  halo: HTMLElement;
  /** 종에 닿은 순간이다. 힘은 0.55~1 이다. */
  onImpact(power: number): void;
}

export interface BellEngine {
  pull(): void;
  release(): void;
  cancel(): void;
  /** 짧게 한 번 친다. */
  tap(): void;
  /** 내가 치지 않은 타종이다. 당목이 닿는 순간 `onImpact` 대신 `then` 을 부른다. 내가 당기는 중이면 바로 부른다. */
  echo(then: () => void): void;
  setPainter(painter: BellPainter | null): void;
  /** 붙은 조각 수를 바꾼다. `power` 를 주면 당좌에서 물결이 퍼지며 붙는다. */
  show(pieces: number, power?: number): void;
  /** 다 찬 종에 빛이 돈다. */
  shine(): void;
  /** 손가락이나 기기를 기울인 정도(-1~1)다. */
  tilt(amount: number): void;
  /** 종이 화면 안에 있는지 알린다. 밖이면 기울기로 깨우지 않는다. */
  setVisible(visible: boolean): void;
  setReduced(reduced: boolean): void;
  stop(): void;
}

function spring(x: number, v: number, period: number, damping: number, dt: number): [number, number] {
  const w = (2 * Math.PI) / period;
  const next = v + (-w * w * x - 2 * damping * w * v) * dt;
  return [x + next * dt, next];
}

export function createBellEngine({ striker, bell, halo, onImpact }: BellEngineParts): BellEngine {
  let painter: BellPainter | null = null;
  let mode: "rest" | "pull" | "swing" = "rest";
  let released = false;
  let echoThen: (() => void) | null = null;
  let d = 0, dv = 0;
  let swingFrom = 0, swingAt = 0, power = 0;
  let angle = 0, av = 0;
  let pieces = 0, from = 0, wave = -1, wavePower = 0;
  let glow = 0, glowAt = -1;
  let drift = 0, lean = 0, leanTo = 0, visible = true;
  let readyAt = 0, awakeUntil = 0;
  let frame = 0, last = 0;
  let reduced = false;

  const paint = () => {
    painter?.draw({ pieces, from, wave, power: wavePower, phase: drift + lean * 0.45, glow });
    const skew = (Math.atan(-STRIKER_SKEW * d) * 180) / Math.PI;
    striker.style.transform = `skewX(${skew.toFixed(3)}deg)`;
    bell.style.transform = `rotate(${angle.toFixed(3)}deg)`;
    const pulse = wave < 0 ? 0 : Math.exp(-wave * 1.3) * wavePower;
    halo.style.opacity = Math.min(1, 0.5 + (pieces / 33) * 0.2 + pulse * 0.4 + glow * 0.3).toFixed(3);
  };

  const impact = (now: number) => {
    mode = "rest";
    released = false;
    readyAt = now + STRIKE_GAP_SECONDS;
    if (!reduced) {
      d = -STRIKER_GAP;
      dv = 1.1 + 1.5 * power;
      av -= (0.9 + 0.9 * power) * ((2 * Math.PI) / BELL_PERIOD);
    }
    if (!flushEcho()) onImpact(power);
  };

  const flushEcho = (): boolean => {
    const then = echoThen;
    echoThen = null;
    then?.();
    return then !== null;
  };

  const tick = (ms: number) => {
    const now = ms / 1000;
    const dt = Math.min(0.034, Math.max(0.001, now - last));
    last = now;
    if (mode === "pull") {
      d += (PULL_FULL - d) * (1 - Math.exp(-dt * (released ? 9 : 3.4)));
      dv = 0;
      if (released && d >= PULL_TAP && now >= readyAt - SWING_SECONDS) {
        mode = "swing";
        swingFrom = d;
        swingAt = now;
        power = 0.55 + 0.45 * Math.min(1, Math.max(0, (d - PULL_TAP) / (PULL_FULL * 0.93 - PULL_TAP)));
      }
    } else if (mode === "swing") {
      const t = Math.min(1, (now - swingAt) / SWING_SECONDS);
      d = swingFrom - (swingFrom + STRIKER_GAP) * t * t;
      if (t >= 1) impact(now);
    } else {
      [d, dv] = spring(d, dv, STRIKER_PERIOD, 0.3, dt);
    }
    [angle, av] = spring(angle, av, BELL_PERIOD, 0.17, dt);
    if (wave >= 0) {
      wave += dt;
      if (wave > WAVE_SECONDS) {
        wave = -1;
        from = pieces;
      }
    }
    if (glowAt >= 0) {
      const t = now - glowAt;
      glow = t > 9 ? 0.18 : 0.18 + 0.82 * Math.min(1, t / 0.7) * Math.exp(-Math.max(0, t - 1.4) * 0.55);
    }
    lean += (leanTo - lean) * (1 - Math.exp(-dt * 6));
    if (!reduced) drift += dt * (0.035 + glow * 0.3 + (wave >= 0 ? Math.exp(-wave) * 0.25 : 0));
    paint();

    const moving = mode !== "rest" || wave >= 0 || Math.abs(d) > 0.002 || Math.abs(dv) > 0.005 || Math.abs(angle) > 0.004 || Math.abs(av) > 0.01;
    frame = moving || now < awakeUntil ? requestAnimationFrame(tick) : 0;
  };

  const wake = (seconds = IDLE_SECONDS) => {
    awakeUntil = Math.max(awakeUntil, performance.now() / 1000 + seconds);
    if (frame !== 0) return;
    last = performance.now() / 1000;
    frame = requestAnimationFrame(tick);
  };

  const strikeStill = () => {
    const now = performance.now() / 1000;
    if (now < readyAt) return;
    power = 0.8;
    impact(now);
  };

  const engine: BellEngine = {
    pull() {
      if (mode === "swing" || reduced) return;
      // 남의 타종이 막 시작됐으면 그것을 먼저 끝내고 내 손을 따른다.
      flushEcho();
      mode = "pull";
      released = false;
      wake();
    },
    echo(then) {
      if (reduced || mode !== "rest") {
        then();
        return;
      }
      echoThen = then;
      mode = "pull";
      released = true;
      wake();
    },
    release() {
      if (reduced) {
        strikeStill();
        return;
      }
      if (mode === "pull") released = true;
    },
    cancel() {
      if (mode !== "pull" || released) return;
      mode = "rest";
    },
    tap() {
      engine.pull();
      engine.release();
    },
    setPainter(next) {
      painter = next;
      wake();
      paint();
    },
    show(next, strength) {
      if (strength === undefined || reduced) {
        from = next;
        wave = -1;
        if (next < 33) {
          glowAt = -1;
          glow = 0;
        }
      } else {
        from = Math.min(pieces, next);
        wave = 0;
        wavePower = strength;
      }
      pieces = next;
      wake();
    },
    shine() {
      glowAt = performance.now() / 1000;
      if (reduced) glow = 0.18;
      wake();
    },
    tilt(amount) {
      const next = Math.max(-1, Math.min(1, amount));
      if (reduced || !visible || Math.abs(next - leanTo) < TILT_STEP) return;
      leanTo = next;
      wake(TILT_SECONDS);
    },
    setVisible(next) {
      visible = next;
      // 움직이던 당목과 종은 제자리에 서고 나서 멈춘다.
      if (visible) wake();
      else awakeUntil = 0;
    },
    setReduced(next) {
      reduced = next;
      if (!next) return;
      mode = "rest";
      d = dv = angle = av = 0;
      wave = -1;
      from = pieces;
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
  return engine;
}
