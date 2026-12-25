/**
 * 결과 화면의 저장·공유가 쓰는 브라우저 기능의 대역이다 (TC-009·011 전제).
 *
 * - `installPlatform(kind)`: `navigator.userAgent` 를 안드로이드·아이폰·데스크톱 꼴로 바꾸고 `navigator.share`·`canShare` 를 없앤다.
 * - `installDownloadDouble()`: `URL.createObjectURL`·`revokeObjectURL` 을 기록 함수로 두고 `HTMLAnchorElement.prototype.click` 을 가로채 기록한다.
 *   가로챈 `click` 은 실제 이동을 하지 않는다.
 * - `installClipboardDouble({ reject })`: `navigator.clipboard.writeText` 를 resolve(또는 reject)하는 기록 함수로 둔다.
 * - `installShareDouble({ outcome, canShare })`: `navigator.share`·`canShare` 를 기록 함수로 둔다. `abort` 는 `DOMException('', 'AbortError')` 로 reject 한다.
 * - `installResultWorld(options)`: 위 넷과 캔버스 대역(`browser-doubles.ts`)을 한 번에 놓는다.
 *
 * 되돌리기는 `browser-doubles.ts` 의 `resetBrowserDoubles()` 가 모두 맡는다. 같은 `navigator` 속성을 여러 번 놓아도 거꾸로 되돌려 원래 값이 돌아온다.
 * `userEvent.setup()` 은 자기 클립보드 대역을 `navigator.clipboard` 에 붙인다. 클립보드 대역은 그 뒤에 놓는다.
 */

import { vi } from "vitest";

import { installCanvasDouble, keepRevokeCallable, removeProperty, replaceProperty, trackRestore, type CanvasDouble } from "./browser-doubles";

export type PlatformKind = "android" | "ios" | "desktop";

const USER_AGENTS: Readonly<Record<PlatformKind, string>> = {
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
  ios: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  desktop: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
};

export interface PlatformDouble {
  kind: PlatformKind;
  restore(): void;
}

/** 사용자 에이전트를 정하고 `navigator.share`·`canShare` 를 없앤다. 공유 대역은 그 뒤에 놓는다. */
export function installPlatform(kind: PlatformKind): PlatformDouble {
  const undo = [
    replaceProperty(navigator, "userAgent", USER_AGENTS[kind]),
    removeProperty(navigator, "share"),
    removeProperty(navigator, "canShare"),
  ];
  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
  });
  return { kind, restore };
}

export interface DownloadClick {
  /** 눌린 `a` 의 `href` 다. 내려받기 주소(`blob:` 글)다. */
  href: string;
  /** 눌린 `a` 의 `download` 속성이다. */
  download: string;
}

export interface DownloadDouble {
  /** `URL.createObjectURL` 로 받은 Blob 을 받은 차례로 쌓는다. */
  objectUrlBlobs: Blob[];
  /** `URL.revokeObjectURL` 로 받은 주소를 받은 차례로 쌓는다. */
  revoked: string[];
  /** `HTMLAnchorElement.prototype.click` 호출을 받은 차례로 쌓는다. */
  clicks: DownloadClick[];
  restore(): void;
}

/** 내려받기 대역을 놓는다. `createObjectURL` 은 `blob:omikuji-test/<번호>` 를 낸다. */
export function installDownloadDouble(): DownloadDouble {
  const objectUrlBlobs: Blob[] = [];
  const revoked: string[] = [];
  const clicks: DownloadClick[] = [];
  const undo = [
    replaceProperty(URL, "createObjectURL", (blob: Blob): string => {
      objectUrlBlobs.push(blob);
      return `blob:omikuji-test/${objectUrlBlobs.length}`;
    }),
    replaceProperty(URL, "revokeObjectURL", (url: string): void => {
      revoked.push(String(url));
    }),
    replaceProperty(HTMLAnchorElement.prototype, "click", function click(this: HTMLAnchorElement): void {
      clicks.push({ href: this.href, download: this.download });
    }),
  ];
  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
    keepRevokeCallable();
  });
  return { objectUrlBlobs, revoked, clicks, restore };
}

export interface ClipboardDouble {
  /** `writeText` 로 받은 글을 받은 차례로 쌓는다. 거부하는 대역에서도 시도는 쌓는다. */
  writes: string[];
  restore(): void;
}

export interface ClipboardDoubleOptions {
  /** 참이면 `writeText` 가 `NotAllowedError` 로 reject 한다. */
  reject?: boolean;
}

export function installClipboardDouble(options: ClipboardDoubleOptions = {}): ClipboardDouble {
  const writes: string[] = [];
  const writeText = vi.fn(async (text: string): Promise<void> => {
    writes.push(String(text));
    if (options.reject === true) throw new DOMException("", "NotAllowedError");
  });
  const undo = replaceProperty(navigator, "clipboard", { writeText });
  return { writes, restore: trackRestore(undo) };
}

export interface ShareDouble {
  /** `navigator.share` 로 받은 인자를 받은 차례로 쌓는다. */
  calls: ShareData[];
  restore(): void;
}

export interface ShareDoubleOptions {
  /** `resolve`(기본)는 공유를 마치고 `abort` 는 `AbortError` 로 reject 한다. */
  outcome?: "resolve" | "abort";
  /** `navigator.canShare` 가 낼 값이다. 기본은 참이다. `null` 이면 `canShare` 를 두지 않는다. */
  canShare?: boolean | null;
}

export function installShareDouble(options: ShareDoubleOptions = {}): ShareDouble {
  const { outcome = "resolve", canShare = true } = options;
  const calls: ShareData[] = [];
  const share = vi.fn(async (data: ShareData): Promise<void> => {
    calls.push(data);
    if (outcome === "abort") throw new DOMException("", "AbortError");
  });
  const undo = [replaceProperty(navigator, "share", share)];
  if (canShare !== null) undo.push(replaceProperty(navigator, "canShare", () => canShare));
  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
  });
  return { calls, restore };
}

export interface ResultWorldOptions {
  platform: PlatformKind;
  /** 주면 `navigator.share` 대역을 놓는다. 안 주면 `navigator.share` 가 없다. */
  share?: ShareDoubleOptions;
  /** 기본은 resolve 하는 클립보드 대역이다. */
  clipboard?: ClipboardDoubleOptions;
  /** 기본은 `toBlob` 이 Blob 을 내는 캔버스 대역이다. */
  canvas?: { toBlobNull?: boolean };
}

export interface ResultWorld {
  platform: PlatformDouble;
  download: DownloadDouble;
  clipboard: ClipboardDouble;
  /** `share` 옵션이 없었으면 null 이다. */
  share: ShareDouble | null;
  canvas: CanvasDouble;
  restore(): void;
}

/** 결과 화면 시험이 쓰는 대역을 한 번에 놓는다. 되돌리기는 `resetBrowserDoubles()` 가 맡고 `restore` 로도 걷는다. */
export function installResultWorld(options: ResultWorldOptions): ResultWorld {
  const platform = installPlatform(options.platform);
  const download = installDownloadDouble();
  const clipboard = installClipboardDouble(options.clipboard);
  const share = options.share === undefined ? null : installShareDouble(options.share);
  const canvas = installCanvasDouble(options.canvas);
  return {
    platform,
    download,
    clipboard,
    share,
    canvas,
    restore: () => {
      canvas.restore();
      share?.restore();
      clipboard.restore();
      download.restore();
      platform.restore();
    },
  };
}
