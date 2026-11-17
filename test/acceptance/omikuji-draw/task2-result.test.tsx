// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면 인수 테스트(TC-omikuji-draw-008·009).
 *
 * 008 은 일곱 단계 결과 화면의 구성(수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길)과 흉 결과의 금지 표현을 본다.
 * 009 는 저장 이미지 명세·그리기와 저장·링크 복사·시스템 공유 동작을 본다.
 * 기대값은 테스트 계획 원문과 `integration_test/acceptance/omikuji-draw/support/constants.ts` 의 독립 상수에서 온다.
 * 화면과 견주는 글은 TASK-0a 가 채운 문구 풀(`OMIKUJI_VERSES_KO`)에서 읽는다.
 *
 * 사용자 이벤트 라이브러리가 이 저장소에 없어 누르기는 `fireEvent.click` 으로 보낸다.
 * 시드 도우미는 같은 토큰·날짜의 회차가 1부터 이어져야 해서 009 의 2회차 기록 앞에 1회차 기록 하나를 더 둔다.
 */

import { act, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { SHARE_IMAGE_SIZE, buildShareImageSpec, renderShareImage } from "@/components/omikuji/share-image";
import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";
import { HYUNG_FORBIDDEN_TERMS, validateOmikujiVerses } from "@/server/omikuji/verses";

import {
  BIRTH_KO,
  DAY0,
  DRAW_PATH,
  FORBIDDEN_TERMS,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  K,
  PRICE_RE,
  PROD_ORIGIN,
  RESULT_TEXT,
  TOKEN_A,
  type Grade,
} from "../../../integration_test/acceptance/omikuji-draw/support/constants";
import { describeError, found, norm, pathOf, seedRecord, settle } from "../../../integration_test/acceptance/omikuji-draw/support/helpers";
import { installCanvasDouble, installIntersectionObserver } from "./support/browser-doubles";
import { installNavigation } from "./support/router";
import { installResultWorld } from "./support/result-doubles";
import { advance, allByKey, flushMount, installGa4, renderResult, resetOmikujiWorld, textOf } from "./support/render";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/router")).navigationModule,
}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/render")).nextFontGoogleModule);
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetOmikujiWorld();
});

const T008 = "TC-omikuji-draw-008 일곱 단계 결과 화면에 수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길이 있고 흉 결과에는 결제 길·가격·불안 표현이 없다";
const T009 = "TC-omikuji-draw-009 저장 이미지는 단계·시조·풀이 요약·수묵화로만 그려지고 링크 공유는 utm 을 단 뽑기 주소이며 시스템 공유를 1번 부른다";

/** 화면 글에 나오면 안 되는 낱말과 가격 꼴이다. 걸린 것마다 한 줄을 낸다. */
function forbiddenHits(text: string): string[] {
  const hits = FORBIDDEN_TERMS.filter((term) => text.includes(term)).map((term) => `낱말 ${term}`);
  if (text.includes("불태우기")) hits.push("낱말 불태우기");
  if (PRICE_RE.test(text)) hits.push("가격 꼴");
  return hits;
}

/** `retired` 가 아닌 첫 글이다. 없으면 assertion 으로 멈춘다. */
function firstVerse(grade: Grade): OmikujiVerse {
  return found(
    OMIKUJI_VERSES_KO[grade].find((verse) => verse.retired !== true),
    `${grade} 단계에서 뽑을 수 있는 글`,
  );
}

/** 대체 텍스트 일곱과 본편 길 문구와 앞말이 구현의 같은 칸과 글자째 같은지 본다(008 머리). */
function expectResultCopy008(): void {
  for (const grade of GRADES) {
    expect(OMIKUJI_RESULT_COPY_KO.inkAlt[grade], `inkAlt.${grade}`).toBe(RESULT_TEXT.inkAlt[grade]);
  }
  expect(OMIKUJI_RESULT_COPY_KO.sajuCta, "sajuCta").toBe(RESULT_TEXT.sajuCta);
  expect(OMIKUJI_RESULT_COPY_KO.todoPrefix, "todoPrefix").toBe("오늘 해 볼 일: ");
}

