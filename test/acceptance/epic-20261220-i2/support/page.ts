/**
 * 브라우저 시험이 함께 쓰는 화면 도우미다. 탭·동의·꾹 누르기·gtag 탐침은 앞 에픽 `kit.ts` 것을 쓴다.
 */
import type { Page } from "playwright";

import { eventsNamed, sel, sleep, type GtagCall, type KeyAlias } from "../../epic-20261220/support/kit";

import { stickLabel } from "./expected";

/** 앞 에픽 `KEYS` 에 없는 Key 다. 첫 값이 계획 표기이고 뒤가 지금 화면 표기다. */
export const I2_KEYS = {
  pageTitle: ["ux.omikuji_draw.01.page_title"],
  deniedNotice: ["ux.omikuji_draw.01.denied_notice"],
  waitingMessage: ["ux.omikuji_draw.01.waiting_message", "ux.epic_20261119_i2.01.waiting_message"],
  failMessage: ["ux.omikuji_draw.01.fail_message", "ux.epic_20261119_i2.01.fail_message"],
  remaining: ["ux.omikuji_draw.01.remaining", "ux.epic_20261119_i2.01.remaining"],
  bucketSlot: ["ux.three_js_bucket.01.bucket_slot"],
  saveImage: ["ux.omikuji_draw.02.save_image", "ux.epic_20261119_i2.02.save_image"],
  nativeShare: ["ux.omikuji_draw.02.native_share", "ux.epic_20261119_i2.02.share_button"],
  openFail: ["ux.epic_20261220_i2.02.open_fail"],
  openRetry: ["ux.epic_20261220_i2.02.open_retry"],
  backToDraw: ["ux.epic_20261220_i2.02.back_to_draw"],
  itemMove: ["ux.epic_20261220_i2.02.item_move"],
  itemGossip: ["ux.epic_20261220_i2.02.item_gossip"],
  freeNotice: ["ux.epic_20261220_i2.03.free_notice"],
  matchShareBox: ["ux.epic_20261104.07.share_box"],
  matchShareTitle: ["ux.epic_20261104.07.share_title"],
  matchShareKakao: ["ux.epic_20261104.07.share_kakao"],
  matchShareCopy: ["ux.epic_20261104.07.share_copy"],
  matchShareNative: ["ux.epic_20261104.07.share_native"],
} as const satisfies Record<string, KeyAlias>;

/** 기기 공유가 있는 브라우저 흉내다. */
export const NATIVE_SHARE_INIT =
  'Object.defineProperty(navigator, "share", { configurable: true, value: async () => undefined });';

/** 카카오 SDK 가 있는 브라우저 흉내다. */
export const KAKAO_INIT = "window.Kakao = { Share: { sendScrap: () => undefined } };";

/** 동작 권한을 거절하는 브라우저 흉내다. */
export const MOTION_DENIED_INIT = `
  if (typeof window.DeviceMotionEvent === "undefined") window.DeviceMotionEvent = class extends Event {};
  Object.defineProperty(window.DeviceMotionEvent, "requestPermission", { configurable: true, value: async () => "denied" });
`;

/**
 * 테스트 계획 1절 「보이는 글」이다. 화면 글, 요소의 alt·aria-label·title·placeholder, 문서 제목, 메타 설명을 모은다.
 * `scope` 를 주면 그 요소 안만 보고 문서 제목·메타 설명은 뺀다.
 */
export async function collectText(page: Page, scope?: string): Promise<string> {
  return page.evaluate((selector) => {
    const roots = selector === null ? [document.body] : [...document.querySelectorAll<HTMLElement>(selector)];
    const out: string[] = [];
    for (const root of roots) {
      out.push(root.innerText);
      for (const node of [root, ...root.querySelectorAll("*")]) {
        for (const name of ["alt", "aria-label", "title", "placeholder"]) {
          const value = node.getAttribute(name);
          if (value !== null && value !== "") out.push(value);
        }
      }
    }
    if (selector === null) {
      out.push(document.title, document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "");
    }
    return out.join("\n");
  }, scope ?? null);
}

/** 요소가 화면에 들게 내린다. 없으면 거짓이다. */
export async function scrollTo(page: Page, keys: KeyAlias): Promise<boolean> {
  return page
    .locator(sel(keys))
    .first()
    .scrollIntoViewIfNeeded({ timeout: 10_000 })
    .then(
      () => true,
      () => false,
    );
}

export interface ItemRow {
  key: string;
  label: string;
  line: string;
}

/** 항목 목록의 줄이다. 문서 차례 그대로다. */
export async function itemRows(page: Page, listKeys: KeyAlias): Promise<ItemRow[]> {
  return page.locator(sel(listKeys)).evaluateAll((lists) =>
    lists.flatMap((list) =>
      [...list.querySelectorAll('[data-ux-key*=".item_"]')].map((row) => ({
        key: row.getAttribute("data-ux-key") ?? "",
        label: (row.querySelector("dt")?.textContent ?? "").trim(),
        line: (row.querySelector("dd")?.textContent ?? "").trim(),
      })),
    ),
  );
}

export interface EventSecrets {
  /** 항목 문구와 시조 줄이다. */
  texts: readonly string[];
  stickNo: number;
  /** 브라우저 토큰과 기록 아이디다. */
  ids: readonly string[];
}

/**
 * 테스트 계획 1절 「매개변수 검사」다. 이벤트 매개변수의 키·값에서 새면 안 되는 값을 찾아 적는다.
 * 막대 번호 숫자는 다른 숫자의 일부와 겹치므로 완전히 같을 때만 세고 긴 글은 포함만 해도 센다.
 */
export function leaks(params: readonly Record<string, unknown>[], secrets: EventSecrets): string[] {
  const long = [...secrets.texts, ...secrets.ids, stickLabel(secrets.stickNo)];
  // 견줄 글이 비면 아무것도 못 찾고 통과하므로 그것도 실패로 센다
  const found: string[] = long.includes("") ? ["(견줄 글이 비었다)"] : [];
  const check = (value: string) => {
    if (value === String(secrets.stickNo)) found.push(value);
    for (const text of long) if (text !== "" && value.includes(text)) found.push(text);
  };
  const walk = (value: unknown) => {
    if (typeof value === "object" && value !== null) {
      for (const [key, inner] of Object.entries(value)) {
        check(key);
        walk(inner);
      }
    } else {
      check(String(value));
    }
  };
  // 이벤트 차례 번호가 막대 번호와 겹치지 않게 이벤트마다 따로 훑는다
  for (const one of params) walk(one);
  return found;
}

/**
 * 이벤트가 `count` 건 이상 쌓일 때까지 최대 10초 기다리고, 1초 더 지켜본 뒤 읽는다.
 * 「정확히 N건」은 돌려받은 목록의 길이로 단언한다.
 */
export async function settledEvents(
  read: () => Promise<GtagCall[]>,
  name: string,
  count: number,
): Promise<Record<string, unknown>[]> {
  const until = Date.now() + 10_000;
  while (Date.now() < until && eventsNamed(await read(), name).length < count) await sleep(200);
  await sleep(1000);
  return eventsNamed(await read(), name);
}
