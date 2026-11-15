/**
 * 공유 상자 widget TC(002~005)와 공유 기준 주소 골든 추출 스크립트가 함께 쓰는 렌더 준비 코드다.
 *
 * 골든 커밋(`4ef657cb`)에 있는 모듈만 import 한다. 이 에픽에서 새로 생긴 `captureOutgoingShares`·`share-tag`·새 Key 는 쓰지 않는다.
 * 그래서 공유 대역은 부르는 쪽이 만들어 `ShareCapture` 꼴로 넘기고, 상자를 찾는 일도 부르는 쪽이 한다.
 *
 * - 아이디: 결과·궁합 아이디는 저장소가 `crypto.getRandomValues` 로 만든다. 만드는 동안만 호출 차례에 따라 정해지는 바이트로 바꿔 두 번 돌려도 같은 주소가 나온다.
 * - 같은 jsdom 주소(`https://crossfate.app/`)와 같은 픽스처로 그려야 추출한 주소와 TC 가 읽는 주소가 같다.
 * - 시험 파일이 머리에 `vi.mock` 줄(앞 에픽 `task5-match-share.test.tsx` 와 같은 목록)을 직접 둔다. `vi.mock` 은 호이스팅 때문에 이 모듈이 대신 걸 수 없다.
 */

import { act, render, waitFor } from "@testing-library/react";
import { expect, vi } from "vitest";