/** 문구 풀 성질과 흉 낱말 검사기가 거짓 통과하지 않는지 본다(008 머리). */
function expectVersePoolProperties(): void {
  expect(validateOmikujiVerses(), "validateOmikujiVerses() 위반 목록").toEqual([]);
  for (const grade of GRADES) {
    const drawable = OMIKUJI_VERSES_KO[grade].filter((verse) => verse.retired !== true);
    expect(drawable.length, `${grade} 단계의 뽑을 수 있는 글 수`).toBeGreaterThanOrEqual(3);
  }
  expect(PRICE_RE.test("대흉 1,000원"), "가격 꼴 검사기가 가격 글을 잡는다").toBe(true);
  expect(FORBIDDEN_TERMS, "독립 낱말 목록의 개수").toHaveLength(19);
  for (const term of FORBIDDEN_TERMS) {
    expect(HYUNG_FORBIDDEN_TERMS, `HYUNG_FORBIDDEN_TERMS 에 ${term}`).toContain(term);
  }
}

/** 저장·공유 문구가 구현의 같은 칸과 글자째 같은지 본다(009 머리). */
function expectResultCopy009(): void {
  expect(OMIKUJI_RESULT_COPY_KO.saveButton, "saveButton").toBe(RESULT_TEXT.saveButton);
  expect(OMIKUJI_RESULT_COPY_KO.saveDone, "saveDone").toBe(RESULT_TEXT.saveDone);
  expect(OMIKUJI_RESULT_COPY_KO.copyDone, "copyDone").toBe(RESULT_TEXT.copyDone);
  expect(OMIKUJI_RESULT_COPY_KO.imageFooter, "imageFooter").toBe(RESULT_TEXT.imageFooter);
  expect(RESULT_TEXT.saveButton, "독립 상수 saveButton").toBe("이미지로 저장");
  expect(RESULT_TEXT.saveDone, "독립 상수 saveDone").toBe("이미지를 저장했어요");
  expect(RESULT_TEXT.copyDone, "독립 상수 copyDone").toBe("링크를 복사했어요");
  expect(RESULT_TEXT.imageFooter, "독립 상수 imageFooter").toBe("교차운세 crossfate.app");
}

/** 결과 화면 시험이 함께 놓는 대역이다. GA4 와 관찰자와 이동 기록을 놓고 이동 기록 손잡이를 낸다. */
function placeCommonDoubles() {
  installGa4();
  installIntersectionObserver();
  return installNavigation();
}

