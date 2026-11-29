/**
 * 결과 화면의 화선지 판이 접힌 채 들어와 펼쳐지는 차례를 정한다 (ADR-0056 2.4·6절). 순수 모듈이다.
 * sessionStorage 는 인자로 받는다.
 *
 * 서버 렌더는 늘 펼친 판이다. 막 뽑은 그 탭에서 결과로 넘어올 때만 접힌 판에서 시작한다.
 */

export type PaperState = "folded" | "unfolding" | "open";

export const PAPER_UNFOLD = { FOLD_MS: 240, FOLDS: 2, TOTAL_MS: 480 } as const;

/** 접힌 겹 하나가 펼쳐지는 키프레임이다. transform-origin 은 CSS 가 그 겹의 위 접힌 선으로 둔다. */
export const FOLD_KEYFRAMES: readonly Keyframe[] = [{ transform: "rotateX(-90deg)" }, { transform: "rotateX(0deg)" }];

export const FOLD_TIMING: Readonly<KeyframeAnimationOptions> = { duration: 240, easing: "ease-out", fill: "forwards" };

/** 판이 위에서부터 세 겹 차례로 드러나는 잘라 보이기 키프레임이다. 길이 480ms, ease-out 이다. */
export const CLIP_KEYFRAMES: readonly Keyframe[] = [
  { clipPath: "inset(0 0 66.667% 0)" },
  { clipPath: "inset(0 0 33.333% 0)" },
  { clipPath: "inset(0 0 0 0)" },
];

/** 판 아래 풀이 묶음이 나타나는 키프레임이다. 길이 240ms, ease-out, fill forwards 다. */
export const REVEAL_KEYFRAMES: readonly Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];

export const FRESH_UNFOLD_KEY = "omikuji:unfold" as const;

/** 인자로 받은 저장소가 없으면 브라우저 `sessionStorage` 를 쓴다. 서버이거나 접근이 막히면 null 이다. */
function sessionStore(storage: Storage | null | undefined): Storage | null {
  if (storage !== undefined) return storage;
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** 막 뽑은 결과 경로를 남긴다. 결과 화면이 이 값을 보고 판을 접힌 채 시작한다. 저장에 실패해도 조용히 넘어간다. */
export function rememberFreshUnfold(resultPath: string, storage?: Storage | null): void {
  try {
    sessionStore(storage)?.setItem(FRESH_UNFOLD_KEY, resultPath);
  } catch {
    // 저장소가 막힌 브라우저는 펼침 없이 펼친 판을 본다.
  }
}

/** 남긴 경로가 이 결과면 지우고 참을 낸다. 다른 경로 값이 남아 있으면 그것도 지우고 거짓이다. */
export function takeFreshUnfold(resultPath: string, storage?: Storage | null): boolean {
  try {
    const store = sessionStore(storage);
    const saved = store?.getItem(FRESH_UNFOLD_KEY) ?? null;
    if (saved === null) return false;
    store?.removeItem(FRESH_UNFOLD_KEY);
    return saved === resultPath;
  } catch {
    return false;
  }
}

/** 판의 처음 상태다. 막 뽑은 결과이고 움직임 줄이기가 아닐 때만 접힌 판이다. */
export function initialPaperState(opts: { fresh: boolean; reducedMotion: boolean }): PaperState {
  return opts.fresh && !opts.reducedMotion ? "folded" : "open";
}

export type PaperPart = "fold_second" | "fold_third" | "reveal" | "clip";

const TIMELINE: readonly { readonly atMs: number; readonly state: PaperState; readonly start: readonly PaperPart[] }[] = [
  { atMs: 0, state: "unfolding", start: ["fold_second", "clip"] },
  { atMs: PAPER_UNFOLD.FOLD_MS, state: "unfolding", start: ["fold_third", "reveal"] },
  { atMs: PAPER_UNFOLD.TOTAL_MS, state: "open", start: [] },
];

/** 펼침이 시작된 때를 0 으로 잰 상태 바뀜 차례다. 각 때에 시작할 애니메이션 갈래를 함께 낸다. */
export function paperTimeline(): readonly {
  readonly atMs: number;
  readonly state: PaperState;
  readonly start: readonly PaperPart[];
}[] {
  return TIMELINE;
}
