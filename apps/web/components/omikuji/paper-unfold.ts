/**
 * 결과 화면의 화선지 판이 접힌 채 들어와 펼쳐지는 차례를 정한다 (ADR-0056 2.4·6절). 순수 모듈이다.
 * sessionStorage 는 인자로 받는다.
 *
 * 상수는 실제 값이다. 함수 몸체는 아직 스텁이라 판은 늘 펼친 채(`'open'`)로 시작한다. 몸체는 뒤 task 가 채운다.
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

/** 막 뽑은 결과 경로를 남긴다. 스텁이라 아무것도 하지 않는다. */
export function rememberFreshUnfold(resultPath: string, storage?: Storage | null): void {
  void resultPath;
  void storage;
}

/** 남긴 경로가 이 결과면 지우고 참을 낸다. 스텁이라 늘 거짓이다. */
export function takeFreshUnfold(resultPath: string, storage?: Storage | null): boolean {
  void resultPath;
  void storage;
  return false;
}

/** 판의 처음 상태다. 스텁이라 늘 펼친 판(`'open'`)이다. */
export function initialPaperState(opts: { fresh: boolean; reducedMotion: boolean }): PaperState {
  void opts;
  return "open";
}

/** 펼침이 시작된 때를 0 으로 잰 상태 바뀜 차례다. 스텁이라 빈 목록이다. */
export function paperTimeline(): readonly {
  readonly atMs: number;
  readonly state: PaperState;
  readonly start: readonly ("fold_second" | "fold_third" | "reveal" | "clip")[];
}[] {
  return [];
}
