/**
 * jsdom 시험이 화면을 그리고 누르고 기다릴 때 쓰는 도우미다. 화면 도구를 불러오므로 node 시험에서는 부르지 않는다.
 *
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 기대값은 `constants.ts` 의 독립 상수에서 온다.
 *
 * - 그리기: `renderPanel`(뽑기 패널)과 `renderResult`(`resolveOmikujiResultPage` 가 `found` 를 낸 뒤 그 요소를 그린다).
 *   스텁이 던지거나 `found` 가 아니면 요소를 쓰기 전에 단언 실패로 멈춘다.
 * - 기다리기: `pause`(실제 시간)·`until`(조건이 참이 될 때까지)·`flush`(마이크로태스크와 매크로태스크 몇 바퀴)·`advanceMs`(가짜 타이머를 나눠 앞당김).
 * - 누르기: `press`(누르고 거기서 시작한 비동기 갱신이 가라앉을 때까지 기다림).
 * - 결과 화면 대역: `placeResultDoubles`(내려받기·캔버스·클립보드·시스템 공유 대역을 한꺼번에 놓음).
 * - 소리 기록: `logAudioPlays` 는 이미 놓인 오디오 대역을 감싸 「들리는 재생」 을 이벤트 기록에도 쌓는다.
 *
 * 놓은 대역은 `resetBrowserDoubles()`(`resetWidgetWorld()` 가 부른다)가 걷는다.
 */

import { act, fireEvent, type RenderResult } from "@testing-library/react";
import { expect, vi } from "vitest";

import { replaceProperty, trackRestore, type CanvasDouble } from "../../omikuji-draw/support/browser-doubles";

import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import {
  installCanvasDouble,
  installClipboardDouble,
  installDownloadDouble,
  installShareDouble,
  type ClipboardDouble,
  type DownloadDouble,
  type ShareDouble,
} from "./browser";
import type { EventLog } from "./ga4";
import { expectOk, outcomeOf, pathOf, pd } from "./helpers";
import type { OmikujiTestWorld } from "./world";

/** 가짜 타이머를 놓기 전에 잡아 둔다. 가짜 타이머가 켜져 있어도 실제 시간으로 기다리려는 것이다. */
const realSetTimeout = globalThis.setTimeout;

/** 실제 시간으로 `ms` 만큼 기다린다. 응답 처리와 화면 갱신이 끝나도록 `act` 안에서 기다린다. */
export async function pause(ms: number): Promise<void> {
  await act(async () => {
    await new Promise<void>((resolve) => realSetTimeout(resolve, ms));
  });
}

/**
 * 조건이 참이 될 때까지 최대 6초 기다린다. 끝내 거짓이면 거짓을 낸다. 단언은 부른 쪽이 한다.
 * 뽑기 연출(흔들림 한 바퀴 이상 + 막대 단계, 최대 2.4초 안팎, epic-20261119 ADR-0047)이 끝나야 결과로 이동해서 처음 1초에서 늘렸다.
 * 가짜 타이머가 켜져 있으면 연출 타이머가 저절로 흐르지 않아서 한 바퀴마다 가짜 시각을 100ms 앞당긴다.
 */
export async function until(predicate: () => boolean | Promise<boolean>): Promise<boolean> {
  for (let i = 0; i < 240; i += 1) {
    if (await predicate()) return true;
    if (vi.isFakeTimers()) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });
    }
    await pause(25);
  }
  return predicate();
}

/** 마이크로태스크와 실제 매크로태스크 한 바퀴를 몇 번 돌린다. 가짜 타이머가 켜져 있으면 0ms 타이머도 함께 돌린다. 시각은 앞당기지 않는다. */
export async function flush(rounds = 6): Promise<void> {
  await act(async () => {
    for (let i = 0; i < rounds; i += 1) {
      for (let j = 0; j < 8; j += 1) await Promise.resolve();
      if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(0);
      await new Promise<void>((resolve) => setImmediate(resolve));
    }
  });
}

/** 요소를 누르고 거기서 시작한 비동기 갱신이 가라앉을 때까지 기다린다. */
export async function press(el: Element): Promise<void> {
  act(() => {
    fireEvent.click(el);
  });
  await flush();
}

/** 가짜 타이머를 `ms` 만큼 앞당긴다. 250ms 씩 나누고 그때마다 `flush` 한다. */
export async function advanceMs(ms: number): Promise<void> {
  let left = ms;
  while (left > 0) {
    const step = Math.min(250, left);
    left -= step;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(step);
    });
    await flush();
  }
}

/**
 * 이미 놓인 `HTMLMediaElement.prototype.play` 대역을 감싸 「들리는 재생」(`muted` 가 거짓이고 `volume > 0`)을 `log` 에 `audio.play` 항목으로도 쌓는다.
 * 항목의 `detail` 은 재생한 요소의 `src` 경로다. 이동·진동·이벤트 기록과 앞뒤를 묻으려는 것이다. 오디오 대역을 먼저 놓는다.
 */
