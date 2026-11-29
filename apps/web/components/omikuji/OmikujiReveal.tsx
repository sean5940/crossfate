"use client";

/**
 * 결과 화면의 판 펼침 묶음이다 (ADR-0056 2.4·6절, DESIGN.md motion.paper-unfold).
 *
 * 서버 렌더와 첫 클라이언트 렌더는 늘 펼친 판(`open`)이다. 새로고침·저장한 주소·스크립트 없음은 펼친 판을 받는다.
 * 막 뽑은 그 탭에서 넘어왔을 때만 첫 칠하기 전에 접힌 판(`folded`)으로 바꾸고 다음 프레임부터 두 겹을 차례로 펼친다.
 * 상태는 타이머가 바꾼다. `animate` 가 없는 브라우저는 움직임 없이 같은 차례로 펼친 판에 닿는다.
 * 움직이는 속성은 transform·clip-path·opacity 셋뿐이다.
 */

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type JSX, type ReactNode } from "react";

import {
  CLIP_KEYFRAMES,
  FOLD_KEYFRAMES,
  FOLD_TIMING,
  PAPER_UNFOLD,
  REVEAL_KEYFRAMES,
  initialPaperState,
  paperTimeline,
  takeFreshUnfold,
  type PaperPart,
  type PaperState,
} from "./paper-unfold";
import { UX_KEY_FOLD_SECOND, UX_KEY_FOLD_THIRD, uxKeyE20261119I2 } from "./ux-key";

/** 서버에서는 경고 없이 아무것도 하지 않고 브라우저에서는 첫 칠하기 전에 도는 효과다. */
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** 겹을 펼칠 때 그 겹의 위 접힌 선에서 시작한다. animate 를 부르기 전에도 접힌 채 보이지 않게 둔다. */
const FOLDED_FLAP = "rotateX(-90deg)";
/** 접힌 판은 맨 위 1/3 만 보인다. 펼침 동안은 clip 애니메이션이 이 값을 덮어쓴다. */
const FOLDED_CLIP = "inset(0 0 66.667% 0)";

type PartElements = Partial<Record<PaperPart, HTMLElement | null>>;

interface RevealContext {
  state: PaperState;
  /** 판·겹·풀이 묶음이 자기 요소를 알린다. 펼침 타이머가 이 요소에 animate 를 건다. */
  register: (part: PaperPart, el: HTMLElement | null) => void;
}

// Provider 밖(공유 페이지 등)에서 그리면 펼친 판이다.
const PaperContext = createContext<RevealContext>({ state: "open", register: () => undefined });

export interface OmikujiRevealProviderProps {
  resultPath: string;
  children: ReactNode;
  storage?: Storage | null;
  matchMedia?: (q: string) => MediaQueryList;
}

/** 움직임 줄이기 설정을 읽는다. 읽을 수 없으면 줄이지 않는 쪽이다. */
function prefersReduced(matchMedia: ((q: string) => MediaQueryList) | undefined): boolean {
  try {
    const query = matchMedia ?? (typeof window.matchMedia === "function" ? (q: string) => window.matchMedia(q) : undefined);
    return query?.(REDUCED_QUERY).matches ?? false;
  } catch {
    return false;
  }
}

function animatePart(el: HTMLElement | null | undefined, part: PaperPart): void {
  if (el == null || typeof el.animate !== "function") return;
  if (part === "fold_second" || part === "fold_third") el.animate([...FOLD_KEYFRAMES], FOLD_TIMING);
  else if (part === "clip") el.animate([...CLIP_KEYFRAMES], { duration: PAPER_UNFOLD.TOTAL_MS, easing: "ease-out", fill: "forwards" });
  else el.animate([...REVEAL_KEYFRAMES], { duration: PAPER_UNFOLD.FOLD_MS, easing: "ease-out", fill: "forwards" });
}

