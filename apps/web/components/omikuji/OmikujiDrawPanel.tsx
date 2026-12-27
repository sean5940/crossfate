"use client";

/**
 * 뽑기 판이다 (ADR-0035 2.6·6절, UX-omikuji-draw-01). 문구는 `copy` 로만 받는다(메시지 사전 없이 그린다).
 * 서버 렌더에서는 센서 판정 전이라 「흔들기 시작」 을 그리지 않고 마운트 뒤에 판정한다.
 * 요청 키는 렌더가 아니라 게이지를 채운 이벤트 처리기에서 만든다. 「다시 시도」 는 같은 요청 키로 한 번 보낸다.
 * 응답이 `replay` 여도 새 발급 표시를 남긴다(ADR-0042 2.3).
 * 발급 응답이 와도 곧바로 옮기지 않고 산통 연출(ADR-0047 2.3)이 끝난 뒤에 결과로 간다.
 * 결과 소리·진동과 남은 횟수 갱신도 응답 도착이 아니라 연출이 결과 단계에 닿을 때 요청 키마다 한 번 낸다(ADR-0050 2.2).
 *
 * 소리·진동(ADR-0042 6절): 서버 렌더와 첫 클라이언트 렌더가 같은 글을 내도록 처음에는 꺼짐으로 그린다.
 * 저장된 선택은 마운트 뒤에 읽고 플레이어와 게이트도 그때 만든다. 켜짐 여부는 처리기가 ref 로 읽고 렌더는 상태만 쓴다.
 *
 * 효과음 파일(ADR-0044 2.4): 플레이어를 만들 때는 받지 않는다. 켜짐이 저장돼 있으면 마운트 뒤, 아니면 켜는 누름에서 `prepare()` 로 받기 시작한다.
 * 꺼져 있으면 `prepare`·`unlock`·`play` 를 부르지 않는다. 발급 뒤 이동은 소리를 기다리지 않고 소리 실패를 화면에 알리지 않는다.
 *
 * 상자 판(ADR-0069 2.2·2.3): 확정 때 슬롯 판이 webgl 이면 SVG 단계 기계를 돌리지 않는다. 발급 응답이 온 순간을 t0 로 잡아
 * 장면을 뒤집고(`playFlip`) 소리가 켜져 있으면 같은 시각표로 딸깍·열림을 Web Audio 에 한꺼번에 예약한다.
 * 번호는 OPEN_AT_MS 뒤 첫 프레임에 그리고 같은 콜백에서 `omikuji:number-shown` 표지를 남긴 뒤 결과로 간다.
 * AudioContext 는 「소리·진동 켜기」 누름(또는 켜진 채 누른 뽑기)에서 만든다. 결과로 옮기는 순간에는 닫지 않고 패널이 언마운트된 뒤 열림 소리가 끝날 만큼 기다려 닫는다.
 */

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useReducer, useRef, useState, type CSSProperties, type JSX, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KR_PRIMARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { publicPath } from "@/i18n/public-path";
import { kstDateKey, type DateKey } from "@/server/fortune-calendar/kst-period";
import type { OmikujiLocale } from "@/server/omikuji/paths";

import { STICK_NUMBER_SLOT, drawCopyFrom, type OmikujiDrawTexts } from "./client-texts";
import { OMIKUJI_BOX_LOADING_KO, stickNumberLabel, type OmikujiBoxState, type OmikujiDrawCopy } from "./copy";
import { latestRemaining, postDraw, rememberFreshDraw, rememberRemaining } from "./draw-client";
import { STAGE_MOTION, drawStageReducer, initialDrawStage, pullDurationMs, resultEffectsDue, shakeEndDelayMs, type DrawStageState } from "./draw-stage";
import {
  drawPageReducer,
  gaugeValue,
  initialDrawPageState,
  shouldFocusLastResult,
  type DrawPageEvent,
  type DrawPageState,
  type DrawPhase,
} from "./draw-state";
import { hasMotionEvent, motionSupport, requestMotionPermission, type MotionSample } from "./gauge";
import { rememberFreshUnfold } from "./paper-unfold";
import { OmikujiBucketSlot, type BucketSlotHandle } from "./OmikujiBucketSlot";
import { TILT_MOTION, confirmShakeAngleDeg, createTiltHistory, liveTiltDeg, restDue, shakeMagnitude, shakeStrength } from "./shake-tilt";
import {
  OPEN_VIBRATION_PATTERN,
  createFeedbackGate,
  createSoundPlayer,
  readSoundPreference,
  vibrate,
  writeSoundPreference,
  type FeedbackGate,
  type SoundPlayer,
} from "./sound";
import { SYNC_MARKS, scheduleSyncedCues } from "./sound-sync";
import { SceneFrame } from "./SceneFrame";
import { SoundToggle } from "./SoundToggle";
import { useHoldPress, type HoldPressHandlers } from "./use-hold-press";
import { usePrefersReducedMotion } from "./use-reduced-motion";
import { useShakeSensor } from "./use-shake-sensor";
import { uxKeyE20261119I2 } from "./ux-key";

