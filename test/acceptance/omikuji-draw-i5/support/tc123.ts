/**
 * TC-omikuji-draw-i5-003 이 더 쓰는 브라우저 대역이다. jsdom 시험에서만 부른다.
 *
 * - `holdToBlob()`: 캔버스 `toBlob` 의 답을 시험이 정할 때까지 미룬다. 저장 실패 진입점은 앞 증분 TC-004 와 같은 `toBlob` 이 `null` 을
 *   내는 길이고 새 주입 지점을 더하지 않는다. 「만드는 중」 을 보려고 답을 붙잡아 둘 수만 있게 한다.
 *   `placeResultDoubles()` 로 캔버스 대역을 놓은 뒤에 놓는다. 걷기는 `resetBrowserDoubles()`(`resetWidgetWorld()` 가 부른다)가 한다.
 */

import { replaceProperty, trackRestore } from "../../omikuji-draw/support/browser-doubles";

/** `toBlob` 의 답이다. `hold` 는 시험이 `answer` 를 부를 때까지 콜백을 부르지 않는다. */
export type ToBlobMode = "hold" | "null" | "blob";

export interface HeldToBlob {
  /** 지금까지 `toBlob` 이 불린 횟수다. */
  calls(): number;
  /** 아직 답하지 않은 `toBlob` 호출 수다. */
  waiting(): number;
  /** 붙잡아 둔 호출을 모두 `mode` 로 답하고 뒤에 오는 호출에도 바로 그 값으로 답한다. */
  answer(mode: "null" | "blob"): void;
  /** 뒤에 오는 호출을 다시 붙잡는다. */
  hold(): void;
  restore(): void;
}

/** 캔버스 `toBlob` 을 붙잡는 대역을 놓는다. 처음에는 붙잡는다. */
export function holdToBlob(): HeldToBlob {
  let mode: ToBlobMode = "hold";
  let calls = 0;
  const waiting: Array<() => void> = [];

  const reply = (callback: BlobCallback, type: string | undefined) => {
    callback(mode === "null" ? null : new Blob([], { type: type ?? "image/png" }));
  };

  const undo = replaceProperty(HTMLCanvasElement.prototype, "toBlob", function toBlob(callback: BlobCallback, type?: string) {
    calls += 1;
    if (mode === "hold") waiting.push(() => reply(callback, type));
    else reply(callback, type);
  });
  const restore = trackRestore(undo);

  return {
    calls: () => calls,
    waiting: () => waiting.length,
    answer(next) {
      mode = next;
      for (const run of waiting.splice(0)) run();
    },
    hold() {
      mode = "hold";
    },
    restore,
  };
}
