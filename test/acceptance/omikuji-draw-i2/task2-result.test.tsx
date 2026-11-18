// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면 인수 시험이다. TC-omikuji-draw-i2-003·005 를 다룬다(oracle: widget).
 * 003 은 일곱 단계 결과 화면의 구성(수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길)과 흉 결과의 금지 표현을 본다.
 * 005 는 저장 이미지 명세·그리기, 저장·링크 복사·시스템 공유 동작과 공유 주소(utm·같은 공유 ID)를 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`OMIKUJI_RESULT_COPY_KO`)만 구현과 견준다.
 * 결과 화면은 `renderOmikujiResultPage` 가 낸 요소를 그린다. 아직 채워지지 않은 진입점은 던지지 않게 `expectOk` 로 받아 본문 단언에서 멈춘다.
 * 글 기대값은 `OMIKUJI_VERSES_KO`(문구 풀)와 `verseFor` 에서 읽고 화면 Key 는 이 에픽 Key(`ux.omikuji_draw_i2.02.*`)다.
 * 저장소는 `db: 'memory'` 만 쓴다. `@testing-library/user-event` 가 저장소에 없어 누름은 `fireEvent` 로 보낸다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";
import { verseFor } from "@/server/omikuji/verses";

import {
  ANXIETY_TERMS,
  BIRTH_KO,
  DAY0,
  DRAW_PATH,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  INK_ALT,
  PRICE_RE,
  PROD_ORIGIN,
  PUSH_TERMS,
  SHARE_PATH_RE,
  TOKEN_A,
  key,
  resultPathOf,
  type Grade,
} from "./support/constants";
import { firstSentence, leaks, norm, pathOf, pd, shareIdOf } from "./support/helpers";
import {
  advance,
  flushMount,
  installCanvasDouble,
  installIntersectionObserver,
  installNavigation,
  resetWidgetWorld,
} from "./support/browser";
import { installGa4 } from "./support/ga4";
import {
  allByKey,
  expectOk,
  installClipboardDouble,
  installDownloadDouble,
  installPlatform,
  installShareDouble,
  pause,
  press,
  renderResultPage,
  resetTask2Doubles,
  textOf,
  until,
} from "./support/task2";
import { makeWorld, seed } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetTask2Doubles();
  resetWidgetWorld();
});

const T003 = "TC-omikuji-draw-i2-003 일곱 단계 결과 화면에 수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길이 있고 흉 결과에는 불태우기·가격·결제 길·불안 표현이 없다";
const T005 = "TC-omikuji-draw-i2-005 저장 이미지에 식별자가 없고 링크 공유는 utm 을 단 결과별 공유 페이지 주소이며 두 번 눌러도 공유 ID 가 같고 시스템 공유를 1번 부른다";

/** 결과 화면 시험이 함께 놓는 대역이다: GA4·관찰자·이동 기록. 이동 기록 손잡이를 낸다. */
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

// ---- TC-omikuji-draw-i2-003 ----

/** 머리 단언이다. 수묵화 대체 텍스트 일곱과 본편 길 문구가 구현의 같은 칸과 글자째 같고 가격 꼴 검사기가 가격 글을 잡는다. */
function expectHead003(): void {
  for (const grade of GRADES) expect(OMIKUJI_RESULT_COPY_KO.inkAlt[grade], `머리: inkAlt.${grade}`).toBe(INK_ALT[grade]);
  expect(OMIKUJI_RESULT_COPY_KO.sajuCta, "머리: sajuCta").toBe("생년월일로 교차운세 보기");
  expect(PRICE_RE.test("대흉 1,000원"), "머리: 가격 꼴 검사기가 가격 글을 잡는다").toBe(true);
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
  const todos = allByKey(container, key("02.todo_line"));
  expect(todos, `${label} 02.todo_line 개수`).toHaveLength(1);
  expect(textOf(todos[0]), `${label} 02.todo_line 글`).toBe(norm(`오늘 해 볼 일: ${verse.todo}`));
  const ctas = allByKey(container, key("02.saju_cta"));
  expect(ctas, `${label} 02.saju_cta 개수`).toHaveLength(1);
  expect(textOf(ctas[0]), `${label} 02.saju_cta 글`).toBe(OMIKUJI_RESULT_COPY_KO.sajuCta);
}