export interface OmikujiDrawPanelProps {
  remaining: number;
  lastResultPath: string | null;
  /** 서버가 이 화면을 그린 날이다. 오늘이 아니면 미리 받아 둔 어제 화면이라 다시 받는다. */
  kstDay?: DateKey;
  copy: OmikujiDrawCopy;
  /** 산통을 받는 동안의 글과 `{n}` 자리를 둔 막대 번호 틀 글이다. 주지 않으면 한국어다. */
  boxLoading?: string;
  stickNumber?: string;
  /** 옮겨 갈 결과 주소의 언어다. 주지 않으면 한국어다. */
  locale?: OmikujiLocale;
  endpoint?: string;
  /** 주지 않으면 마운트 뒤 `createSoundPlayer()` 로 만든다. */
  sound?: SoundPlayer;
  /** 소리 선택을 남길 저장소다. 주지 않으면 `window.localStorage` 이고 접근이 막히면 null 이다. */
  storage?: Storage | null;
  /** 주지 않으면 `window.navigator` 다. */
  nav?: Navigator;
  /** 장면 위에 놓을 화면 제목이다. 서버 페이지가 `h1` 을 넘긴다. */
  children?: ReactNode;
}

const UX = "ux.omikuji_draw.01.";

/** 게이지를 100 에 닿게 한 이벤트에만 새 요청 키를 붙인다. */
type PanelAction = { event: DrawPageEvent; requestKey?: string };

function panelReducer(state: DrawPageState, action: PanelAction): DrawPageState {
  const { requestKey } = action;
  return drawPageReducer(state, action.event, requestKey === undefined ? undefined : () => requestKey);
}

/** 누르고 있는 동안 글 선택·길게 누르기 메뉴·화면 끌기가 끼어들지 않게 한다. */
const holdGuard = "select-none touch-none [-webkit-touch-callout:none]";

/** 꾹 누르는 동안 상자가 좌우로 한 번 오가는 ms 다. SVG 판 흔들림 주기(STAGE_MOTION.SHAKE_PERIOD_MS)와 같다. */
const HOLD_SWING_PERIOD_MS = STAGE_MOTION.SHAKE_PERIOD_MS;

/** 판이 사라진 뒤 AudioContext 를 닫기까지 기다리는 ms 다. 결과로 옮길 때 울리던 열림 소리(0.5초)가 끝나게 둔다. */
export const AUDIO_CLOSE_DELAY_MS = 1000;

/** 장면 아래와 조절 조각에 놓는 보조 글이다. */
const mutedNote = `${KR_LABEL} text-(--kr-text-muted)`;

/**
 * 「흔들기 시작」 과 흔드는 동안의 안내가 놓이는 자리다. 한 단 폭에서는 조절 조각에서 떠올라 장면 칸의 바닥, 산통 밑의 빈자리에 얹힌다.
 * 그래야 처음 온 휴대폰의 첫 화면에 들어온다. 읽는 차례는 그대로다. `mb-8` 은 조각 솔기 2, 두 묶음 사이 16, 장면 솔기 2, 칸 안 여백 12 다.
 */
const SCENE_DOCK = "max-[1100px]:absolute max-[1100px]:bottom-full max-[1100px]:left-1/2 max-[1100px]:mb-8 max-[1100px]:w-[min(270px,100%-28px)] max-[1100px]:-translate-x-1/2";

/** 경고 한 줄이다. 어두운 판에서는 글을 밝게 두고 테두리로 가른다. */
const alertNote = `${KR_LABEL} flex gap-2 border-[1.5px] border-(--kr-somok) p-3 text-(--kr-somok) dark:border-(--kr-hongwha) dark:text-(--kr-mosi)`;