export function OmikujiRevealProvider(props: OmikujiRevealProviderProps): JSX.Element {
  const { resultPath, storage, matchMedia } = props;
  // 판 상태와 그 상태가 된 커밋 뒤에 시작할 애니메이션 갈래다. 단계마다 새 객체라 아래 효과가 단계마다 한 번 돈다.
  const [phase, setPhase] = useState<{ state: PaperState; start: readonly PaperPart[] }>({ state: "open", start: [] });
  const parts = useRef<PartElements>({});
  // 새 발급 표시는 꺼내면 지워진다. 개발 모드가 효과를 두 번 돌려도 펼침이 취소되지 않게 경로마다 한 번만 판정한다.
  const decided = useRef<{ path: string; initial: PaperState } | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (decided.current?.path !== resultPath) {
      const fresh = takeFreshUnfold(resultPath, storage);
      decided.current = { path: resultPath, initial: initialPaperState({ fresh, reducedMotion: prefersReduced(matchMedia) }) };
    }
    if (decided.current.initial !== "folded") {
      // 펼치는 중에 다른 결과로 옮겨 오면 앞 결과의 접힌 상태가 남지 않게 펼친 판으로 돌린다.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 경로가 바뀐 커밋에서 한 번 맞춘다. 이미 open 이면 React 가 다시 그리지 않는다
      setPhase((prev) => (prev.state === "open" ? prev : { state: "open", start: [] }));
      return;
    }
    // 펼친 판이 한 번 보였다 접히는 깜빡임이 없도록 첫 칠하기 전에 접는다.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 새 발급 표시는 브라우저 저장소에만 있어 서버 렌더와 같은 open 으로 그린 뒤 첫 칠하기 전에 한 번 맞춘다
    setPhase({ state: "folded", start: [] });
    const timers: ReturnType<typeof setTimeout>[] = [];
    const frame = requestAnimationFrame(() => {
      for (const step of paperTimeline()) {
        const run = () => setPhase({ state: step.state, start: step.start });
        if (step.atMs === 0) run();
        else timers.push(setTimeout(run, step.atMs));
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      for (const timer of timers) clearTimeout(timer);
    };
  }, [resultPath, storage, matchMedia]);

  // 겹·판은 상태가 바뀐 렌더에서 새로 그려질 수 있어 커밋 뒤 첫 칠하기 전에 그 요소에 애니메이션을 건다.
  useIsomorphicLayoutEffect(() => {
    for (const part of phase.start) animatePart(parts.current[part], part);
  }, [phase]);

  const register = useCallback((part: PaperPart, el: HTMLElement | null) => {
    parts.current[part] = el;
  }, []);
  const value = useMemo(() => ({ state: phase.state, register }), [phase.state, register]);
  return <PaperContext.Provider value={value}>{props.children}</PaperContext.Provider>;
}

/**
 * 화선지 판이다. 접힌 판(`folded`)은 겉면이라 글자 없이 맨 위 1/3 만 보인다.
 * 펼치기 시작하면 안쪽 면 판을 새 요소로 그리고 잘라 보이는 범위를 넓히며 겹 둘을 차례로 내린다.
 */
export function OmikujiPaperFigure(props: { className?: string; children: ReactNode }): JSX.Element {
  const { state, register } = useContext(PaperContext);
  const folding = state !== "open";
  return (
    <figure
      key={state === "folded" ? "outer" : "inner"}
      ref={(el) => register("clip", el)}
      data-ux-key={uxKeyE20261119I2("02", "result_art")}
      data-paper={state}
      className={`relative ${props.className ?? ""}`}
      style={folding ? { clipPath: FOLDED_CLIP } : undefined}
    >
      <div style={state === "folded" ? { opacity: 0 } : undefined}>{props.children}</div>
      {folding && (
        <>
          <div
            ref={(el) => register("fold_second", el)}
            aria-hidden="true"
            data-ux-key={UX_KEY_FOLD_SECOND}
            className={FLAP_CLASS}
            style={{ top: "33.333%", transform: FOLDED_FLAP }}
          />
          <div
            ref={(el) => register("fold_third", el)}
            aria-hidden="true"
            data-ux-key={UX_KEY_FOLD_THIRD}
            className={FLAP_CLASS}
            style={{ top: "66.667%", transform: FOLDED_FLAP }}
          />
        </>
      )}
    </figure>
  );
}

/** 접힌 겹의 뒷면이다. 판 높이의 1/3 이고 위 접힌 선을 축으로 내려오며 text 6% 면으로 살짝 어둡다. 글자는 없다. */
const FLAP_CLASS =
  "pointer-events-none absolute inset-x-0 h-1/3 origin-top border-t border-[var(--color-line)] bg-[color-mix(in_srgb,var(--color-text)_6%,transparent)]";

export function OmikujiRevealGroup(props: { children: ReactNode }): JSX.Element {
  const { state, register } = useContext(PaperContext);
  return (
    <div
      ref={(el) => register("reveal", el)}
      style={state === "open" ? undefined : { opacity: 0 }}
    >
      {props.children}
    </div>
  );
}
