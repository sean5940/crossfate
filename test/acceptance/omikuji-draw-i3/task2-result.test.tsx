// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면 구성 인수 시험이다. TC-omikuji-draw-i3-003 을 다룬다(oracle: widget).
 * 일곱 단계 결과 화면에 수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길이 있고
 * 광고 모드와 상관없이 흉 결과에는 불태우기·가격·결제 길·광고 요청·불안 표현이 없는지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`OMIKUJI_RESULT_COPY_KO` 의 수묵화 대체 텍스트·본편 길 문구)과
 * 거짓 통과를 막는 대조(가격 꼴·광고 호스트 검사기가 양성 글을 잡는지, 광고 모드 대체가 실제로 켜지는지)만 본다.
 * 결과 화면은 `resolveOmikujiResultPage` 가 `found` 를 낸 뒤에만 그린다. 아직 채워지지 않은 진입점은 `renderResult` 가 단언 실패로 멈춘다.
 * 광고 요청 감시는 렌더마다 켜고 실제 시간으로 짧게 기다린 뒤 읽는다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";
import { stubMonetizationMode } from "@/test-support/omikuji";

import {
  AD_HOST_RE,
  ANXIETY_TERMS,
  BIRTH_KO,
  DAY0,
  DRAW_PATH,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  I2_KEY_HEAD,
  INK_ALT,
  PRICE_RE,
  PUSH_TERMS,
  TOKEN_A,
  key,
  resultPathOf,
  type Grade,
} from "./support/constants";
import { allByKey, norm, pathOf, textOf } from "./support/helpers";
import { installAdWatch, installIntersectionObserver, installNavigation, resetWidgetWorld, type AdWatch } from "./support/browser";
import { installGa4 } from "./support/ga4";
import { flush, pause, press, renderResult, until } from "./support/ui";
import { makeWorld, seed } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

let restoreMode: (() => void) | null = null;

afterEach(() => {
  restoreMode?.();
  restoreMode = null;
  resetWidgetWorld();
});

type AdMode = "pay" | "ad" | "unset";

const T003 = "TC-omikuji-draw-i3-003 일곱 단계 결과 화면에 수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길이 있고 광고 모드와 상관없이 흉 결과에는 불태우기·가격·결제 길·광고 요청·불안 표현이 없다";

/** 머리: 수묵화 대체 텍스트 일곱과 본편 길 문구가 구현의 같은 칸과 글자째 같고 두 검사기가 양성 글을 잡으며 광고 모드 대체가 켜진다. */
function expectHead003(): void {
  for (const grade of GRADES) expect(OMIKUJI_RESULT_COPY_KO.inkAlt[grade], `머리: inkAlt.${grade}`).toBe(INK_ALT[grade]);
  expect(OMIKUJI_RESULT_COPY_KO.sajuCta, "머리: sajuCta").toBe("생년월일로 교차운세 보기");
  expect(PRICE_RE.test("대흉 1,000원"), "머리: 가격 꼴 검사기가 가격 글을 잡는다").toBe(true);
  expect(AD_HOST_RE.test("https://securepubads.g.doubleclick.net/tag/js/gpt.js"), "머리: 광고 호스트 검사기가 광고 주소를 잡는다").toBe(true);
  const restore = stubMonetizationMode("ad");
  try {
    expect(process.env.MONETIZATION_MODE, "머리: 광고 모드 대체 뒤 MONETIZATION_MODE").toBe("ad");
  } finally {
    restore();
  }
}

/** 결과 화면 시험이 함께 놓는 대역이다: GA4·화면 진입 관찰자·이동 기록. 이동 기록 손잡이를 낸다. */
function placeCommonDoubles(): ReturnType<typeof installNavigation> {
  installGa4();
  installIntersectionObserver();
  return installNavigation();
}