/** 결과 화면 한 렌더가 008 의 관측 결과를 모두 만족하는지 본다. */
function expectResultScreen(container: HTMLElement, grade: Grade, verse: OmikujiVerse, label: string): void {
  const gradeNames = allByKey(container, K.gradeName);
  expect(gradeNames, `${label} 02.grade_name 개수`).toHaveLength(1);
  expect(gradeNames[0]?.tagName, `${label} 02.grade_name 요소`).toBe("H1");
  expect(textOf(gradeNames[0]), `${label} 02.grade_name 글`).toBe(GRADE_NAMES[grade]);

  const arts = allByKey(container, K.resultArt);
  expect(arts, `${label} 02.result_art 개수`).toHaveLength(1);
  const art = arts[0] ?? container;
  const inks = allByKey(art, K.inkArt);
  expect(inks, `${label} 02.ink_art 개수`).toHaveLength(1);
  expect(inks[0]?.tagName, `${label} 02.ink_art 요소`).toBe("IMG");
  expect(inks[0]?.getAttribute("alt"), `${label} 02.ink_art alt`).toBe(RESULT_TEXT.inkAlt[grade]);
  expect(pathOf(inks[0]?.getAttribute("src") ?? ""), `${label} 02.ink_art src 경로`).toBe(`/omikuji/ink/${grade}.webp`);

  const sijo = [
    { key: K.sijoChojang, name: "초장", text: verse.chojang },
    { key: K.sijoJungjang, name: "중장", text: verse.jungjang },
    { key: K.sijoJongjang, name: "종장", text: verse.jongjang },
  ].map((line) => ({ ...line, found: allByKey(art, line.key) }));
  for (const line of sijo) {
    expect(line.found, `${label} 시조 ${line.name} 개수`).toHaveLength(1);
    expect(textOf(line.found[0]), `${label} 시조 ${line.name} 글`).toBe(norm(line.text));
    expect(textOf(line.found[0]), `${label} 시조 ${line.name} 비지 않음`).not.toBe("");
    expect(line.found[0]?.textContent ?? "", `${label} 시조 ${line.name} 줄바꿈`).not.toMatch(/[\r\n]/);
  }
  const [first, second, third] = sijo.map((line) => line.found[0]);
  expect(Boolean((first?.compareDocumentPosition(second as Node) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING), `${label} 초장이 중장보다 앞`).toBe(true);
  expect(Boolean((second?.compareDocumentPosition(third as Node) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING), `${label} 중장이 종장보다 앞`).toBe(true);

  const readings = allByKey(container, K.reading);
  expect(readings, `${label} 02.reading 개수`).toHaveLength(1);
  expect(textOf(readings[0]), `${label} 02.reading 글`).toBe(norm(verse.reading));

  const todos = allByKey(container, K.todoLine);
  expect(todos, `${label} 02.todo_line 개수`).toHaveLength(1);
  expect(textOf(todos[0]), `${label} 02.todo_line 글`).toBe(norm(RESULT_TEXT.todoPrefix + verse.todo));
  expect(textOf(todos[0]).slice(RESULT_TEXT.todoPrefix.trim().length).trim(), `${label} 앞말 뒤 글`).not.toBe("");

  const ctas = allByKey(container, K.sajuCta);
  expect(ctas, `${label} 02.saju_cta 개수`).toHaveLength(1);
  expect(ctas[0]?.tagName, `${label} 02.saju_cta 요소`).toBe("A");
  expect(textOf(ctas[0]), `${label} 02.saju_cta 글`).toBe(RESULT_TEXT.sajuCta);
  expect(pathOf(ctas[0]?.getAttribute("href") ?? ""), `${label} 02.saju_cta 이동 경로`).toBe(BIRTH_KO);
}

/** 흉 결과 화면 한 렌더에 결제 길·가격·불안 표현이 없는지 본다. */
function expectCalmScreen(container: HTMLElement, label: string): void {
  expect(forbiddenHits(textOf(container)), `${label} 화면 글의 금지 표현`).toEqual([]);
  const paths = [...container.querySelectorAll("a[href]")].map((anchor) => pathOf(anchor.getAttribute("href") ?? ""));
  for (const path of paths) {
    expect([DRAW_PATH, BIRTH_KO], `${label} 링크 ${path}`).toContain(path);
  }
}

describe("TC-omikuji-draw-008 결과 화면 구성", () => {
  for (const grade of GRADES) {
    it(`${T008} (${GRADE_NAMES[grade]})`, async () => {
      expectResultCopy008();
      expectVersePoolProperties();
      placeCommonDoubles();
      const isHyung = HYUNG.includes(grade);
      const verses = isHyung ? OMIKUJI_VERSES_KO[grade].filter((verse) => verse.retired !== true) : [firstVerse(grade)];

      for (const verse of verses) {
        const label = `${GRADE_NAMES[grade]} ${verse.no}번 글`;
        const rendered = await renderResult({ records: [seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade, verseNo: verse.no })] });
        expectResultScreen(rendered.container, grade, verse, label);
        if (isHyung) expectCalmScreen(rendered.container, label);
        rendered.unmount();
      }

      if (isHyung) {
        for (const verse of OMIKUJI_VERSES_KO[grade]) {
          const cells = [verse.chojang, verse.jungjang, verse.jongjang, verse.reading, verse.todo];
          expect(forbiddenHits(cells.join(" ")), `${GRADE_NAMES[grade]} 풀 ${verse.no}번 글(retired 포함)의 금지 표현`).toEqual([]);
        }
      }
    });
  }

  it(`${T008} (대운 화면의 본편 길을 누르면 생년월일 입력으로 이동한다)`, async () => {
    expectResultCopy008();
    expectVersePoolProperties();
    const nav = placeCommonDoubles();

    const rendered = await renderResult({ records: [seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: "daeun" })] });
    const cta = found(allByKey(rendered.container, K.sajuCta)[0], "대운 화면의 02.saju_cta");
    fireEvent.click(cta);

    // 이동은 누름 이벤트를 보낸 뒤에 일어난다. GA4 대역이 콜백을 타이머로 부르므로 이동을 기다린다.
    for (let i = 0; i < 100 && nav.assigned().length === 0; i += 1) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });
    }
    expect(nav.assigned(), "location.assign 호출 수").toHaveLength(1);
    expect(pathOf(nav.assigned()[0] ?? ""), "location.assign 인자의 경로").toBe(BIRTH_KO);
  });
});

/** 009 의 기록이다. 시드 도우미가 회차를 1부터 잇게 해서 앞 회차 기록을 하나 더 둔다. */
function jungunRecords() {
  return [
    seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: "botong" }),
    seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 2, grade: "jungun" }),
  ];
}

const LEAKS = [TOKEN_A, "draw-id-zz9-jungun", DAY0, "1990-01-01"] as const;

