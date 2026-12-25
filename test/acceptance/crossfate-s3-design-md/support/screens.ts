/**
 * 공개 화면 목록이다. 색·부품·언어 고르기·글 늘림 시험이 같은 목록을 돈다.
 * 결과·그룹·궁합·뽑기 주소는 넣은 고정 기록에서, 유형 주소는 사이트맵에서 만든다.
 */
import { expect } from "vitest";
import type { Page } from "playwright";

import { KEYS, sel, sleep, visible, visit } from "../../epic-20261220/support/kit";
import type { LocaleName } from "./expected";
import { resultPathOf, type Seed } from "./seed";
import { sitemapPaths } from "./web";

export interface PublicScreen {
  name: string;
  path: string;
  /** 주 행동의 Key 다. 앞의 것이 보이면 그것을 쓴다. 상세 리포트에는 주 행동이 없다. */
  primary: readonly string[];
  /** 언어 고르기가 가리킬 대상이다. 한국어 주소는 `/ko` 를 뗀 꼴이다. */
  alternate: string;
  /** 이것이 보여야 다 그려진 화면이다. */
  ready?: string;
  /** 언어 고르기 두 자리에 붙는 Key 의 앞부분이다. */
  languageKeys?: string;
  /** 빈 채로 이 버튼을 누르면 입력칸이 오류 상태가 된다. */
  errorSubmit?: string;
}

const HOME = { ko: "/", en: "/en" } as const satisfies Record<LocaleName, string>;
const START_LINK = "ux.seo_geo_aeo.01.start_link";
const LANGUAGE = "ux.crossfate_s3_design_md";

export async function publicScreens(baseUrl: string, seed: Seed): Promise<PublicScreen[]> {
  const listed = await sitemapPaths(baseUrl);
  const koType = listed.find((path) => path.startsWith("/type/"));
  const enType = listed.find((path) => path.startsWith("/en/type/"));
  const slip = seed.slips[0];
  if (koType === undefined || enType === undefined || slip === undefined) throw new Error("유형 주소나 뽑기 기록이 없다");
  const personal = ["ux.epic_20261102.01.card_personal"];

  return [
    { name: "첫 화면", path: "/ko", primary: personal, alternate: HOME.en, languageKeys: `${LANGUAGE}.01` },
    { name: "영어 첫 화면", path: "/en", primary: personal, alternate: HOME.ko },
    {
      name: "생년월일 입력",
      path: "/ko/birth",
      primary: ["ux.epic_20261104.02.submit_button"],
      alternate: "/en/birth",
      errorSubmit: "ux.epic_20261104.02.submit_button",
    },
    {
      name: "개인 결과",
      path: `/ko/result/${seed.resultId}`,
      primary: ["ux.epic_20261104.03.match_button"],
      alternate: `/en/result/${seed.resultId}`,
    },
    {
      name: "그룹",
      path: `/ko/group/${seed.groupId}`,
      primary: ["ux.epic_20261115_2.03.share_button"],
      alternate: `/en/group/${seed.groupId}`,
    },
    {
      name: "궁합",
      path: `/ko/match/${seed.matchId}`,
      primary: ["ux.epic_20261104.07.share_kakao", "ux.epic_20261104.07.share_copy"],
      alternate: `/en/match/${seed.matchId}`,
    },
    {
      name: "상세 리포트",
      path: `/ko/result/${seed.resultId}`,
      primary: [],
      alternate: `/en/result/${seed.resultId}`,
      ready: sel(KEYS.reportArea),
    },
    { name: "유형", path: `/ko${koType}`, primary: ["ux.type_intro_pages_32.01.cta_top"], alternate: enType },
    { name: "체계 허브", path: "/ko/system/saju", primary: [START_LINK], alternate: "/en/system/saju" },
    {
      name: "해설 글",
      path: "/ko/guides/birth-time-unknown",
      primary: [START_LINK],
      alternate: "/en/guides/birth-time-unknown",
    },
    {
      name: "뽑기",
      path: "/ko/santong",
      primary: KEYS.shakeStart,
      alternate: "/en/santong",
      ready: `${sel(KEYS.boxScene)}, ${sel(KEYS.fallbackBox)}`,
      languageKeys: `${LANGUAGE}.02`,
    },
    {
      name: "뽑기 결과",
      path: resultPathOf(slip),
      primary: KEYS.sajuCta,
      alternate: resultPathOf(slip).replace(/^(?:\/ko)?(?=\/)/, "/en"),
      ready: sel(KEYS.stickLine),
      languageKeys: `${LANGUAGE}.03`,
    },
    {
      name: "뽑기 공유",
      path: `/ko/santong/s/${seed.shareId}`,
      primary: ["ux.epic_20261119_i2.03.join_draw"],
      alternate: `/en/santong/s/${seed.shareId}`,
    },
  ];
}

/** 화면을 열고 다 그려질 때까지 기다린다. */
export async function showScreen(page: Page, baseUrl: string, screen: PublicScreen, where: string): Promise<void> {
  expect(await visit(page, `${baseUrl}${screen.path}`), `${where} 응답`).toBe(200);
  const ready = screen.ready ?? sel(screen.primary);
  // 뽑기 화면은 장면 자리와 정지 그림을 둘 다 DOM 에 두고 하나만 보인다. 보이는 것을 고르지 않으면 정지 그림으로
  // 물러선 화면에서 앞에 있는 숨은 장면 자리만 기다리다 떨어진다.
  expect.soft(await visible(page.locator(ready).filter({ visible: true }), 20_000), `${where} 다 그려짐 (${ready})`).toBe(true);
  await settle(page);
}

/** 브라우저에서 늦게 붙는 부품이 있어 요소 수가 0.6초 동안 그대로일 때까지 기다린다. */
export async function settle(page: Page): Promise<void> {
  let [count, still] = [-1, 0];
  for (let i = 0; i < 50 && still < 3; i += 1) {
    const now = await page.locator("body *").count();
    still = now === count ? still + 1 : 0;
    count = now;
    await sleep(200);
  }
}