/** `retired` 가 아닌 글이다. 흉은 전부, 그 밖은 첫 글 하나다. */
function drawableVerses(grade: Grade): OmikujiVerse[] {
  const drawable = OMIKUJI_VERSES_KO[grade].filter((verse) => verse.retired !== true);
  return (HYUNG as readonly Grade[]).includes(grade) ? drawable : drawable.slice(0, 1);
}

/** 렌더가 끝난 뒤 효과가 낼 수 있는 마이크로태스크·타이머·광고 요청이 모두 드러나도록 기다린다. */
async function settleScreen(): Promise<void> {
  await flush();
  await pause(20);
}

/** 한 렌더가 구성(수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길)을 갖췄는지 본다. */
function expectResultScreen(container: HTMLElement, grade: Grade, verse: OmikujiVerse, label: string): void {
  const names = allByKey(container, key("02.grade_name"));
  expect(names, `${label} 02.grade_name 개수`).toHaveLength(1);
  expect(names[0]?.tagName, `${label} 02.grade_name 요소`).toBe("H1");
  expect(textOf(names[0]), `${label} 02.grade_name 글`).toBe(GRADE_NAMES[grade]);

  const arts = allByKey(container, key("02.result_art"));
  expect(arts, `${label} 02.result_art 개수`).toHaveLength(1);
  const art = arts[0] as Element;
  const inks = allByKey(art, key("02.ink_art"));
  expect(inks, `${label} 02.result_art 안 02.ink_art 개수`).toHaveLength(1);
  expect(inks[0]?.tagName, `${label} 02.ink_art 요소`).toBe("IMG");
  expect(inks[0]?.getAttribute("alt"), `${label} 02.ink_art alt`).toBe(INK_ALT[grade]);

  const lines = [
    { name: "02.sijo_chojang", text: verse.chojang },
    { name: "02.sijo_jungjang", text: verse.jungjang },
    { name: "02.sijo_jongjang", text: verse.jongjang },
  ].map((line) => ({ ...line, found: allByKey(art, key(line.name)) }));
  for (const line of lines) {
    expect(line.found, `${label} ${line.name} 개수`).toHaveLength(1);
    expect(textOf(line.found[0]), `${label} ${line.name} 글`).toBe(norm(line.text));
    expect(textOf(line.found[0]), `${label} ${line.name} 비지 않음`).not.toBe("");
  }
  const [first, second, third] = lines.map((line) => line.found[0] as Element);
  const follows = (earlier: Element | undefined, later: Element | undefined): boolean =>
    ((earlier?.compareDocumentPosition(later as Node) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  expect(follows(first, second), `${label} 초장이 중장보다 앞`).toBe(true);
  expect(follows(second, third), `${label} 중장이 종장보다 앞`).toBe(true);

  expect(textOf(allByKey(container, key("02.reading"))[0]), `${label} 02.reading 글`).toBe(norm(verse.reading));
  const todos = allByKey(container, key("02.today_task"));
  expect(todos, `${label} 02.today_task 개수`).toHaveLength(1);
  expect(textOf(todos[0]), `${label} 02.today_task 글`).toBe(norm(`오늘 해 볼 일: ${verse.todo}`));
  const ctas = allByKey(container, key("02.main_path"));
  // 소흉·중흉·대흉 결과에는 본편 길이 없다(ADR-0050 2.6 넷째 갈래).
  if ((HYUNG as readonly Grade[]).includes(grade)) {
    expect(ctas, `${label} 02.main_path 개수(흉은 없다)`).toHaveLength(0);
    return;
  }
  expect(ctas, `${label} 02.main_path 개수`).toHaveLength(1);
  expect(textOf(ctas[0]), `${label} 02.main_path 글`).toBe(OMIKUJI_RESULT_COPY_KO.sajuCta);
}

/** 흉 결과 한 렌더에 불태우기·가격·결제 길·광고 요청·불안 표현이 없는지 본다. */
function expectCalmScreen(container: HTMLElement, watch: AdWatch, label: string): void {
  const text = norm(container.textContent ?? "");
  expect(text.split("불태우기").length - 1, `${label} 화면 글에 나온 「불태우기」 횟수`).toBe(0);
  expect(PRICE_RE.test(text), `${label} 가격 꼴 일치`).toBe(false);
  expect([...ANXIETY_TERMS, ...PUSH_TERMS].filter((term) => text.includes(term)), `${label} 화면 글의 불안·결제 유도 낱말`).toEqual([]);
  const allowed = [DRAW_PATH, BIRTH_KO, resultPathOf(DAY0, 1)];
  // 머리글·바닥글 같은 공통 틀의 내비게이션은 모든 화면에 같으므로 결과 본문의 링크만 본다.
  const bodyLinks = [...container.querySelectorAll("a[href]")].filter((link) => link.closest("[data-frame-chrome]") === null);
  for (const anchor of bodyLinks) {
    expect(allowed, `${label} 링크 ${anchor.getAttribute("href")}`).toContain(pathOf(anchor.getAttribute("href") ?? ""));
  }
  expect(allByKey(container, "ux.open_to_unlock.04.pay_button"), `${label} 결제 화면 Key 개수`).toHaveLength(0);
  const keys = [...container.querySelectorAll("[data-ux-key]")].map((node) => node.getAttribute("data-ux-key") ?? "");
  expect(keys.filter((name) => name.startsWith(I2_KEY_HEAD) || /burn/.test(name)), `${label} 옛 i2 Key 와 불태우기 Key`).toEqual([]);
  expect(watch.scriptSrcs().filter((src) => AD_HOST_RE.test(src)), `${label} 광고 호스트로 붙은 script 주소`).toEqual([]);
  expect(watch.fetchUrls().filter((url) => AD_HOST_RE.test(url)), `${label} 광고 호스트로 간 fetch 주소`).toEqual([]);
  expect(watch.googletagPresent(), `${label} window.googletag 가 있다`).toBe(false);
}

describe("TC-omikuji-draw-i3-003 결과 화면 구성", () => {
  for (const grade of GRADES) {
    it(`${T003} (${GRADE_NAMES[grade]})`, async () => {
      expectHead003();
      placeCommonDoubles();
      const isHyung = (HYUNG as readonly Grade[]).includes(grade);
      const verses = drawableVerses(grade);
      expect(verses.length, `${GRADE_NAMES[grade]} 단계에서 뽑을 수 있는 글 수`).toBeGreaterThanOrEqual(1);

      for (const verse of verses) {
        const modes: readonly AdMode[] = isHyung ? ["pay", "ad", "unset"] : ["pay"];
        for (const mode of modes) {
          const label = `${GRADE_NAMES[grade]} ${verse.no}번 글(${mode})`;
          restoreMode = stubMonetizationMode(mode);
          const world = makeWorld("memory");
          await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1, verseNo: verse.no });
          const watch = installAdWatch();
          const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
          await settleScreen();
          expectResultScreen(view.container, grade, verse, label);
          if (isHyung) expectCalmScreen(view.container, watch, label);
          view.unmount();
          watch.restore();
          restoreMode?.();
          restoreMode = null;
        }
      }
    });
  }

  it(`${T003} (대운 화면의 본편 길을 누르면 생년월일 입력으로 이동한다)`, async () => {
    expectHead003();
    const nav = placeCommonDoubles();
    const world = makeWorld("memory");
    await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });

    const ctas = allByKey(view.container, key("02.main_path"));
    expect(ctas, "대운 화면의 02.main_path 개수").toHaveLength(1);
    await press(ctas[0] as Element);
    // 이동은 누름 이벤트를 보낸 뒤에 일어난다. GA4 대역이 콜백을 타이머로 부르므로 이동을 기다린다.
    await until(() => nav.navigated().length >= 1);

    expect(nav.navigated(), "이동한 경로 수").toHaveLength(1);
    expect(pathOf(nav.navigated()[0] ?? ""), "이동한 경로").toBe(BIRTH_KO);
  });
});