/** 흉 결과 한 렌더에 불태우기·가격·결제 길·불안 표현이 없는지 본다. */
function expectCalmScreen(container: HTMLElement, label: string): void {
  const text = norm(container.textContent ?? "");
  expect(text.split("불태우기").length - 1, `${label} 화면 글에 나온 「불태우기」 횟수`).toBe(0);
  expect(PRICE_RE.test(text), `${label} 가격 꼴 일치`).toBe(false);
  expect([...ANXIETY_TERMS, ...PUSH_TERMS].filter((term) => text.includes(term)), `${label} 화면 글의 불안·결제 유도 낱말`).toEqual([]);
  const allowed = [DRAW_PATH, BIRTH_KO, resultPathOf(DAY0, 1)];
  for (const anchor of container.querySelectorAll("a[href]")) {
    expect(allowed, `${label} 링크 ${anchor.getAttribute("href")}`).toContain(pathOf(anchor.getAttribute("href") ?? ""));
  }
  expect(allByKey(container, "ux.open_to_unlock.04.pay_button"), `${label} 결제 화면 Key 개수`).toHaveLength(0);
}

describe("TC-omikuji-draw-i2-003 결과 화면 구성", () => {
  for (const grade of GRADES) {
    it(`${T003} (${GRADE_NAMES[grade]})`, async () => {
      expectHead003();
      placeCommonDoubles();
      const isHyung = (HYUNG as readonly Grade[]).includes(grade);
      const verses = drawableVerses(grade);
      expect(verses.length, `${GRADE_NAMES[grade]} 단계에서 뽑을 수 있는 글 수`).toBeGreaterThanOrEqual(1);

      for (const verse of verses) {
        const modes = isHyung ? (["pay", "unset"] as const) : (["pay"] as const);
        for (const mode of modes) {
          const label = `${GRADE_NAMES[grade]} ${verse.no}번 글(${mode})`;
          const world = makeWorld("memory");
          await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1, verseNo: verse.no });
          const view = await renderResultPage(world, TOKEN_A, mode, { day: DAY0, n: 1 });
          expectResultScreen(view.container, grade, verse, label);
          if (isHyung) expectCalmScreen(view.container, label);
          view.unmount();
        }
      }
    });
  }

  it(`${T003} (대운 화면의 본편 길을 누르면 생년월일 입력으로 이동한다)`, async () => {
    expectHead003();
    const nav = placeCommonDoubles();
    const world = makeWorld("memory");
    await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    const view = await renderResultPage(world, TOKEN_A, "pay", { day: DAY0, n: 1 });

    const cta = allByKey(view.container, key("02.saju_cta"))[0] ?? null;
    expect(cta, "대운 화면의 02.saju_cta").not.toBeNull();
    await press(cta as Element);
    // 이동은 누름 이벤트를 보낸 뒤에 일어난다. GA4 대역이 콜백을 타이머로 부르므로 이동을 기다린다.
    await until(() => nav.assigned().length >= 1);

    expect(nav.assigned(), "location.assign 호출 수").toHaveLength(1);
    expect(pathOf(nav.assigned()[0] ?? ""), "location.assign 인자의 경로").toBe(BIRTH_KO);
  });
});

// ---- TC-omikuji-draw-i2-005 ----

/** 머리 단언이다. 저장·공유 문구가 구현의 같은 칸과 글자째 같다. */
function expectHead005(): void {
  expect(OMIKUJI_RESULT_COPY_KO.saveButton, "머리: saveButton").toBe("이미지로 저장");
  expect(OMIKUJI_RESULT_COPY_KO.saveDone, "머리: saveDone").toBe("이미지를 저장했어요");
  expect(OMIKUJI_RESULT_COPY_KO.copyDone, "머리: copyDone").toBe("링크를 복사했어요");
  expect(OMIKUJI_RESULT_COPY_KO.shareBoxLabel, "머리: shareBoxLabel").toBe("친구에게 이 결과 보내기");
  expect(OMIKUJI_RESULT_COPY_KO.imageFooter, "머리: imageFooter").toBe("교차운세 crossfate.app");
}

function stripSpaces(text: string): string {
  return text.replace(/\s+/g, "");
}

/** 두 번째 회차 `jungun` 기록 하나를 둔 세계다. 앞 회차는 시험 세계가 채운다. */
async function worldWithJungun() {
  const world = makeWorld("memory");
  const rec = await seed(world, { grade: "jungun", token: TOKEN_A, kstDay: DAY0, drawIndex: 2 });
  return { world, rec };
}