import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { GroupInviteLink } from "@/components/fortune-calendar/GroupInviteLink";
import { GROUP_AREA_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";

import { resetEpicContext, useCreatorBrowser, useOtherBrowser, useSalesOpenKo } from "../../../../integration_test/acceptance/epic-20261104/support/context";
import { GROUP_IDS } from "../../../../integration_test/acceptance/fortune-calendar/support/groups";
import { stubFetch } from "../../../../integration_test/acceptance/open-to-unlock/support/fetch-swap";
import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import {
  createLockedMatch,
  found,
  installIntersectionObserverStub,
  press,
  resetIntersectionObserverStub,
  seedOpenedMatch,
  type IntersectionObserverStub,
} from "../../epic-20261104/support/shared";

export const SHARE_SPOTS = ["result", "match_locked", "match_unlocked", "invite_owner", "group_page", "group_result_area"] as const;
export type ShareSpot = (typeof SHARE_SPOTS)[number];

export interface SentShare {
  method: "kakao" | "copy" | "native";
  urls: string[];
}

/** 공유 대역이 모은 나간 링크를 읽는 쪽이다. `captureOutgoingShares` 의 반환값과 같은 꼴이다. */
export interface ShareCapture {
  sent(): SentShare[];
}

export interface ShareWorld {
  resultId: string;
  inviteId: string;
  matchId: string;
}

const OPENED_AT = new Date("2026-11-10T00:00:00.000Z");

/** 저장소가 아이디를 만드는 동안만 `crypto.getRandomValues` 를 호출 차례로 정한 바이트로 바꾼다. 되돌리는 함수를 낸다. */
function useFixedRandomBytes(): () => void {
  let calls = 0;
  const spy = vi.spyOn(globalThis.crypto, "getRandomValues").mockImplementation(((array: ArrayBufferView) => {
    calls += 1;
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    for (let index = 0; index < bytes.length; index += 1) bytes[index] = (calls * 41 + index * 17 + 7) % 256;
    return array;
  }) as never);
  return () => spy.mockRestore();
}

/** 결과 하나와 그 결과로 만든 잠긴 궁합을 만든다. 시험 DB 가 새로 열린 뒤 부르면 아이디가 늘 같다. */
export async function createShareWorld(): Promise<ShareWorld> {
  const restore = useFixedRandomBytes();
  try {
    const { resultId, inviteId, matchId } = await createLockedMatch();
    return { resultId, inviteId, matchId };
  } finally {
    restore();
  }
}

/** 누름 처리기가 부른 비동기 일이 끝나도록 한 번 비운다. */
export async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

/** 화면이 그려진 뒤 효과가 돌 시간을 준다. */
export async function settleEffects(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
}

/** 공유 대역을 놓은 뒤 `navigator.share` 만 지운다. 되돌리는 일은 공유 대역의 `restore` 가 한다. */
export function removeNavigatorShare(): void {
  Object.defineProperty(navigator, "share", { configurable: true, writable: true, value: undefined });
}

/** 버튼의 접근 이름이다. `aria-label` 이 있으면 그것이고 없으면 글자의 공백을 접은 것이다. */
export function accessibleName(element: Element): string {
  return element.getAttribute("aria-label") ?? (element.textContent ?? "").replace(/\s+/g, " ").trim();
}

/** 상자 안의 버튼(`button` 과 `role="button"`)을 문서 순서로 낸다. */
export function buttonsOf(box: Element): HTMLElement[] {
  return Array.from(box.querySelectorAll<HTMLElement>('button, [role="button"]'));
}

export interface PressedButton {
  /** 누르기 전에 읽은 접근 이름이다. 링크 복사는 누른 뒤 글이 바뀌므로 먼저 읽는다. */
  name: string;
  /** 이 버튼을 누르면서 늘어난 나간 링크다. */
  sent: SentShare[];
}

/** 상자 안 버튼을 문서 순서로 하나씩 누르고 누를 때마다 늘어난 나간 링크를 모은다. */
export async function pressEachButton(box: Element, cap: ShareCapture): Promise<PressedButton[]> {
  const buttons = buttonsOf(box);
  const names = buttons.map(accessibleName);
  const pressed: PressedButton[] = [];
  for (const [index, button] of buttons.entries()) {
    const before = cap.sent().length;
    press(button);
    await flush();
    pressed.push({ name: names[index] ?? "", sent: cap.sent().slice(before) });
  }
  return pressed;
}

export interface RenderedSpot {
  container: HTMLElement;
  observer: IntersectionObserverStub;
}

/**
 * 한 자리의 화면을 jsdom 에 그린다.
 * 연 궁합(`match_unlocked`)은 구매를 시드한 뒤 그리므로 같은 세계에서 잠긴 궁합을 먼저 그리고 연 궁합을 나중에 그린다.
 * 공유 대역은 이 함수를 부르기 전에 놓는다(궁합 상자의 카카오 버튼은 마운트 때 `window.Kakao` 를 읽는다).
 */
export async function renderSpot(spot: ShareSpot, world: ShareWorld): Promise<RenderedSpot> {
  resetIntersectionObserverStub();
  const observer = installIntersectionObserverStub();
  const container = await renderBody(spot, world);
  await settleEffects();
  return { container, observer };
}

async function renderBody(spot: ShareSpot, world: ShareWorld): Promise<HTMLElement> {
  switch (spot) {
    case "result": {
      useSalesOpenKo();
      useOtherBrowser(world.resultId, "none");
      const { resultPageElement } = await import("@/components/result-layout/result-page-element");
      return render(await resultPageElement("ko", world.resultId)).container;
    }
    case "match_locked":
    case "match_unlocked": {
      useSalesOpenKo();
      if (spot === "match_unlocked") await seedOpenedMatch(world.matchId, OPENED_AT);
      const { lockedMatchPageElement } = await import("@/test-support/epic-20261104");
      return render(await lockedMatchPageElement("ko", world.matchId, { creatorResultIds: [world.resultId] })).container;
    }
    case "invite_owner": {
      useCreatorBrowser(world.resultId);
      const { invitePageElement } = await import("@/test-support/epic-20261104");
      return render(await invitePageElement("ko", world.inviteId, { creatorResultIds: [world.resultId] })).container;
    }
    case "group_page":
      return render(
        React.createElement(GroupInviteLink, { invitePath: `/ko/group/${GROUP_IDS.G}/join`, label: GROUP_AREA_MESSAGES_KO.inviteLinkLabel }),
      ).container;
    case "group_result_area": {
      stubFetch(async () =>
        Response.json(
          { status: "created", groupId: GROUP_IDS.G, groupPath: `/ko/group/${GROUP_IDS.G}`, invitePath: `/ko/group/${GROUP_IDS.G}/join` },
          { status: 200 },
        ),
      );
      const { container } = render(React.createElement(GroupArea, { resultId: "r-a", locale: "ko", links: [], messages: GROUP_AREA_MESSAGES_KO }));
      const create = found(container.querySelector<HTMLElement>('[data-ux-key="ux.fortune_calendar.05.create_button"]'), "그룹 자리 05.create_button");
      press(create);
      await waitFor(() => expect(container.querySelector('[data-ux-key="ux.fortune_calendar.05.created_notice"]')).not.toBeNull());
      return container;
    }
  }
}

/** 시험 파일의 `afterEach` 가 부른다. 이 모듈이 바꾼 문맥을 되돌린다. */
export function resetShareWorld(): void {
  resetIntersectionObserverStub();
  resetEpicContext();
  vi.unstubAllGlobals();
}
