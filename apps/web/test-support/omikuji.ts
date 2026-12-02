/**
 * 오미쿠지 뽑기 인수 시험이 쓰는 시험 세계다 (ADR-0041 6절, 테스트 계획 1절 「시드」).
 *
 * 세 가지 저장소 세계를 만든다. `memory` 는 메모리 구현이고 `sqlite` 는 `sqliteD1()` 위 D1 구현이고 `file` 은 임시 디렉터리
 * 위 파일 구현이다.
 */

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { Fragment, createElement, type ReactElement } from "react";

import ResultNotFound from "@/app/[locale]/omikuji/result/[day]/[n]/not-found";
import SharedNotFound from "@/app/[locale]/omikuji/s/[shareId]/not-found";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { HOLD_DURATION_MS } from "@/components/omikuji/gauge";
import type { BucketSceneModule } from "@/components/omikuji/bucket-3d/load";
import type { BucketScene } from "@/components/omikuji/bucket-3d/scene";
import { RENDER_ARM_KEY, type RenderArm } from "@/components/omikuji/render-variant";
import { adModeEnv } from "@/test-support/ad-unlock";
import { AD_REWARDED_UNIT_PATH_ENV, MONETIZATION_MODE_ENV } from "@/server/ad-unlock/mode";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import { createD1DrawStore } from "@/server/omikuji/d1-draw-store";
import type { DrawRecord, DrawStore } from "@/server/omikuji/draw-store";
import { createFileDrawStore } from "@/server/omikuji/file-draw-store";
import { HYUNG_GRADES, OMIKUJI_GRADES, type OmikujiDrawIndex, type OmikujiGrade } from "@/server/omikuji/grades";
import { createMemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import type { OmikujiPageDeps } from "@/server/omikuji/result-view";
import { DRAW_TOKEN_COOKIE } from "@/server/omikuji/token";
import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";
import type { Clock } from "@/server/time";

export interface OmikujiTestWorld {
  store: DrawStore;
  clock: Clock & { set(at: Date): void };
}

/** 앞 증분 인수 시험의 운영 주소와 같은 값이다. `getSiteOrigin()` 은 환경값이 없으면 던지므로 쓰지 않는다. */
const TEST_SITE_ORIGIN = "https://crossfate.example";

/** 누르고 있기 시험이 시계를 앞당길 값이다. 게이지가 차는 때에서 한 프레임 넘겨야 경계에 걸리지 않는다. */
export const HOLD_ADVANCE_MS: number = HOLD_DURATION_MS + 50;

export function createOmikujiTestWorld(input: { now?: Date; db?: "sqlite" | "memory" | "file" } = {}): OmikujiTestWorld {
  let current = input.now ?? new Date("2026-12-01T01:00:00.000Z");
  const clock = {
    now: () => new Date(current.getTime()),
    set: (at: Date) => {
      current = new Date(at.getTime());
    },
  };
  const db = input.db ?? "memory";
  if (db === "sqlite") {
    return { store: createD1DrawStore(sqliteD1()), clock };
  }
  if (db === "file") {
    const dir = mkdtempSync(path.join(tmpdir(), "omikuji-world-"));
    return { store: createFileDrawStore(dir), clock };
  }
  return { store: createMemoryDrawStore(), clock };
}

/** 주지 않으면 그 단계에서 뽑히지 않는(retired) 글이 아닌 첫 글의 번호다. */
function defaultVerseNo(grade: OmikujiGrade): number {
  const verse = OMIKUJI_VERSES_KO[grade].find((item) => item.retired !== true);
  if (verse === undefined) throw new Error(`${grade} 단계에 뽑을 수 있는 글이 없다`);
  return verse.no;
}

/**
 * 그 토큰·날짜의 `drawIndex` 번째 뽑기를 저장소에 넣는다. 저장소가 회차를 차례로 매기므로 앞 회차가 비어 있으면
 * 보통 단계의 뽑기로 채운 뒤 넣는다. 그 회차가 이미 있으면 던진다.
 */
export async function seedOmikujiDraw(
  world: OmikujiTestWorld,
  input: { token: string; kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; verseNo?: number },
): Promise<DrawRecord> {
  const used = await world.store.countDraws(input.token, input.kstDay);
  if (used >= input.drawIndex) throw new Error(`${input.kstDay} ${input.drawIndex}번째 뽑기가 이미 있어 넣지 못했다`);
  let record: DrawRecord | null = null;
  for (let index = used + 1; index <= input.drawIndex; index++) {
    const isTarget = index === input.drawIndex;
    const grade = isTarget ? input.grade : "botong";
    const key = `seed-${input.token.slice(0, 8)}-${input.kstDay}-${index}`;
    const result = await world.store.issueDraw({
      drawId: key,
      requestKey: key,
      token: input.token,
      kstDay: input.kstDay,
      grade,
      verseNo: isTarget ? (input.verseNo ?? defaultVerseNo(grade)) : defaultVerseNo(grade),
      issuedAt: world.clock.now(),
    });
    if (result.kind !== "issued") throw new Error(`${input.kstDay} ${index}번째 뽑기를 넣지 못했다`);
    if (isTarget) record = result.record;
  }
  if (record === null) throw new Error("뽑기를 넣지 못했다");
  return record;
}

export function omikujiPageDeps(
  world: OmikujiTestWorld,
  input: { token?: string | null; siteOrigin?: string } = {},
): Partial<OmikujiPageDeps> {
  return {
    store: world.store,
    clock: world.clock,
    cookieHeader: input.token === undefined || input.token === null ? null : `${DRAW_TOKEN_COOKIE}=${input.token}`,
    siteOrigin: input.siteOrigin ?? TEST_SITE_ORIGIN,
  };
}

export interface StubAudioOptions {
  /** `play()` 가 끝나지 않는 Promise 를 돌려준다. */
  delay?: boolean;
  /** `play()` 가 `NotAllowedError` 로 reject 한다. */
  reject?: boolean;
}

/**
 * `globalThis.Audio` 를 기록용 대역으로 바꾼다 (ADR-0044 6절). `created` 는 `new Audio(src)` 의 src,
 * `plays` 는 `play()` 가 불린 src 다. `restore()` 가 앞 값을 되돌린다.
 */
export function stubAudio(options: StubAudioOptions = {}): { created: string[]; plays: string[]; restore(): void } {
  const created: string[] = [];
  const plays: string[] = [];
  const target = globalThis as { Audio?: unknown };
  const before = target.Audio;
  class StubAudio {
    src: string;
    preload = "";
    currentTime = 0;
    constructor(src = "") {
      this.src = src;
      created.push(src);
    }
    play(): Promise<void> {
      plays.push(this.src);
      if (options.delay === true) return new Promise<void>(() => {});
      if (options.reject === true) return Promise.reject(new DOMException("", "NotAllowedError"));
      return Promise.resolve();
    }
    pause(): void {}
    load(): void {}
  }
  target.Audio = StubAudio;
  return {
    created,
    plays,
    restore() {
      target.Audio = before;
    },
  };
}

/**
 * 소흉·중흉·대흉에 `closings` 길이만큼 풀이를 나눠 채운 풀이다 (ADR-0046 6절). 풀이 i 의 마지막 문장은
 * `<편마다 다른 앞 어절들> <closings[i]>.` 이다. 길·보통 단계는 빈 목록이고 실제 풀(`OMIKUJI_VERSES_KO`)은 바꾸지 않는다.
 */
export function hyungPoolWithClosings(closings: readonly string[]): Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>> {
  const pool = Object.fromEntries(OMIKUJI_GRADES.map((grade) => [grade, [] as OmikujiVerse[]])) as Record<OmikujiGrade, OmikujiVerse[]>;
  closings.forEach((closing, index) => {
    const grade = HYUNG_GRADES[index % HYUNG_GRADES.length] as OmikujiGrade;
    const bucket = pool[grade];
    const no = bucket.length + 1;
    bucket.push({
      no,
      chojang: `시험 초장 ${index + 1}`,
      jungjang: `시험 중장 ${index + 1}`,
      jongjang: `시험 종장 ${index + 1}`,
      reading: `${index + 1}번째 시험 풀이는 말이 다릅니다. 오늘은 ${index + 1}번째 장면을 천천히 보면 ${closing}.`,
      todo: `시험 할 일 ${index + 1}`,
    });
  });
  return pool;
}

/**
 * `process.env` 의 광고 모드 세 값(`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`AD_SSV_AD_UNIT`)을 그 모드의 값으로 바꾸고
 * 앞 값으로 되돌리는 함수를 준다. 없던 값은 없는 채로 돌아간다. 광고 모드를 켠 문맥을 시험할 때 쓴다.
 * `AD_SSV_AD_UNIT` 도 함께 심는다. 광고 모드 판정이 이 값을 요구하게 바뀌어도 광고 모드 문맥이 결제 모드로 떨어지지 않는다.
 */
export function stubMonetizationMode(mode: "pay" | "ad" | "unset"): () => void {
  const next = adModeEnv(mode);
  const keys = [MONETIZATION_MODE_ENV, AD_REWARDED_UNIT_PATH_ENV, "AD_SSV_AD_UNIT"] as const;
  const before = keys.map((key) => [key, process.env[key]] as const);
  for (const key of keys) {
    const value = next[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return () => {
    for (const [key, value] of before) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
}

/**
 * `[locale]/layout.tsx` 가 본문 아래에 그리는 사이트 바닥을 같은 컴포넌트로 page 뒤에 둔 요소다 (ADR-0052 2.2·6절).
 * 사이트 틀에 머리는 없다. html·body·글꼴·동의 띠는 뺀다. 오미쿠지 세 화면은 page 가 이미 `main` 을 그리므로
 * `main` 으로 감싸지 않는다. 바닥 모듈이 `@/lib/legal` 을 import 하므로 이 함수를 부를 때만 불러온다.
 */
export async function renderSiteChrome(page: ReactElement, opts: { locale?: "ko" } = {}): Promise<ReactElement> {
  const { SiteFooter } = await import("@/components/SiteFooter");
  return createElement(Fragment, null, page, createElement(SiteFooter, { locale: opts.locale ?? "ko" }));
}

/** `stubAnimate` 가 `Element.prototype.animate` 호출마다 남기는 기록이다. */
export interface AnimateCall {
  el: Element;
  keyframes: readonly Keyframe[];
  options: KeyframeAnimationOptions | number | undefined;
}

/**
 * `Element.prototype.animate` 를 기록용 대역으로 바꾼다 (ADR-0056 6절). jsdom 에는 `animate` 가 없다.
 * 부를 때마다 요소·키프레임·옵션을 `calls` 에 남기고 `finished` 가 이미 풀린 가짜 Animation 을 낸다.
 * `restore()` 는 앞 속성 서술자를 그대로 되돌린다. 없던 속성이면 지운다. DOM 이 있는 문맥(jsdom)에서만 부른다.
 */
export function stubAnimate(): { calls: AnimateCall[]; restore(): void } {
  const calls: AnimateCall[] = [];
  const proto = Element.prototype;
  const before = Object.getOwnPropertyDescriptor(proto, "animate");
  function animate(this: Element, keyframes: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions): Animation {
    calls.push({ el: this, keyframes: Array.isArray(keyframes) ? keyframes : [], options });
    const animation = {
      playState: "finished",
      onfinish: null,
      oncancel: null,
      cancel() {},
      finish() {},
      play() {},
      pause() {},
      reverse() {},
      addEventListener() {},
      removeEventListener() {},
    } as unknown as Animation & { finished: Promise<Animation>; ready: Promise<Animation> };
    Object.assign(animation, { finished: Promise.resolve(animation), ready: Promise.resolve(animation) });
    return animation;
  }
  Object.defineProperty(proto, "animate", { configurable: true, writable: true, value: animate });
  return {
    calls,
    restore() {
      if (before === undefined) delete (proto as { animate?: unknown }).animate;
      else Object.defineProperty(proto, "animate", before);
    },
  };
}

type MotionAxes = { x: number; y: number; z: number };

/**
 * `motionSample` 이 내는 표본이다. `window.dispatchEvent` 에 바로 넘기는 `devicemotion` 이벤트다.
 * 6절은 반환 타입을 `MotionSample` 로 적었지만 그 이름의 `gauge.ts` 타입은 센서 처리기가 이벤트에서 뽑은 평평한 값이다.
 * 시험이 보낼 꼴은 이벤트라서 이 타입을 따로 낸다.
 */
export type DeviceMotionSample = Event & {
  acceleration: MotionAxes | null;
  accelerationIncludingGravity: MotionAxes | null;
};

/**
 * `devicemotion` 표본 하나를 만든다 (ADR-0056 6절). y·z 를 빼면 0 이다.
 * 기본은 `acceleration` 에만 값을 싣는다. `gravity` 면 `accelerationIncludingGravity` 에만 싣는다.
 * 센서 처리기는 `acceleration ?? accelerationIncludingGravity` 를 읽으므로 이 꼴이 중력 포함 표본을 흉내 낸다.
 */
export function motionSample(opts: { x: number; y?: number; z?: number; gravity?: boolean }): DeviceMotionSample {
  const axes: MotionAxes = { x: opts.x, y: opts.y ?? 0, z: opts.z ?? 0 };
  const gravity = opts.gravity === true;
  return Object.assign(new Event("devicemotion"), {
    acceleration: gravity ? null : axes,
    accelerationIncludingGravity: gravity ? axes : null,
  });
}

/** 요소 인라인 `style.transform` 의 `rotate(Ndeg)` 에서 N 을 낸다. 회전이 없으면 0 이다. */
export function rotationDeg(el: HTMLElement): number {
  const match = /rotate\(\s*(-?\d+(?:\.\d+)?)deg\s*\)/.exec(el.style.transform);
  return match?.[1] === undefined ? 0 : Number(match[1]);
}

/** `FakeBucketScene` 이 메서드 호출마다 남기는 기록이다. */
export interface FakeBucketScene extends BucketScene {
  readonly calls: { name: string; args: unknown[] }[];
  /** `webglcontextlost` 를 흉내 낸다. 등록된 `onContextLost` 콜백을 모두 부른다. */
  loseContext(): void;
}

/**
 * three 없이 3D 장면 모듈을 흉내 낸다 (ADR-0057 6절). `load()` 가 `createBucketScene` 하나를 가진 모듈을 낸다.
 * 만든 장면은 `scenes` 에 쌓인다. 장면은 `fps`(기본 60)만큼 `setInterval` 로 `onFrame` 을 부르므로 가짜 타이머로 몬다.
 * 프레임 시각은 장면을 만든 `performance.now()` 에서 프레임 간격씩 더한 값이다. `dispose()` 뒤에는 부르지 않는다.
 * `failLoad` 면 `load()` 가 거부되고 `neverResolve` 면 풀리지 않는다. 운영 모듈 `bucket-3d/scene` 은 불러오지 않는다.
 */
export function fakeBucketSceneModule(opts: { failLoad?: boolean; neverResolve?: boolean; fps?: number } = {}): {
  load: () => Promise<BucketSceneModule>;
  scenes: FakeBucketScene[];
} {
  const scenes: FakeBucketScene[] = [];
  const fps = opts.fps ?? 60;
  const createBucketScene = (canvas: HTMLCanvasElement, sceneOpts: { pixelRatio: number }): FakeBucketScene => {
    const calls: { name: string; args: unknown[] }[] = [{ name: "createBucketScene", args: [canvas, sceneOpts] }];
    const frameListeners = new Set<(nowMs: number) => void>();
    const lostListeners = new Set<() => void>();
    const intervalMs = 1000 / fps;
    const startedAt = performance.now();
    let frame = 0;
    let timer: ReturnType<typeof setInterval> | null =
      fps > 0
        ? setInterval(() => {
            frame += 1;
            const now = startedAt + frame * intervalMs;
            for (const listener of [...frameListeners]) listener(now);
          }, intervalMs)
        : null;
    const record = (name: string, args: unknown[]) => calls.push({ name, args });
    const scene: FakeBucketScene = {
      calls,
      renderFrame: (nowMs) => record("renderFrame", [nowMs]),
      setLiveTilt: (deg) => record("setLiveTilt", [deg]),
      playShake: (angleDeg) => record("playShake", [angleDeg]),
      settleAndPull: (stickIndex) => record("settleAndPull", [stickIndex]),
      standStill: () => record("standStill", []),
      onFrame(cb) {
        record("onFrame", []);
        frameListeners.add(cb);
        return () => frameListeners.delete(cb);
      },
      onContextLost(cb) {
        record("onContextLost", []);
        lostListeners.add(cb);
        return () => lostListeners.delete(cb);
      },
      loseContext() {
        record("loseContext", []);
        for (const listener of [...lostListeners]) listener();
      },
      dispose() {
        record("dispose", []);
        if (timer !== null) clearInterval(timer);
        timer = null;
        frameListeners.clear();
        lostListeners.clear();
      },
    };
    scenes.push(scene);
    return scene;
  };
  const load = (): Promise<BucketSceneModule> => {
    if (opts.neverResolve === true) return new Promise<BucketSceneModule>(() => {});
    if (opts.failLoad === true) return Promise.reject(new Error("장면 모듈을 받지 못했다(시험 대역)"));
    return Promise.resolve({ createBucketScene } as unknown as BucketSceneModule);
  };
  return { load, scenes };
}

/** `getComputedStyle` 의 visibility 가 hidden 이 아니고 opacity 가 '0' 이 아니며 hidden 속성이 없으면 참이다. */
export function isBucketShown(el: HTMLElement): boolean {
  if (el.hasAttribute("hidden")) return false;
  const style = getComputedStyle(el);
  return style.visibility !== "hidden" && style.opacity !== "0";
}

/** 판 배정을 저장소에 미리 넣는다. 주지 않으면 `window.sessionStorage` 다. */
export function seedRenderArm(arm: RenderArm, storage?: Storage): void {
  (storage ?? window.sessionStorage).setItem(RENDER_ARM_KEY, arm);
}

/** 결과 화면·공유 페이지의 찾을 수 없음 화면이다. 각 라우트의 `not-found.tsx` 를 그대로 부른다. 한국어만 있다. */
export function omikujiNotFoundElement(screen: "result" | "shared", opts: { locale?: "ko" } = {}): ReactElement {
  const locale: string = opts.locale ?? "ko";
  if (locale !== "ko") throw new Error(`찾을 수 없음 화면은 한국어만 있다: ${locale}`);
  return createElement(screen === "result" ? ResultNotFound : SharedNotFound);
}
