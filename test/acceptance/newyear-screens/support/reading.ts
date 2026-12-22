/** 신년 화면 인수 시험이 함께 쓰는 환경값·HTML 읽기·확인 함수다. node 와 jsdom 환경 모두에서 돈다. */
import { JSDOM } from "jsdom";
import { expect, vi } from "vitest";

import { newyearTexts } from "@/server/newyear/texts";
import type { NewyearView } from "@/server/newyear/view";
import {
  newyearAssetUrlsForTest,
  newyearKitSlotsForTest,
  newyearOgElementForTest,
  submitNewyearForTest,
  type KitSlot,
} from "@/test-support/newyear-screens";

import { renderToHtml } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { COPY, ddiRow, HEAD_KIT, stageOf, type FormInput, type Locale, type Sample } from "../fixtures/samples";

export const SITE_ORIGIN = "https://crossfate.test";

/** 공유 토큰 규칙이다. 괘 키는 없을 수 있고 띠 이름은 꼭 있다. */
export const SHARE_TOKEN = /^([1-8][1-6][1-3]-)?(rat|ox|tiger|rabbit|dragon|snake|horse|goat|monkey|rooster|dog|pig)$/;

/** 영어 화면과 검색 공개를 켠 배포를 흉내 낸다. 시험 끝에 `vi.unstubAllEnvs()` 로 되돌린다. */
export function stubNewyearEnv(): void {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE_ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
}

export const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;

export const uxKey = (key: string) => `[data-ux-key="ux.newyear_screens.${key}"]`;

export const parseDocument = (html: string): Document => new JSDOM(html).window.document;

const flat = (text: string) => text.replace(/\s+/g, " ").trim();

/** 화면에 보이는 글이다. script·style·head 를 빼고 공백을 하나로 줄인다. `without` 에 맞는 요소도 뺀다. */
export function visibleText(root: Element, without = ""): string {
  const copy = root.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll(`script, style, head${without === "" ? "" : `, ${without}`}`)) hidden.remove();
  return flat(copy.textContent ?? "");
}

/** `lang="ko"` 로 표시한 한국어 낱말을 뺀 글에 한글이 없는지 본다. */
export function expectNoHangul(root: Element, where: string): void {
  const text = visibleText(root, '[lang="ko"]');
  expect(text.length, `${where}: 본문이 비지 않는다`).toBeGreaterThan(0);
  expect(HANGUL.exec(text)?.[0] ?? null, `${where}: 영어 본문의 한글`).toBeNull();
}

/** 하나뿐이어야 하는 요소를 찾는다. 없거나 여럿이면 단언이 실패한다. */
export function only(root: ParentNode, selector: string, where: string): Element {
  const found = root.querySelectorAll(selector);
  expect(found.length, `${where}: ${selector} 개수`).toBe(1);
  return found[0]!;
}

export const onlyUx = (root: ParentNode, key: string, where: string): Element => only(root, uxKey(key), where);

export const textOf = (root: ParentNode, key: string, where: string): string => visibleText(onlyUx(root, key, where));

/** 글이 화면에 그대로 있는지 본다. 줄바꿈만 다른 것은 같은 글로 친다. */
export function expectShows(root: Element, text: string | null | undefined, where: string): void {
  expect(flat(text ?? "").length, `${where}: 기대 글이 비지 않는다`).toBeGreaterThan(0);
  expect(visibleText(root), where).toContain(flat(text ?? ""));
}

/** 표본을 실제 입력 액션에 넣어 화면 값을 받는다. 실패하면 단언이 떨어진다. */
export async function viewOf(locale: Locale, sample: Sample): Promise<NewyearView> {
  const result = await submitNewyearForTest(locale, sample.input as FormInput);
  expect(result.ok, `${locale} ${sample.name}: 결과가 나온다`).toBe(true);
  if (!result.ok) throw new Error("앞 단언이 막는다");
  return result.view;
}

export const isYearOnly = (sample: Sample): boolean => sample.input.mode === "year";

/** 칩에 보일 삼재 단계 글이다. 2027년에는 날삼재와 삼재 아님 둘뿐이다. */
export const chipText = (locale: Locale, branch: number): string =>
  stageOf(branch) === "nal" ? COPY[locale].chipNal : COPY[locale].chipNone;