/** 그 뽑기의 공유 ID 다. 결과 화면이 붙인 값을 저장소에서 읽는다. 없으면 빈 글이다. */
async function shareIdOfDraw(world: Awaited<ReturnType<typeof worldWithJungun>>["world"], drawId: string): Promise<string> {
  return (await world.store.listShareRows()).find((row) => row.drawId === drawId)?.shareId ?? "";
}

/** 링크가 운영 주소 기준 공유 페이지 주소에 utm 을 단 꼴인지 본다. */
function expectShareLink(link: string, label: string): void {
  const url = new URL(link);
  expect(url.origin, `${label} origin`).toBe(PROD_ORIGIN);
  expect(url.pathname, `${label} pathname`).toMatch(SHARE_PATH_RE);
  expect(url.searchParams.get("utm_source"), `${label} utm_source`).toBe("omikuji_share");
}

describe("TC-omikuji-draw-i2-005 저장 이미지와 링크 공유", () => {
  it(`${T005} (1) 이미지 명세에는 식별자가 없고 그린 이미지는 단계·시조·풀이 요약·수묵화로만 이루어진다`, async () => {
    expectHead005();
    const { world, rec } = await worldWithJungun();
    const verse = verseFor("jungun", rec.verseNo);
    expect(verse, "기록의 단계·문구 번호로 찾은 글").not.toBeNull();
    const v = verse as OmikujiVerse;

    const { loadResultView } = await import("@/server/omikuji/result-view");
    const view = await expectOk(() => loadResultView(TOKEN_A, DAY0, 2, pd(world, TOKEN_A, "pay")), "(1) loadResultView");
    expect(view, "(1) 결과 보기").not.toBeNull();
    const { SHARE_IMAGE_SIZE, buildShareImageSpec, renderShareImage } = await import("@/components/omikuji/share-image");
    const spec = buildShareImageSpec(view as NonNullable<typeof view>);
    const needles = [...leaks(rec), DAY0];
    for (const needle of needles) expect(JSON.stringify(spec).includes(needle), `(1) 이미지 명세에 ${needle} 이 새지 않는다`).toBe(false);

    const canvas = installCanvasDouble();
    await expectOk(() => renderShareImage(spec), "(1) renderShareImage");
    const drawn = canvas.canvases[0];
    expect(drawn, "(1) 그린 캔버스").toBeDefined();
    expect([drawn?.canvas.width, drawn?.canvas.height], "(1) 캔버스 크기").toEqual([SHARE_IMAGE_SIZE.width, SHARE_IMAGE_SIZE.height]);
    const compact = stripSpaces(canvas.fillTexts().join(""));
    for (const text of ["중운", v.chojang, v.jungjang, v.jongjang, firstSentence(v.reading)]) {
      expect(compact.includes(stripSpaces(text)), `(1) 그린 글에 ${text}`).toBe(true);
    }
    for (const needle of leaks(rec)) expect(compact.includes(stripSpaces(needle)), `(1) 그린 글에 ${needle} 이 새지 않는다`).toBe(false);
    const sources = canvas.drawnSources().map((src) => pathOf(src));
    expect(sources.length, "(1) 그린 그림 수").toBeGreaterThanOrEqual(1);
    for (const path of sources) expect(path, "(1) 그린 그림 경로").toBe("/omikuji/ink/jungun.webp");
  });

  it(`${T005} (2) 이미지로 저장을 누르면 PNG 내려받기가 1번 일어나고 저장했다는 안내가 보인다`, async () => {
    expectHead005();
    placeCommonDoubles();
    installPlatform("android");
    const download = installDownloadDouble();
    installClipboardDouble();
    installCanvasDouble();
    const { world } = await worldWithJungun();
    const view = await renderResultPage(world, TOKEN_A, "pay", { day: DAY0, n: 2 });

    const save = allByKey(view.container, key("02.save_image"))[0] ?? null;
    expect(save, "02.save_image").not.toBeNull();
    await press(save as Element);
    await pause(60);

    expect(download.objectUrlBlobs, "createObjectURL 호출 수").toHaveLength(1);
    expect(download.objectUrlBlobs[0]?.type, "Blob type").toBe("image/png");
    expect(download.clicks, "a 요소 click 수").toHaveLength(1);
    expect(download.clicks[0]?.href, "내려받기 주소").toBe("blob:omikuji-test/1");
    expect(textOf(allByKey(view.container, key("02.save_status"))[0]), "02.save_status 글").toBe(OMIKUJI_RESULT_COPY_KO.saveDone);
  });

  it(`${T005} (3)(4) 링크 복사는 두 번 눌러도 같은 공유 ID 의 utm 단 공유 주소를 복사하고 새로고침 뒤에도 같다`, async () => {
    expectHead005();
    placeCommonDoubles();
    installPlatform("android");
    installDownloadDouble();
    const clipboard = installClipboardDouble();
    installCanvasDouble();
    const { world, rec } = await worldWithJungun();
    let view = await renderResultPage(world, TOKEN_A, "pay", { day: DAY0, n: 2 });

    const copy = allByKey(view.container, key("02.copy_link"))[0] ?? null;
    expect(copy, "(3) 02.copy_link").not.toBeNull();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    await press(copy as Element);
    advance(2100);
    await press(allByKey(view.container, key("02.copy_link"))[0] as Element);

    expect(clipboard.writes, "(3) writeText 호출 수").toHaveLength(2);
    const [u1, u2] = clipboard.writes as [string, string];
    expectShareLink(u1, "(3) 첫 복사 주소");
    expectShareLink(u2, "(3) 둘째 복사 주소");
    const id = shareIdOf(u1);
    expect(shareIdOf(u2), "(3) 두 주소의 공유 ID").toBe(id);
    expect([rec.drawId, TOKEN_A].filter((needle) => id === needle || id?.includes(needle)), "(3) 공유 ID 가 뽑기 ID·토큰과 다르고 담지도 않는다").toEqual([]);
    for (const needle of leaks(rec)) expect(u1.includes(needle), `(3) 복사 주소에 ${needle} 이 새지 않는다`).toBe(false);
    const box = allByKey(view.container, key("02.share_box"))[0] ?? null;
    expect(box, "(3) 02.share_box").not.toBeNull();
    expect(textOf(box), "(3) 링크 상자 안의 이름 글").toContain(OMIKUJI_RESULT_COPY_KO.shareBoxLabel);
    expect(textOf(allByKey(view.container, key("02.share_url"))[0]), "(3) 02.share_url 글").toBe(u1.replace(/^https:\/\//, ""));

    // (4) 결과 화면을 지우고 다시 그려(새로고침) 복사한다
    cleanup();
    vi.useRealTimers();
    view = await renderResultPage(world, TOKEN_A, "pay", { day: DAY0, n: 2 });
    await press(allByKey(view.container, key("02.copy_link"))[0] as Element);
    await flushMount();
    expect(clipboard.writes, "(4) 새로고침 뒤 writeText 호출 수").toHaveLength(3);
    expect(shareIdOf(clipboard.writes[2] ?? ""), "(4) 새로고침 뒤 복사한 주소의 공유 ID 가 (3) 과 같다").toBe(id);
  });

  it(`${T005} (5) 공유 버튼을 누르면 시스템 공유가 1번 불리고 인자는 이미지 파일이나 같은 공유 주소다`, async () => {
    expectHead005();
    placeCommonDoubles();
    installPlatform("android");
    installDownloadDouble();
    installClipboardDouble();
    installCanvasDouble();
    const share = installShareDouble({ outcome: "resolve", canShare: true });
    const { world, rec } = await worldWithJungun();
    const view = await renderResultPage(world, TOKEN_A, "pay", { day: DAY0, n: 2 });

    const natives = allByKey(view.container, key("02.native_share"));
    expect(natives, "02.native_share 개수").toHaveLength(1);
    await press(natives[0] as Element);
    await pause(60);

    expect(share.calls, "navigator.share 호출 수").toHaveLength(1);
    const data = share.calls[0] ?? {};
    expect(data.url !== undefined || data.files !== undefined, "url 이나 files 가 하나 이상 있다").toBe(true);
    if (data.files !== undefined) {
      expect(data.files, "공유한 파일 수").toHaveLength(1);
      expect(data.files[0]?.type, "공유한 파일 type").toBe("image/png");
    }
    if (data.url !== undefined) {
      expectShareLink(data.url, "공유한 주소");
      expect(shareIdOf(data.url), "공유한 주소의 공유 ID 가 저장소의 공유 ID 와 같다").toBe(await shareIdOfDraw(world, rec.drawId));
    }
  });
});