/** 글에서 첫 `.`·`?`·`!` 까지(그 글자 포함)다. 이 글자가 없으면 글 전체다. */
function firstSentence(text: string): string {
  const at = text.search(/[.?!]/);
  return at === -1 ? text : text.slice(0, at + 1);
}

function stripSpaces(text: string): string {
  return text.replace(/\s+/g, "");
}

/** 누른 뒤 저장 처리가 끝나도록 실제 타이머로 몇 번 기다린다. */
async function pressAndWait(el: Element): Promise<void> {
  fireEvent.click(el);
  await act(async () => {
    for (let i = 0; i < 8; i += 1) await new Promise((resolve) => setTimeout(resolve, 5));
  });
}

/** 링크가 운영 주소 기준 뽑기 주소에 utm 을 단 꼴이고 개인정보 글이 없는지 본다. */
function expectShareLink(link: string, label: string): void {
  const url = new URL(link);
  expect(url.origin, `${label} origin`).toBe(PROD_ORIGIN);
  expect(url.pathname, `${label} pathname`).toBe(DRAW_PATH);
  expect(url.searchParams.get("utm_source"), `${label} utm_source`).toBe("omikuji_share");
  for (const leak of LEAKS) expect(link, `${label} 에 ${leak}`).not.toContain(leak);
}