/** 주입한 저장소가 없으면 브라우저 저장소를 쓴다. 사생활 모드처럼 접근이 막힌 브라우저면 null 이다. */
function soundStorage(storage: Storage | null | undefined): Storage | null {
  if (storage !== undefined) return storage;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 번호를 보인 순간 표지를 남긴다. 표지는 관측용이라 실패해도 흐름은 그대로 간다. */
function markNumberShown(): void {
  try {
    performance.mark(SYNC_MARKS.numberShown);
  } catch {
    // 표지를 못 남겨도 번호와 이동은 그대로다.
  }
}

/** 브라우저가 Web Audio 를 주지 않으면 null 이다. */
function createAudioContext(): AudioContext | null {
  try {
    return typeof window.AudioContext === "function" ? new window.AudioContext() : null;
  } catch {
    return null;
  }
}

type IssueEntry = Omit<Parameters<typeof rememberFreshDraw>[0], "render">;

/** 산통 대체 글을 고르는 화면 상태다. 흔드는 중은 산통이 아직 그대로라 기본과 같다. */
const BOX_STATE: Readonly<Record<DrawPhase, OmikujiBoxState>> = {
  idle: "idle",
  shaking: "idle",
  loading: "waiting",
  error: "failed",
  offline: "failed",
  exhausted: "exhausted",
};

export function OmikujiDrawPanel(props: OmikujiDrawPanelProps): JSX.Element {
  const { copy, locale = "ko", kstDay, endpoint, sound, storage, nav, children } = props;
  const { boxLoading = OMIKUJI_BOX_LOADING_KO, stickNumber = stickNumberLabel(STICK_NUMBER_SLOT) } = props;
  const router = useRouter();
  const [state, dispatch] = useReducer(panelReducer, undefined, () => {
    const { remaining, lastResultPath } = latestRemaining(props, kstDay ?? kstDateKey(new Date()), locale);
    return initialDrawPageState(remaining, lastResultPath);
  });
  // 메뉴가 자정 전에 미리 받아 둔 화면이면 오늘 것을 다시 받는다. 화면이 판에 날짜를 `key` 로 달아 새로 시작한다.
  useEffect(() => {
    if (kstDay !== undefined && kstDay !== kstDateKey(new Date())) router.refresh();
  }, [kstDay, router]);
  // 응답을 기다리는 요청이 있으면 다시 그려져도 두 번 보내지 않는다(개발 모드의 효과 두 번 실행 포함).
  const sending = useRef(false);
  const [soundOn, setSoundOn] = useState(false);
  const soundOnRef = useRef(false);
  const playerRef = useRef<SoundPlayer | null>(null);
  const gateRef = useRef<FeedbackGate | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  // 산통 연출 단계다. 뽑기 판 상태(phase)와 따로 두고 연출 동안 판은 loading 에 머문다.
  const [drawStage, stageDispatch] = useReducer(drawStageReducer, undefined, initialDrawStage);
  const beganKey = useRef<string | null>(null);
  const shakeStartedAt = useRef(0);
  // 발급 응답은 결과 단계까지 여기에 담아 둔다. 효과를 낸 요청 키와 바로 앞 단계 상태도 기억한다.
  // render 는 결과 단계에 닿을 때 슬롯에서 읽어 붙인다(ADR-0057 2.7).
  const pendingIssue = useRef<{ requestKey: string; entry: IssueEntry; resultPath: string; remaining: number; stickNo: number | null } | null>(null);
  const slotRef = useRef<BucketSlotHandle>(null);
  // 응답 `stickNo` 로 그리는 번호다. 화면에 하나만 둔다.
  const [stickNo, setStickNo] = useState<number | null>(null);
  // 확정 때 슬롯 판이 webgl 이었으면 참이다. 참이면 SVG 단계 기계를 돌리지 않고 장면 시각표를 따른다.
  const boxModeRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openFrame = useRef<number | null>(null);
  const effectsFiredFor = useRef<string | null>(null);
  const prevStage = useRef<DrawStageState>(drawStage);
  // 처음부터 소진으로 연 화면은 앞 상태도 소진이라 포커스를 옮기지 않는다.
  const prevPhase = useRef<DrawPhase>(state.phase);
  const lastLinkRef = useRef<HTMLAnchorElement>(null);
  // 「흔들기 시작」 이 초점을 쥔 채 사라지는지 적어 둔다. 공통 Button 은 ref 를 받지 않아 감싼 칸에서 버튼을 찾는다.
  const startHadFocus = useRef(false);
  const holdBoxRef = useRef<HTMLDivElement>(null);
  // 흔드는 동안의 기울기(ADR-0056 2.1·2.2). 표본마다 바뀌는 각도는 산통 Key 요소의 인라인 transform 과 이 ref 들에만 두고 상태로 올리지 않는다.
  // 상태로 두는 것은 확정 때 정한 흔들림 각도 하나다. 정수 도로 접어 --shake-angle 로만 넘긴다.
  // SVG 산통 Key 요소는 슬롯이 그린다(`slotRef.current.svgBucket()`). 3D 판이면 같은 각도를 장면에도 넘긴다(ADR-0057 2.5).
  const [tiltHistory] = useState(createTiltHistory);
  const lastDegRef = useRef(0);
  const lastActiveRef = useRef<number | null>(null);
  const [shakeAngleDeg, setShakeAngleDeg] = useState<number>(TILT_MOTION.HOLD_SHAKE_DEG);
  // 센서 처리기가 읽는 값이다. 처리기를 다시 만들면 센서 구독이 새로 시작돼 게이지가 처음으로 돌아가므로 ref 로 읽는다.
  const tiltOffRef = useRef(true);
  useEffect(() => {
    tiltOffRef.current = reducedMotion || drawStage.stage !== "idle";
  }, [reducedMotion, drawStage.stage]);

  const fill = useCallback((type: "shake_progress" | "hold_progress", gauge: number) => {
    dispatch({ event: { type, gauge }, requestKey: gauge >= 100 ? crypto.randomUUID() : undefined });
    gateRef.current?.onGauge(gauge, performance.now());
  }, []);
  const onShake = useCallback((gauge: number) => fill("shake_progress", gauge), [fill]);
  const onSilent = useCallback(() => dispatch({ event: { type: "sensor_silent" } }), []);
  // 꾹 누르는 동안에도 상자 장면을 흔든다. 세기는 게이지를 따르고 기울기는 그 세기만큼 좌우로 오간다.
  // 장면 판이 아니면 슬롯이 받지 않는다. SVG 판의 흔들림은 확정 뒤 --shake-angle 키프레임이 맡는다.
  const holdShake = useCallback((gauge: number) => {
    if (tiltOffRef.current || gauge >= 100) return;
    const strength = Math.min(1, Math.max(0, gauge / 100));
    const swing = Math.sin((performance.now() / HOLD_SWING_PERIOD_MS) * Math.PI * 2);
    slotRef.current?.setShake({ tilt: TILT_MOTION.HOLD_SHAKE_DEG * strength * swing, strength });
  }, []);
  const hold = useHoldPress(
    (gauge) => {
      holdShake(gauge);
      fill("hold_progress", gauge);
    },
    () => {
      slotRef.current?.setShake({ tilt: 0, strength: 0 });
      dispatch({ event: { type: "hold_released" } });
    },
  );

  // 표본마다 산통을 흔든 세기만큼 기울인다. 약한 표본이 이어져 쉰 지 오래면 천천히 세운다.
  const onSample = useCallback((sample: MotionSample) => {
    const bucket = slotRef.current?.svgBucket() ?? null;
    if (tiltOffRef.current || bucket === null) return;
    const now = performance.now();
    let deg: number;
    if (shakeMagnitude(sample) >= TILT_MOTION.STRENGTH_FLOOR) {
      lastActiveRef.current = now;
      deg = liveTiltDeg(sample, lastDegRef.current);
      bucket.style.removeProperty("--tilt-follow");
    } else if (lastDegRef.current !== 0 && restDue(lastActiveRef.current, now)) {
      deg = 0;
      bucket.style.setProperty("--tilt-follow", `${TILT_MOTION.REST_MS}ms`);
    } else {
      return;
    }
    bucket.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    slotRef.current?.setShake({ tilt: deg, strength: deg === 0 ? 0 : shakeStrength(sample) });
    lastDegRef.current = deg;
    tiltHistory.push(now, deg);
  }, [tiltHistory]);

  useShakeSensor(state.phase === "shaking", onShake, onSilent, onSample);

  // 센서가 끊기거나 거부돼 흔들기를 그만두면 통을 바로 세운다. 확정 때는 아래 begin 자리에서 따로 지운다.
  useEffect(() => {
    if (state.phase === "shaking") return;
    slotRef.current?.svgBucket()?.style.removeProperty("transform");
    slotRef.current?.svgBucket()?.style.removeProperty("--tilt-follow");
    slotRef.current?.setShake({ tilt: 0, strength: 0 });
    lastDegRef.current = 0;
    lastActiveRef.current = null;
  }, [state.phase]);

  useEffect(() => {
    dispatch({ event: { type: "sensor_detected", support: motionSupport(window) } });
  }, []);

  // 저장된 소리 선택은 마운트 뒤에 읽는다. 플레이어는 document 를 건드릴 수 있어 렌더 중에 만들지 않는다.
  useEffect(() => {
    const player = sound ?? createSoundPlayer();
    playerRef.current = player;
    const on = readSoundPreference(soundStorage(storage));
    soundOnRef.current = on;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 서버 렌더에 없어 마운트 직후 한 번 맞춘다
    setSoundOn(on);
    // 켜짐이 저장돼 있으면 누르기 전에 효과음 파일을 받아 둔다. 꺼짐이면 파일을 요청하지 않는다(ADR-0044 2.4).
    if (on) player.prepare();
    gateRef.current = createFeedbackGate({ enabled: () => soundOnRef.current, player, nav: nav ?? window.navigator });
  }, [sound, storage, nav]);

  // 상자 판의 발급 뒤 흐름이다. 응답이 온 지금을 t0 로 잡아 장면을 뒤집고 소리를 같은 시각표로 예약한다.
  // 번호는 OPEN_AT_MS 뒤 첫 프레임에 그리고 같은 콜백에서 표지를 남긴 뒤 결과로 간다.
  // 장면이 이미 물러섰거나 번호가 없으면 거짓을 내고 부른 쪽이 SVG 단계로 이어 간다.
  const playBoxFlip = useCallback(
    (issue: NonNullable<typeof pendingIssue.current>): boolean => {
      const slot = slotRef.current;
      const n = issue.stickNo;
      if (n === null || slot === null) return false;
      const t0 = performance.now();
      const timeline = slot.playFlip(n, t0);
      if (timeline === null) return false;
      const ctx = audioCtxRef.current;
      if (soundOnRef.current && ctx !== null) scheduleSyncedCues(ctx, timeline);
      openTimer.current = setTimeout(() => {
        openTimer.current = null;
        openFrame.current = requestAnimationFrame(() => {
          openFrame.current = null;
          if (effectsFiredFor.current === issue.requestKey) return;
          effectsFiredFor.current = issue.requestKey;
          // 번호와 줄어든 남은 횟수를 이 프레임에 함께 그린 뒤 표지를 남긴다(ADR-0052 2.4).
          flushSync(() => {
            setStickNo(n);
            dispatch({ event: { type: "issued", remaining: issue.remaining } });
          });
          markNumberShown();
          // 열림 소리는 위에서 예약했다. 효과음 파일은 틀지 않고 진동만 낸다.
          if (soundOnRef.current) vibrate(OPEN_VIBRATION_PATTERN, nav ?? window.navigator);
          rememberFreshDraw({ ...issue.entry, render: slotRef.current?.currentRender() ?? "webgl" });
          rememberFreshUnfold(issue.resultPath);
          router.replace(issue.resultPath);
        });
      }, Math.max(0, timeline.openAt - performance.now()));
      return true;
    },
    [nav, router],
  );

  // 화면을 떠나면 번호 타이머를 지우고 패널이 만든 AudioContext 를 닫는다.
  // 결과로 옮기면 열림 소리(0.5초)가 울리는 도중에 판이 사라질 수 있어 AUDIO_CLOSE_DELAY_MS 뒤에 닫는다.
  useEffect(
    () => () => {
      if (openTimer.current !== null) clearTimeout(openTimer.current);
      if (openFrame.current !== null) cancelAnimationFrame(openFrame.current);
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx === null) return;
      setTimeout(() => {
        if (ctx.state !== "closed") void ctx.close().catch(() => {});
      }, AUDIO_CLOSE_DELAY_MS);
    },
    [],
  );

  useEffect(() => {
    if (state.phase !== "loading" || state.requestKey === null || state.input === null || sending.current) return;
    sending.current = true;
    const input = state.input;
    const motion = reducedMotion ? "reduced" : "full";
    // 연출은 요청 키마다 한 번 시작한다. 「다시 시도」 는 같은 키라 흔들지 않고 응답이 오면 막대 단계로 간다.
    if (beganKey.current !== state.requestKey) {
      beganKey.current = state.requestKey;
      shakeStartedAt.current = performance.now();
      // 확정 직전 기울기를 흔들림 각도로 이어받고 손으로 준 기울기는 지워 흔들림 키프레임에 넘긴다(ADR-0056 2.2).
      setShakeAngleDeg(Math.round(confirmShakeAngleDeg(input, tiltHistory.peakWithin(shakeStartedAt.current))));
      slotRef.current?.svgBucket()?.style.removeProperty("transform");
      slotRef.current?.svgBucket()?.style.removeProperty("--tilt-follow");
      lastDegRef.current = 0;
      lastActiveRef.current = null;
      // 장면이 준비되기 전에 확정되면 슬롯은 SVG 로 물러선다. 이미 webgl 이면 상자 판으로 뽑는다.
      slotRef.current?.confirmDraw();
      boxModeRef.current = slotRef.current?.currentRender() === "webgl";
      if (!boxModeRef.current) stageDispatch({ type: "begin", motion });
    }
    const requestKey = state.requestKey;
    void postDraw(requestKey, undefined, endpoint).then((result) => {
      if (result.kind === "issued") {
        const { kstDay, drawIndex, remaining, resultPath, visit, stickNo: no } = result.body;
        const issue = { requestKey, entry: { kstDay, drawIndex, input, visit }, resultPath: publicPath(locale, resultPath), remaining, stickNo: no ?? null };
        pendingIssue.current = issue;
        rememberRemaining({ kstDay, remaining, lastResultPath: remaining === 0 ? resultPath : null });
        if (boxModeRef.current && playBoxFlip(issue)) return;
        // SVG 판: 소리·진동·남은 횟수와 이동은 연출이 결과 단계에 닿은 뒤에 한다(아래 done 효과, ADR-0050 2.2).
        if (boxModeRef.current) {
          boxModeRef.current = false;
          stageDispatch({ type: "begin", motion });
        }
        stageDispatch({ type: "response_ok" });
        return;
      }
      sending.current = false;
      stageDispatch({ type: "response_failed" });
      if (result.kind === "exhausted") {
        const { kstDay, lastResultPath } = result.body;
        rememberRemaining({ kstDay, remaining: 0, lastResultPath });
        dispatch({ event: { type: "exhausted", lastResultPath: publicPath(locale, lastResultPath) } });
      } else dispatch({ event: { type: result.kind } });
    });
  }, [state.phase, state.requestKey, state.input, endpoint, locale, reducedMotion, playBoxFlip, tiltHistory]);

  // 응답이 오면 흔들림은 오가던 한 번을 마저 오간 끝에서 멈춘다. 막대 단계는 올라와 머문 시간이 지나면 끝난다.
  // 마운트를 떠나면 타이머를 지운다.
  useEffect(() => {
    if (drawStage.stage === "shake" && drawStage.responded) {
      const timer = setTimeout(() => stageDispatch({ type: "shake_end" }), shakeEndDelayMs(performance.now() - shakeStartedAt.current));
      return () => clearTimeout(timer);
    }
    if (drawStage.stage === "pull") {
      const timer = setTimeout(() => {
        // 남은 횟수 갱신을 막대 단계를 끝내는 갱신과 같은 콜백에서 보내 한 번에 그린다.
        // 그래야 아래 done 효과에서 결과로 옮길 때 화면에 줄어든 값이 이미 그려져 있다(ADR-0052 2.4).
        // 번호도 같은 갱신에 실어 결과 단계와 함께 그린다.
        const issue = pendingIssue.current;
        if (issue !== null && effectsFiredFor.current !== issue.requestKey) {
          dispatch({ event: { type: "issued", remaining: issue.remaining } });
          if (issue.stickNo !== null) setStickNo(issue.stickNo);
        }
        stageDispatch({ type: "pull_end" });
      }, pullDurationMs(drawStage.motion));
      return () => clearTimeout(timer);
    }
  }, [drawStage]);

  // 단계가 막 done 이 되면 담아 둔 응답으로 소리·진동을 낸 뒤 새 발급 표시를 남기고 결과로 간다. 남은 횟수는 위 타이머에서 이미 줄였다.
  // 요청 키마다 한 번이다. 라우터가 렌더마다 새 객체여도, 효과가 두 번 돌아도 기록을 먼저 남겨 다시 내지 않는다.
  useEffect(() => {
    const prev = prevStage.current;
    prevStage.current = drawStage;
    const issue = pendingIssue.current;
    if (issue === null || !resultEffectsDue(prev, drawStage, effectsFiredFor.current === issue.requestKey)) return;
    effectsFiredFor.current = issue.requestKey;
    // 번호는 막대 단계를 끝낸 갱신에서 이미 그렸다.
    if (issue.stickNo !== null) markNumberShown();
    // 꺼진 브라우저는 게이트가 막아 재생·진동 요청이 나가지 않는다.
    gateRef.current?.onIssued();
    // 이 뽑기를 그린 판이다. 슬롯이 done 에서 판을 얼린 뒤라 이동 뒤 떠남이 바꾸지 않는다(ADR-0057 2.7).
    rememberFreshDraw({ ...issue.entry, render: slotRef.current?.currentRender() ?? "fallback" });
    // 결과 화면이 이 표시를 보고 화선지 판을 접힌 채 시작해 펼친다(ADR-0056 2.4). replay 응답이어도 남긴다.
    rememberFreshUnfold(issue.resultPath);
    router.replace(issue.resultPath);
  }, [drawStage, router]);

  // 뽑기 요청이 소진 응답을 받으면 누르던 버튼이 사라지므로 마지막 결과 링크로 포커스를 옮긴다(ADR-0052 2.3).
  useEffect(() => {
    const prev = prevPhase.current;
    prevPhase.current = state.phase;
    if (shouldFocusLastResult(prev, state.phase)) lastLinkRef.current?.focus();
  }, [state.phase]);

  // 흔들 수 없다고 정해지면 「흔들기 시작」 이 사라진다. 그 버튼에 초점이 있었으면 「꾹 눌러서 뽑기」 로 옮긴다.
  useEffect(() => {
    if (state.sensor !== "denied" || !startHadFocus.current) return;
    startHadFocus.current = false;
    holdBoxRef.current?.querySelector("button")?.focus();
  }, [state.sensor]);

  // 브라우저는 사용자가 누른 처리기 안에서 연 소리만 재생하게 해 준다. 그래서 켜짐이면 누를 때 소리를 연다.
  // 상자 판 소리를 낼 AudioContext 다. 누름 처리기 안에서 만들고 깨운다. 이미 있으면 깨우기만 한다.
  const wakeAudio = () => {
    audioCtxRef.current ??= createAudioContext();
    const ctx = audioCtxRef.current;
    if (ctx !== null && ctx.state !== "running") void ctx.resume().catch(() => {});
  };

  const unlockIfOn = () => {
    if (!soundOnRef.current) return;
    playerRef.current?.unlock();
    wakeAudio();
  };

  const onSoundChange = (on: boolean) => {
    soundOnRef.current = on;
    setSoundOn(on);
    writeSoundPreference(on, soundStorage(storage));
    // 켜는 누름은 파일을 받고 소리를 여는 데까지만 하고 소리를 내지 않는다. 끄면 재생·진동은 게이트가 막는다.
    if (on) {
      playerRef.current?.prepare();
      playerRef.current?.unlock();
      wakeAudio();
    }
  };

  // iOS 는 누름 처리 안에서 부른 권한 요청만 받으므로 처리기 첫 문장에서 부른다.
  const startShaking = (event: MouseEvent<HTMLButtonElement>) => {
    unlockIfOn();
    const start = event.currentTarget;
    // 초점은 답이 온 때 본다. 권한 창이 떠 있는 동안 다른 곳으로 옮겼을 수 있다.
    const settle = (result: "granted" | "denied") => {
      startHadFocus.current = result === "denied" && document.activeElement === start;
      dispatch({ event: { type: "permission", result } });
    };
    // 마우스로 보는 화면은 흔들 수 없다. 권한을 묻지 않고 바로 「꾹 눌러서 뽑기」 로 안내한다.
    if (state.sensor === "unavailable") {
      settle("denied");
      return;
    }
    void requestMotionPermission(window).then(settle);
  };

  const holdWithSound: HoldPressHandlers = {
    ...hold,
    onPointerDown: (event) => {
      unlockIfOn();
      hold.onPointerDown(event);
    },
    onKeyDown: (event) => {
      if (!event.repeat && (event.key === " " || event.key === "Enter")) unlockIfOn();
      hold.onKeyDown(event);
    },
  };

  const { phase, sensor } = state;
  const gauge = gaugeValue(state);
  const failed = phase === "error" || phase === "offline";
  // 답을 받는 동안에도 「흔들기 시작」 자리를 지킨다. 버튼이 사라지면 아래 조각이 밀려 올라온다.
  // 마우스로 보는 화면에도 버튼을 둔다(화면 명세 4.2). 판정 전(unknown)에는 window 를 읽지 않아 서버와 같은 글을 낸다.
  const offersShake = sensor === "available" || (sensor === "unavailable" && hasMotionEvent(window));
  const canShake = offersShake && (phase === "idle" || phase === "loading");
  // 움직임 줄이기에서는 채움을 25 단위로 끊어 보인다. 서버와 브라우저가 같은 글을 내도록 자릿수를 고정한다.
  const gaugeStyle = { "--gauge": (gauge / 100).toFixed(2), "--gauge-step": (Math.floor(gauge / 25) / 4).toFixed(2) } as CSSProperties;

  return (
    <section
      aria-busy={phase === "loading"}
      className="grid grid-cols-[minmax(0,1fr)] gap-4 min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)] min-[1100px]:items-start min-[1100px]:gap-6"
    >
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
        {children}
        <div className="flex items-center justify-between gap-2">
          <p data-ux-key={uxKeyE20261119I2("01", "remaining")} className={`${KR_LABEL} flex min-h-9.5 items-center bg-(--kr-piece-2) px-3 py-0.5`}>
            {copy.remaining(state.remaining as 0 | 1 | 2 | 3)}
          </p>
          {phase !== "exhausted" && <SoundToggle label={copy.soundToggle} on={soundOn} onChange={onSoundChange} />}
        </div>

        <SceneFrame>
          {() => (
            <OmikujiBucketSlot
              ref={slotRef}
              stage={drawStage.stage}
              motion={reducedMotion ? "reduced" : "full"}
              shakeAngleDeg={shakeAngleDeg}
              alt={copy.boxAlt[BOX_STATE[phase]]}
              loadingText={boxLoading}
            />
          )}
        </SceneFrame>

        {stickNo !== null && (
          <p
            data-ux-key="ux.epic_20261220.01.stick_number"
            role="status"
            className={`${KR_BRAND} justify-self-center border-[1.5px] border-(--kr-jjok) px-4 py-1 tabular-nums dark:border-(--kr-jagae)`}
          >
            {stickNumber.replace(STICK_NUMBER_SLOT, String(stickNo))}
          </p>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi">
            <div className="grid gap-4">
              {phase === "exhausted" ? (
                <>
                  <p data-ux-key={uxKeyE20261119I2("01", "sold_out_message")} role="status" className={KR_BODY}>
                    {copy.exhausted}
                  </p>
                  {state.lastResultPath !== null && (
                    <a data-ux-key={uxKeyE20261119I2("01", "last_result_link")} ref={lastLinkRef} href={state.lastResultPath} className={KR_PRIMARY_BUTTON}>
                      {copy.lastResultLink}
                    </a>
                  )}
                </>
              ) : (
                <>
                  <p data-ux-key={`${UX}wish_hint`} className={KR_BODY}>
                    {copy.wishHint}
                  </p>

                  <div className="grid gap-2">
                    <p aria-hidden="true" className={`${KR_CAPTION} font-bold text-(--kr-text-muted)`}>
                      {copy.gaugeLabel}
                    </p>
                    <div
                      data-ux-key={uxKeyE20261119I2("01", "gauge")}
                      role="progressbar"
                      aria-label={copy.gaugeLabel}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={gauge}
                      style={gaugeStyle}
                      className="h-3 w-full overflow-hidden border border-(--kr-seam-line) bg-(--kr-skeleton) dark:bg-(--kr-ink-muted)"
                    >
                      {/* 화면 명세의 게이지 Key 자리다. 값은 바깥 요소가 이미 읽어 주므로 도움 기술에는 숨긴다. */}
                      <div data-ux-key={`${UX}gauge`} aria-hidden="true" role="progressbar" aria-valuenow={gauge} className="h-full w-full">
                        <div className="h-full w-full origin-left scale-x-[var(--gauge)] bg-(--kr-hongwha) transition-transform duration-100 motion-reduce:scale-x-[var(--gauge-step)] motion-reduce:transition-none" />
                      </div>
                    </div>
                  </div>

                  {phase === "shaking" && (
                    <p data-ux-key={`${UX}shake_prompt`} aria-live="polite" className={`${KR_BODY} ${SCENE_DOCK} text-center font-bold max-[1100px]:text-(--kr-ottchil) min-[1100px]:text-left`}>
                      {copy.shakePrompt}
                    </p>
                  )}

                  {phase === "loading" && (
                    <p data-ux-key={uxKeyE20261119I2("01", "waiting_message")} role="status" className={KR_BODY}>
                      {copy.waiting}
                    </p>
                  )}

                  {canShake && (
                    <div className="grid gap-2">
                      <Button
                        uxKey={uxKeyE20261119I2("01", "shake_start")}
                        disabled={phase === "loading"}
                        onClick={startShaking}
                        // 번호가 나오면 아래 조각이 밀려 단추가 번호를 덮는다. 곧 결과로 넘어가므로 숨긴다.
                        className={`${SCENE_DOCK} ${stickNo !== null ? "max-[1100px]:invisible" : ""}`}
                      >
                        {copy.shakeStart}
                      </Button>
                      <p data-ux-key={`${UX}permission_note`} className={mutedNote}>
                        {copy.permissionNote}
                      </p>
                    </div>
                  )}

                  {sensor === "denied" && (
                    <p data-ux-key={`${UX}denied_notice`} role="status" className={alertNote}>
                      <KrIcon name="warning" size={20} className="shrink-0" />
                      <span className="min-w-0">{copy.deniedNotice}</span>
                    </p>
                  )}

                  {failed && (
                    <>
                      <p data-ux-key={uxKeyE20261119I2("01", "fail_message")} role="alert" className={alertNote}>
                        <KrIcon name={phase === "offline" ? "offline" : "warning"} size={20} className="shrink-0" />
                        <span className="min-w-0">{phase === "offline" ? copy.failOffline : copy.failServer}</span>
                      </p>
                      <Button uxKey={uxKeyE20261119I2("01", "retry_button")} onClick={() => dispatch({ event: { type: "retry" } })}>
                        {copy.retry}
                      </Button>
                    </>
                  )}
                </>
              )}
            </div>
          </Patch>

          {phase !== "exhausted" && !failed && (
            <Patch tone="kr-yeonjjok">
              <div ref={holdBoxRef} className="grid gap-3">
                <p data-ux-key={`${UX}alt_hint`} className={KR_LABEL}>
                  {copy.altHint}
                </p>
                <Button
                  variant="secondary"
                  uxKey={uxKeyE20261119I2("01", "hold_draw")}
                  disabled={phase === "loading"}
                  {...holdWithSound}
                  className={holdGuard}
                >
                  {copy.holdButton}
                </Button>
              </div>
            </Patch>
          )}
        </PatchGrid>

        {phase !== "exhausted" && (
          <p data-ux-key="ux.omikuji_shake_sound_haptics.01.feedback_note" className={mutedNote}>
            {copy.soundNote}
          </p>
        )}
        <p className={KR_BODY}>{copy.lead}</p>
        <p data-ux-key="ux.epic_20261220.01.notice" className={`${KR_CAPTION} text-(--kr-text-muted)`}>
          {copy.entertainmentNote}
        </p>
      </div>
    </section>
  );
}

/**
 * 서버 페이지가 쓰는 판이다. 문구 객체에는 `remaining` 같은 함수 칸이 있어
 * 서버 컴포넌트가 클라이언트 컴포넌트에 props 로 넘기면 직렬화에서 렌더가 실패한다.
 * 그래서 서버는 화면 언어의 글자만(`omikujiDrawTexts`) 넘기고 함수 칸은 여기서 붙인다.
 */
export function OmikujiDrawPanelByLocale({
  texts,
  ...props
}: Omit<OmikujiDrawPanelProps, "copy" | "boxLoading" | "stickNumber"> & { texts: OmikujiDrawTexts }): JSX.Element {
  return <OmikujiDrawPanel {...props} copy={drawCopyFrom(texts)} boxLoading={texts.boxLoading} stickNumber={texts.stickNumber} />;
}
