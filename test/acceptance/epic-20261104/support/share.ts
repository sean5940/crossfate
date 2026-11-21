/**
 * 공유 대역이다(테스트 계획 1절 「공유 대역」).
 *
 * - `installClipboardStub`: `navigator.clipboard.writeText` 가 받은 글을 `writes` 에 쌓는다. TC 가 정하면 reject 한다.
 * - `installKakaoStub`: 카카오 SDK 가 `window.Kakao` 에 있다고 가정하고 호출과 인자를 `calls` 에 쌓는다.
 *   소스에 카카오 공유 호출이 아직 없어 `init`·`isInitialized`·`Share.sendDefault`·`Share.sendScrap` 를 가정했다.
 *   카카오 버튼을 만드는 task 가 실제 호출 자리를 정하면 이 대역의 자리를 맞춘다(구현 문서 미결 사안).
 * - `setNativeShare`: `navigator.share` 를 있게 하거나 지운다. 있다/없다는 `typeof navigator.share` 로 가른다.
 * - 되돌리는 것은 반환값의 `restore` 나 `resetShareStubs` 다. 원래 값이 없었으면 지운다. TC 가 `afterEach` 에서 부른다.
 */

type Restore = () => void;

const activeRestores: Restore[] = [];

/** `target[name]` 을 `value` 로 바꾸고 되돌리는 함수를 낸다. 원래 자기 속성이 없었으면 되돌릴 때 지운다. */
function overrideProperty(target: object, name: string, value: unknown): Restore {
  const previous = Object.getOwnPropertyDescriptor(target, name);
  Object.defineProperty(target, name, { configurable: true, writable: true, value });

  let restored = false;
  const restore = (): void => {
    if (restored) return;
    restored = true;
    if (previous === undefined) delete (target as Record<string, unknown>)[name];
    else Object.defineProperty(target, name, previous);
    const at = activeRestores.indexOf(restore);
    if (at >= 0) activeRestores.splice(at, 1);
  };
  activeRestores.push(restore);
  return restore;
}

export interface ClipboardStub {
  /** `writeText` 가 받은 글을 부른 차례로 쌓는다. reject 한 호출도 쌓는다. */
  writes: string[];
  /** 다음 한 번만 reject 한다. */
  rejectNext(error?: unknown): void;
  /** 이후 모든 호출을 reject 한다. */
  rejectAlways(error?: unknown): void;
  restore(): void;
}

export function installClipboardStub(): ClipboardStub {
  const writes: string[] = [];
  const queued: unknown[] = [];
  let always: { error: unknown } | null = null;

  const writeText = (text: string): Promise<void> => {
    writes.push(text);
    if (queued.length > 0) return Promise.reject(queued.shift());
    if (always !== null) return Promise.reject(always.error);
    return Promise.resolve();
  };
  const restore = overrideProperty(navigator, "clipboard", { writeText });

  return {
    writes,
    rejectNext: (error = new Error("클립보드 쓰기 거부(시험 대역)")) => {
      queued.push(error);
    },
    rejectAlways: (error = new Error("클립보드 쓰기 거부(시험 대역)")) => {
      always = { error };
    },
    restore,
  };
}

export interface KakaoCall {
  method: "init" | "isInitialized" | "sendDefault" | "sendScrap";
  args: unknown[];
}

export interface KakaoStub {
  calls: KakaoCall[];
  restore(): void;
}

export function installKakaoStub(): KakaoStub {
  const calls: KakaoCall[] = [];
  let initialized = false;
  const record =
    (method: KakaoCall["method"]) =>
    (...args: unknown[]): void => {
      calls.push({ method, args });
    };

  const kakao = {
    init: (...args: unknown[]): void => {
      initialized = true;
      calls.push({ method: "init", args });
    },
    isInitialized: (...args: unknown[]): boolean => {
      calls.push({ method: "isInitialized", args });
      return initialized;
    },
    Share: { sendDefault: record("sendDefault"), sendScrap: record("sendScrap") },
  };
  return { calls, restore: overrideProperty(window, "Kakao", kakao) };
}

export interface NativeShareStub {
  /** `navigator.share` 가 받은 인자를 부른 차례로 쌓는다. 끈 판에서는 늘 빈 배열이다. */
  shared: unknown[];
  restore(): void;
}

/** `on` 이 참이면 `navigator.share` 가 함수이고 거짓이면 undefined 다. `rejectWith` 를 주면 그 오류로 reject 한다. */
export function setNativeShare(on: boolean, options: { rejectWith?: unknown } = {}): NativeShareStub {
  const shared: unknown[] = [];
  const share = (data: unknown): Promise<void> => {
    shared.push(data);
    return "rejectWith" in options ? Promise.reject(options.rejectWith) : Promise.resolve();
  };
  return { shared, restore: overrideProperty(navigator, "share", on ? share : undefined) };
}

/** 놓인 공유 대역을 모두 걷는다. */
export function resetShareStubs(): void {
  for (const restore of activeRestores.slice().reverse()) restore();
  activeRestores.length = 0;
}
