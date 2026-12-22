/**
 * 공유 묶음 넷을 jsdom 에 그리고 수단을 누르는 도우미다. TC-global-reach-10k-012·017·018·019 가 쓴다.
 *
 * - 상자·props·수단은 `fixtures/share-links.json` 을 따른다. 묶음은 화면 전체가 아니라 상자 하나를 화면이 넘기는 props 로 그린다.
 * - 뽑기와 그룹은 영어 화면이 없다. 영어 판은 같은 상자를 영어 문구 공급자 안에 그린 것이다.
 * - 주소에는 지어낸 생년월일 글자를 넣어 둔다. 표지를 붙이면서 그 글자가 늘어나는지 세려는 것이다. */

import { act, render } from "@testing-library/react";
import { expect } from "vitest";

import { MatchShareBox, ShareBar } from "@/components/ShareBar";
import { GroupInviteLink } from "@/components/fortune-calendar/GroupInviteLink";
import { GROUP_AREA_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { OmikujiShareBox } from "@/components/omikuji/OmikujiShareBox";
import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { ShareViewTracker } from "@/components/share/ShareViewTracker";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";

import { React, press, type IntersectionObserverStub } from "../../epic-20261104/support/shared";
import shareLinks from "../fixtures/share-links.json";

export const SURFACES = ["omikuji", "result", "match", "group"] as const;
export type Surface = (typeof SURFACES)[number];
export type SceneLang = "ko" | "en";
export type Method = "kakao" | "copy" | "native";
/** 나간 수단이 `share_click` 의 `method` 로 적히는 값이다. */
export const CLICK_METHOD: Readonly<Record<Method, string>> = { kakao: "kakao", copy: "link", native: "system" };

const ORIGIN = "https://crossfate.app";
/** 지어낸 생년월일이 든 아이디다. */
const DATED_ID = "abc-1990-05-17";
export const DATE_PIECES = ["1990", "05", "17"] as const;

/** 상자 안에 주소 글자가 보이는 화면과 그 Key 다. 개인 결과 상자에는 주소 글자가 없다. */
const VISIBLE_URL_KEY: Readonly<Record<Surface, string | null>> = {
  // 레지스트리는 앞 머리(ux.omikuji_draw.)로 적었지만 화면은 앞 에픽이 정한 이 Key 를 쓴다.
  omikuji: "ux.omikuji_draw_i3.02.share_url",
  result: null,
  match: "ux.epic_20261115_2.02.share_url",
  group: "ux.fortune_calendar.07.invite_link",
};

export function linkRow(surface: Surface) {
  const row = shareLinks.find((item) => item.surface === surface);
  if (row === undefined) throw new Error(`share-links.json 에 ${surface} 행이 없습니다`);
  return row;
}

/** 받는 쪽 경로다. 영어 화면이 없는 두 화면은 한국어 경로를 쓴다. */
function receivePath(surface: Surface, lang: SceneLang): string {
  const { receivePath: paths } = linkRow(surface);
  return (paths[lang] ?? paths.ko).replace(/<(shareId|id)>/, DATED_ID);
}

function boxElement(surface: Surface, lang: SceneLang, marked: boolean) {
  const path = receivePath(surface, lang);
  // 그룹 상자의 props 타입에는 아직 surface 칸이 없다. 네 상자를 같은 꼴로 넘기려고 타입을 넓힌다.
  const draw = (component: unknown, props: Record<string, unknown>) =>
    React.createElement(component as Parameters<typeof React.createElement>[0], (marked ? { ...props, surface } : props) as never);
  switch (surface) {
    case "omikuji":
      return draw(OmikujiShareBox, { url: `${ORIGIN}${path}?${linkRow(surface).fixedQuery}`, grade: "jungun", copy: OMIKUJI_RESULT_COPY_KO });
    case "result":
      return draw(ShareBar, { path: `/result/${DATED_ID}` });
    case "match":
      return draw(MatchShareBox, { state: "locked", url: path, title: "친구에게 이 궁합 보내기" });
    case "group":
      return draw(GroupInviteLink, { invitePath: path, label: GROUP_AREA_MESSAGES_KO.inviteLinkLabel });
  }
}

export interface DrawnScene {
  box: HTMLElement;
  unmount(): void;
}

/**
 * 묶음 하나를 그린다. `tracked` 이면 화면이 하듯 `ShareViewTracker` 로 바깥을 감싼다.
 * 관찰은 DOM 요소에만 걸리므로 상자를 `div` 하나에 넣어 넘긴다. */
export async function drawScene(surface: Surface, lang: SceneLang, options: { marked: boolean; tracked?: boolean }): Promise<DrawnScene> {
  const box = boxElement(surface, lang, options.marked);
  const wrapped = options.tracked === true ? React.createElement(ShareViewTracker, { surface, children: React.createElement("div", null, box) }) : box;
  const view = render(React.createElement(I18nProvider, { locale: lang, messages: pickClientMessages(getMessages(lang).ui), children: wrapped }));
  await settle();
  const found = view.container.querySelector<HTMLElement>(linkRow(surface).boxSelector);
  expect(found, `${surface} ${lang} 공유 상자`).not.toBeNull();
  return { box: found as HTMLElement, unmount: view.unmount };
}

/** 효과와 누름 처리기의 비동기 일이 끝나게 한다. */
export async function settle(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}

type ButtonKind = Method | "save";

function kindOfButton(button: Element): ButtonKind {
  const name = (button.getAttribute("aria-label") ?? button.textContent ?? "").replace(/\s+/g, " ").trim();
  if (/카카오|kakao/i.test(name)) return "kakao";
  if (/저장|save/i.test(name)) return "save";
  // 영어 복사 버튼은 누른 뒤 글이 Copied 로 바뀐다.
  if (/복사|cop(y|ied)/i.test(name)) return "copy";
  return "native";
}

export function buttonOf(box: Element, kind: ButtonKind): HTMLElement | null {
  return [...box.querySelectorAll<HTMLElement>('button, [role="button"]')].find((button) => kindOfButton(button) === kind) ?? null;
}

/** 그 수단의 버튼을 한 번 누른다. 버튼이 없으면 단언 실패로 멈춘다. */
export async function pressMethod(box: Element, kind: ButtonKind, what: string): Promise<void> {
  const button = buttonOf(box, kind);
  expect(button, `${what} ${kind} 버튼`).not.toBeNull();
  press(button as HTMLElement);
  await settle();
}

/** 상자에 보이는 주소 글자다. 주소를 보이지 않는 상자는 null 이다. */
export function visibleUrl(box: Element, surface: Surface): string | null {
  const key = VISIBLE_URL_KEY[surface];
  if (key === null) return null;
  const node = box.querySelector(`[data-ux-key="${key}"]`);
  expect(node, `${surface} 보이는 주소 ${key}`).not.toBeNull();
  return (node?.textContent ?? "").trim();
}

/** 지금 관찰 중인 요소 가운데 상자 자신과 그 위아래 요소에 교차 비율을 넣는다. 0 이면 벗어난 것이다. */
export async function moveTo(observer: IntersectionObserverStub, box: Element, ratio: number): Promise<void> {
  const targets = new Set(observer.instances.flatMap((instance) => [...instance.targets]).filter((target) => target.contains(box) || box.contains(target)));
  act(() => {
    for (const target of targets) observer.fire(target, { isIntersecting: ratio > 0, intersectionRatio: ratio });
  });
  await settle();
}