export const KIT_SRC =
  /^\/newyear\/kit\/(zodiac-(rat|ox|tiger|rabbit|dragon|snake|horse|sheep|monkey|rooster|dog|pig)|book-tojeong)-(384|160|192)\.webp\?v=[^&#]+$/;

/** 그림 자리마다 그림 하나·크기·대체 글·주소를 본다. 자리 목록을 문서 순서로 낸다. */
export function expectKitSlots(html: string, locale: Locale, where: string): readonly KitSlot[] {
  const document = parseDocument(html);
  const boxes = [...document.querySelectorAll("[data-kit-slot]")];
  expect(boxes.length, `${where}: 그림 자리 수`).toBeGreaterThan(0);
  for (const box of boxes) {
    expect(box.querySelectorAll("img").length, `${where}: 자리 하나의 그림 수`).toBe(1);
    const image = only(box, "img[data-kit-asset]", where);
    expect(image.hasAttribute("alt"), `${where}: 대체 글 속성`).toBe(true);
  }
  const slots = newyearKitSlotsForTest(html);
  for (const slot of slots) {
    const at = `${where} ${slot.asset}`;
    expect(Number.isInteger(slot.boxWidth) && slot.boxWidth > 0, `${at}: 자리 너비 ${slot.boxWidth}`).toBe(true);
    expect(Number.isInteger(slot.boxHeight) && slot.boxHeight > 0, `${at}: 자리 높이 ${slot.boxHeight}`).toBe(true);
    expect([slot.width, slot.height], `${at}: 그림 크기 속성`).toEqual([slot.boxWidth, slot.boxHeight]);
    expect(slot.alt.trim().length, `${at}: 대체 글`).toBeGreaterThan(0);
    expect(HANGUL.test(slot.alt), `${at}: 대체 글의 한글 「${slot.alt}」`).toBe(locale === "ko");
    expect(slot.src, `${at}: 그림 주소`).toMatch(KIT_SRC);
    expect(KIT_SRC.exec(slot.src)?.[1], `${at}: 주소와 그림 이름`).toBe(slot.asset);
  }
  return slots;
}

/** 띠 그림 자리가 그 띠의 그림과 이름을 쓰는지 본다. */
export function expectDdiSlot(slot: KitSlot | undefined, branch: number, locale: Locale, where: string): void {
  const row = ddiRow(branch);
  expect(slot?.asset, `${where}: ${row.ko}띠 그림`).toBe(row.kit);
  const name = locale === "ko" ? row.ko : row.en.toLowerCase();
  expect((slot?.alt ?? "").toLowerCase(), `${where}: 대체 글의 띠 이름`).toContain(name);
}

export function expectHeadSlot(slot: KitSlot | undefined, locale: Locale, where: string): void {
  expect(slot?.asset, `${where}: 머리 그림`).toBe(HEAD_KIT);
  expect(slot?.alt, `${where}: 머리 그림 대체 글`).toBe(COPY[locale].headAlt);
}

const pathOf = (url: string) => url.replace(/[?#].*$/, "").toLowerCase();
export const glbUrls = (urls: readonly string[]): string[] => urls.filter((url) => pathOf(url).includes(".glb"));

export function expectNoGlb(html: string, where: string): void {
  expect(glbUrls(newyearAssetUrlsForTest(html)), `${where}: 3D 원본 요청`).toEqual([]);
}

export const isNoindex = (page: { html: string; headers: Headers }): boolean => {
  const metas = [...parseDocument(page.html).querySelectorAll('meta[name="robots"]')].map((meta) => meta.getAttribute("content") ?? "");
  return [...metas, page.headers.get("x-robots-tag") ?? ""].some((value) => /\bnoindex\b/i.test(value));
};

/** 결과·내 결과 화면의 최상위 상태다. */
export const stateOf = (root: ParentNode, where: string): string | null =>
  only(root, "[data-newyear-state]", where).getAttribute("data-newyear-state");

/** 스크린리더에 알리는 자리에 글이 있는지 본다. */
export function expectAnnounced(root: ParentNode, text: string, where: string, selector = '[role="status"], [aria-live]'): void {
  const live = [...root.querySelectorAll(selector)].map((element) => visibleText(element));
  expect(live.some((one) => one.includes(text)), `${where}: 알림 글 「${text}」 (${live.join(" / ")})`).toBe(true);
}

/** 띠 패가 그 띠의 지지 한자와 띠 이름을 보이는지 본다. */
export function expectSeal(seal: Element | undefined, branch: number, locale: Locale, where: string): void {
  const text = seal === undefined ? "" : visibleText(seal);
  const row = ddiRow(branch);
  const name = newyearTexts(locale).ddiName(branch);
  expect(name, `${where}: 띠 이름`).toContain(locale === "ko" ? row.ko : row.en);
  expect(text, `${where}: 패의 한자`).toContain(row.hanja);
  expect(text, `${where}: 패의 띠 이름`).toContain(name);
}

/** 미리보기 그림이 그리는 글이다. 요소마다 띄어 낸다. 그림이 없으면 null 이다. */
export async function ogText(locale: Locale, token: string): Promise<string | null> {
  const element = await newyearOgElementForTest(locale, token);
  if (element === null) return null;
  const root = parseDocument(renderToHtml(element)).body;
  const pieces: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === 3) pieces.push(node.textContent ?? "");
    for (const child of node.childNodes) walk(child);
  };
  walk(root);
  return flat(pieces.join(" "));
}

/** 부른 결과다. 던지면 까닭을 글로 돌려줘 뒤 단언이 기대값과 다르다고 잡게 한다. */
export async function outcomeOf<T>(run: () => T | Promise<T>): Promise<T | string> {
  try {
    return await run();
  } catch (error) {
    return `던짐: ${String(error)}`;
  }
}

/** 글에 들어 있는 네 자리 해 가운데 출생 해가 있는지 본다. */
export const hasNumber = (text: string, number: string): boolean => new RegExp(`(?<!\\d)${number}(?!\\d)`).test(text);
