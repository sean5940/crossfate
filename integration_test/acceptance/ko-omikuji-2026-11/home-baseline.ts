/**
 * 첫 화면 기준 파일 도움 모듈이다(ADR-0055 2.4·6절 `home-baseline.ts`). 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 줍지 않는다.
 *
 * `dumpHomeBaseline(locale)` 은 `homePageElement(locale)` 를 서버 렌더로 끝까지 읽어 JSDOM 문서로 열고
 * 기능 줄(`card_list` 안 링크)·결과 수 줄 유무·문서의 모든 링크 대상을 뽑는다. 서버 렌더라 node·jsdom 어느 환경에서도 돈다.
 * 부르는 시험 파일이 머리에서 `server-only`·`next/server`·`next/headers` 를 대체하고
 * 결과 수 조회(`@/server/home/reading-count` 의 `getHomeReadingCount`)를 null 로 고정해야 한다.
 * 기능 줄 셋을 다 그리려고 그룹 단계를 연다(`FORTUNE_CALENDAR_PHASES`). 이 값도 부르는 쪽이 `vi.stubEnv` 로 둔다.
 *
 * `readHomeBaseline()` 은 같은 디렉터리의 `home-baseline.json` 이다. 그 파일은 이 증분 변경 직전 Source 기본 가지 커밋(B)에서
 * 한 번 뽑아 커밋했고 다시 뽑지 않는다. 궁합 카드의 글만 2026-12-26 에 손으로 고쳤다. 링크 하나로 여러 친구와 보게 되어
 * 「둘이서 봐요」 라는 설명을 바꿨다. 카드의 자리와 이름과 주소는 뽑은 그대로다.
 */

import type { AppLocale } from "@/i18n/config";

import { homePageElement } from "@/components/home/home-page-element";

import { renderStreamDocument } from "../epic-20261102/support/tc-helpers";
import baselineJson from "./home-baseline.json";
import { CARD_LIST, READING_COUNT, fold } from "./support/constants";

export interface HomeBaseline {
  sourceCommit: string;
  locales: Readonly<
    Record<
      AppLocale,
      { cards: readonly { key: string; text: string; href: string }[]; readingCountPresent: boolean; links: readonly string[] }
    >
  >;
}

/** 첫 화면 렌더에서 기능 줄·결과 수 줄 유무·링크 대상 목록을 뽑는다. 결과 수는 부르는 쪽이 null 로 고정한다. */
export async function dumpHomeBaseline(locale: AppLocale): Promise<HomeBaseline["locales"][AppLocale]> {
  const rendered = await renderStreamDocument(homePageElement(locale));
  try {
    const { document } = rendered;
    const list = document.querySelector(`[data-ux-key="${CARD_LIST}"]`);
    const cards = list === null
      ? []
      : Array.from(list.querySelectorAll("a[data-ux-key]")).map((card) => ({
          key: card.getAttribute("data-ux-key") ?? "",
          text: fold(card.textContent),
          href: card.getAttribute("href") ?? "",
        }));
    return {
      cards,
      readingCountPresent: document.querySelector(`[data-ux-key="${READING_COUNT}"]`) !== null,
      links: Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href") ?? ""),
    };
  } finally {
    rendered.close();
  }
}

/** 커밋한 기준 파일이다. */
export function readHomeBaseline(): HomeBaseline {
  return baselineJson as HomeBaseline;
}