describe("TC-omikuji-draw-009 저장 이미지와 링크 공유", () => {
  it(`${T009} (1) 이미지 명세는 여섯 칸뿐이고 그린 이미지는 1080x1350 PNG 로 단계·시조·풀이 요약·수묵화만 담는다`, async () => {
    expectResultCopy009();
    expect(SHARE_IMAGE_SIZE, "SHARE_IMAGE_SIZE").toEqual({ width: 1080, height: 1350 });
    const verse = firstVerse("jungun");
    const view = { kstDay: DAY0, drawIndex: 2 as const, grade: "jungun" as const, gradeName: "중운", verse, inkSrc: "/omikuji/ink/jungun.webp", inkAlt: RESULT_TEXT.inkAlt.jungun, remainingToday: 1 };

    const spec = buildShareImageSpec(view);

    expect(Object.keys(spec).sort(), "명세의 키").toEqual(["artSrc", "footer", "gradeName", "readingSummary", "sijo", "todoLine"]);
    expect(spec.gradeName, "명세 gradeName").toBe("중운");
    expect(spec.sijo, "명세 sijo").toEqual([verse.chojang, verse.jungjang, verse.jongjang]);
    expect(spec.readingSummary, "명세 readingSummary").toBe(firstSentence(verse.reading));
    expect(spec.todoLine, "명세 todoLine").toBe(RESULT_TEXT.todoPrefix + verse.todo);
    expect(pathOf(spec.artSrc), "명세 artSrc 경로").toBe("/omikuji/ink/jungun.webp");
    expect(spec.footer, "명세 footer").toBe(RESULT_TEXT.imageFooter);
    for (const leak of LEAKS) expect(JSON.stringify(spec), `명세에 ${leak}`).not.toContain(leak);

    const canvas = installCanvasDouble();
    const drawn = await settle(() => renderShareImage(spec));
    expect(drawn.ok, drawn.ok ? "" : `renderShareImage 가 던졌다: ${describeError(drawn.error)}`).toBe(true);
    const record = found(canvas.canvases[0], "그린 캔버스");
    expect(record.canvas.width, "캔버스 가로").toBe(1080);
    expect(record.canvas.height, "캔버스 세로").toBe(1350);
    expect(drawn.ok ? drawn.value.type : "", "Blob type").toBe("image/png");

    const compact = stripSpaces(canvas.fillTexts().join(""));
    const wanted = ["중운", verse.chojang, verse.jungjang, verse.jongjang, firstSentence(verse.reading), RESULT_TEXT.todoPrefix + verse.todo, RESULT_TEXT.imageFooter];
    for (const text of wanted) expect(compact, `그린 글에 ${text}`).toContain(stripSpaces(text));
    for (const leak of LEAKS) expect(compact, `그린 글에 ${leak}`).not.toContain(stripSpaces(leak));
    const sources = canvas.drawnSources().map((src) => pathOf(src));
    expect(sources.length, "그린 그림 수").toBeGreaterThanOrEqual(1);
    for (const path of sources) expect(path, "그린 그림 경로").toBe("/omikuji/ink/jungun.webp");
  });

  it(`${T009} (2) 안드로이드에서 저장을 누르면 이미지 파일 내려받기가 1번 일어난다`, async () => {
    expectResultCopy009();
    placeCommonDoubles();
    const world = installResultWorld({ platform: "android", clipboard: {} });

    const rendered = await renderResult({ records: jungunRecords(), drawIndex: 2 });
    await pressAndWait(found(allByKey(rendered.container, K.saveImage)[0], "02.save_image"));

    expect(world.download.objectUrlBlobs, "createObjectURL 호출 수").toHaveLength(1);
    expect(world.download.objectUrlBlobs[0]?.type, "Blob type").toBe("image/png");
    expect(world.download.clicks, "a 요소 click 수").toHaveLength(1);
    expect(world.download.clicks[0]?.download, "download 속성").toBe("crossfate-omikuji.png");
    expect(world.download.clicks[0]?.href, "내려받기 주소").toBe("blob:omikuji-test/1");
    expect(textOf(allByKey(rendered.container, K.saveStatus)[0]), "02.save_status 글").toBe(RESULT_TEXT.saveDone);
  });

  it(`${T009} (3) 아이폰에서 저장을 누르면 시스템 공유가 이미지 파일 하나로 1번 불린다`, async () => {
    expectResultCopy009();
    placeCommonDoubles();
    const world = installResultWorld({ platform: "ios", share: { outcome: "resolve", canShare: true }, clipboard: {} });

    const rendered = await renderResult({ records: jungunRecords(), drawIndex: 2 });
    await pressAndWait(found(allByKey(rendered.container, K.saveImage)[0], "02.save_image"));

    const calls = world.share?.calls ?? [];
    expect(calls, "navigator.share 호출 수").toHaveLength(1);
    const files = calls[0]?.files ?? [];
    expect(files, "공유한 파일 수").toHaveLength(1);
    expect(files[0]?.name, "파일 이름").toBe("crossfate-omikuji.png");
    expect(files[0]?.type, "파일 type").toBe("image/png");
    expect(world.download.objectUrlBlobs, "createObjectURL 호출 수").toHaveLength(0);
  });

  it(`${T009} (4) 링크 복사를 누르면 utm 을 단 뽑기 주소가 복사되고 2.1초 뒤 버튼 글이 돌아온다`, async () => {
    expectResultCopy009();
    placeCommonDoubles();
    const world = installResultWorld({ platform: "android", clipboard: {} });

    const rendered = await renderResult({ records: jungunRecords(), drawIndex: 2 });
    const copy = found(allByKey(rendered.container, K.copyLink)[0], "02.copy_link");
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    fireEvent.click(copy);
    await flushMount();

    expect(world.clipboard.writes, "writeText 호출 수").toHaveLength(1);
    const link = world.clipboard.writes[0] ?? "";
    expectShareLink(link, "복사한 주소");
    expect(textOf(allByKey(rendered.container, K.shareUrl)[0]), "02.share_url 글").toBe(link.replace(/^https:\/\//, ""));
    expect(textOf(allByKey(rendered.container, K.copyLink)[0]), "누른 직후 02.copy_link 글").toBe(RESULT_TEXT.copyDone);
    advance(2100);
    expect(textOf(allByKey(rendered.container, K.copyLink)[0]), "2100ms 뒤 02.copy_link 글").toBe(RESULT_TEXT.copyButton);
  });

  it(`${T009} (5) 공유 버튼을 누르면 시스템 공유가 1번 불리고 인자는 뽑기 주소나 이미지 파일이다`, async () => {
    expectResultCopy009();
    placeCommonDoubles();
    const world = installResultWorld({ platform: "android", share: { outcome: "resolve", canShare: true }, clipboard: {} });

    const rendered = await renderResult({ records: jungunRecords(), drawIndex: 2 });
    const natives = allByKey(rendered.container, K.nativeShare);
    expect(natives, "02.native_share 개수").toHaveLength(1);
    await pressAndWait(found(natives[0], "02.native_share"));

    const calls = world.share?.calls ?? [];
    expect(calls, "navigator.share 호출 수").toHaveLength(1);
    const data = calls[0] ?? {};
    expect(data.url !== undefined || data.files !== undefined, "url 이나 files 가 하나 이상 있다").toBe(true);
    if (data.url !== undefined) {
      expectShareLink(data.url, "공유한 주소");
      expect(data.url.replace(/^https:\/\//, ""), "02.share_url 글과 같은 주소").toBe(textOf(allByKey(rendered.container, K.shareUrl)[0]));
    }
    if (data.files !== undefined) {
      expect(data.files, "공유한 파일 수").toHaveLength(1);
      expect(data.files[0]?.type, "공유한 파일 type").toBe("image/png");
    }
  });
});