export function logAudioPlays(log: EventLog): void {
  const inner = HTMLMediaElement.prototype.play;
  const undo = replaceProperty(HTMLMediaElement.prototype, "play", function play(this: HTMLMediaElement) {
    if (!this.muted && this.volume > 0) log.add("audio.play", pathOf(this.src));
    return inner.call(this);
  });
  trackRestore(undo);
}

export interface ResultDoubleOptions {
  /** 클립보드 쓰기 문맥이다. 기본은 허용이다. */
  clipboard?: "allow" | "deny" | "none";
  /** 시스템 공유 문맥이다. 기본은 없음이고 `resolve` 는 공유를 마치며 `abort` 는 `AbortError` 로 끝난다. */
  share?: "none" | "resolve" | "abort";
  /** 참이면 캔버스 `toBlob` 이 `null` 을 내 이미지 만들기가 실패한다. */
  toBlobNull?: boolean;
}

export interface ResultDoubles {
  clipboard: ClipboardDouble;
  share: ShareDouble;
  download: DownloadDouble;
  canvas: CanvasDouble;
}

/** 결과 화면의 저장·복사·공유가 쓰는 브라우저 대역(내려받기·캔버스·클립보드·시스템 공유)을 한꺼번에 놓는다. 걷기는 `resetWidgetWorld()` 가 한다. */
export function placeResultDoubles(options: ResultDoubleOptions = {}): ResultDoubles {
  const download = installDownloadDouble();
  const canvas = installCanvasDouble(options.toBlobNull === true ? { toBlobNull: true } : {});
  const clipboard = installClipboardDouble({ mode: options.clipboard ?? "allow" });
  const share = options.share === undefined || options.share === "none" ? installShareDouble({ supported: false }) : installShareDouble({ outcome: options.share });
  return { clipboard, share, download, canvas };
}

export interface PanelOptions {
  remaining: number;
  lastResultPath?: string | null;
  /** `'denied'` 면 실제 동의 제공자로 그린다. 안 주면 제공자 없이 그린다. */
  consent?: "denied";
}

/** `<OmikujiDrawPanel remaining lastResultPath copy endpoint />` 를 그린다. `sound`·`storage`·`nav` 칸은 주지 않는다(기본값을 쓴다). */
export async function renderPanel(options: PanelOptions): Promise<RenderResult> {
  const { render } = await import("@testing-library/react");
  const { OmikujiDrawPanel } = await import("@/components/omikuji/OmikujiDrawPanel");
  const { OMIKUJI_DRAW_COPY_KO } = await import("@/components/omikuji/copy");
  const { OMIKUJI_DRAWS_ENDPOINT } = await import("@/server/omikuji/handle-draw");
  const element = React.createElement(OmikujiDrawPanel, {
    remaining: options.remaining,
    lastResultPath: options.lastResultPath ?? null,
    copy: OMIKUJI_DRAW_COPY_KO,
    endpoint: OMIKUJI_DRAWS_ENDPOINT,
  });
  if (options.consent === undefined) return render(element);
  const { renderWithConsent } = await import("./ga4");
  return renderWithConsent(element, { locale: "ko", initialConsent: options.consent });
}

export interface ResultTarget {
  day: string;
  n: number;
}

/**
 * 결과 화면 진입점(`resolveOmikujiResultPage`)을 부르고 `found` 가 나온 뒤에 그 요소를 그린다.
 * 던지거나 `found` 가 아니면 요소를 쓰기 전에 단언 실패로 멈춘다(`not_found` 요소는 스텁이 빈 요소라 그려도 던지지 않는다).
 * `consent` 가 `'denied'` 면 실제 동의 제공자로 그린다. 안 주면 제공자 없이 그린다(GA4 대역을 놓은 시험).
 */
export async function renderResult(world: OmikujiTestWorld, token: string | null, target: ResultTarget, consent?: "denied"): Promise<RenderResult> {
  const { render } = await import("@testing-library/react");
  const page = await import("@/app/[locale]/omikuji/result/[day]/[n]/page");
  const outcome = await outcomeOf(() => page.resolveOmikujiResultPage({ day: target.day, n: String(target.n) }, pd(world, token)));
  expect(outcome.kind, `결과 화면 진입점(${target.day} ${target.n}) 호출 결과`).toBe("value");
  const resolved = outcome.kind === "value" ? outcome.value : null;
  expect(resolved?.kind, `결과 화면(${target.day} ${target.n}) 판정 종류`).toBe("found");
  const element = await expectOk(() => (resolved as NonNullable<typeof resolved>).element, `결과 화면(${target.day} ${target.n}) 요소`);
  if (consent === undefined) return render(element);
  const { renderWithConsent } = await import("./ga4");
  return renderWithConsent(element, { locale: "ko", initialConsent: consent });
}

/** `router.replace` 로 받은 결과 주소(`/omikuji/result/<날짜>/<회차>`)를 날짜와 회차로 나눈다. 꼴이 다르면 null 이다. */
export function resultTargetOf(href: string | undefined): ResultTarget | null {
  const match = /^\/omikuji\/result\/(\d{4}-\d{2}-\d{2})\/([1-3])$/.exec(pathOf(href ?? ""));
  return match === null ? null : { day: match[1] as string, n: Number(match[2]) };
}
