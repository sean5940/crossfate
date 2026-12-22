// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면의 저장·링크 공유·직접 복사 인수 시험이다. TC-omikuji-draw-i3-006·007 을 다룬다(oracle: widget).
 * 006 은 저장 이미지 명세에 식별자가 없고 그린 이미지가 단계·시조·풀이·수묵화로만 이루어지는지,
 * 저장과 링크 복사와 시스템 공유가 같은 공유 ID 의 utm 단 공유 주소를 쓰는지 본다.
 * 007 은 클립보드 쓰기가 막히면 링크 상자 안에 안내와 주소 전체를 선택한 직접 복사 칸이 열리는지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 문구 칸(`OMIKUJI_RESULT_COPY_KO`)만 구현과 견준다.
 * 결과 화면은 `resolveOmikujiResultPage` 가 `found` 를 낸 뒤에만 그린다. 아직 채워지지 않은 진입점은 `renderResult` 가 단언 실패로 멈춘다.
 * 이미지 명세와 그리기는 결과 화면 없이 `loadResultView` 의 값으로 직접 부른다.
 * 저장소는 `db: 'memory'` 만 쓴다. 클립보드·시스템 공유·내려받기·캔버스는 브라우저 대역으로 바꾼다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { SHARE_IMAGE_SIZE, buildShareImageSpec, renderShareImage } from "@/components/omikuji/share-image";
import type { OmikujiVerse } from "@/content/omikuji/verses.ko";
import { withShareMarker } from "@/lib/share/share-marker";
import { omikujiShareUrl } from "@/server/omikuji/paths";
import { loadResultView } from "@/server/omikuji/result-view";
import { verseFor } from "@/server/omikuji/verses";

import { DAY0, PROD_ORIGIN, SHARE_PATH_RE, TOKEN_A, key } from "./support/constants";
import { advance, installCanvasDouble, installIntersectionObserver, installNavigation, resetWidgetWorld, seedPrivateTexts } from "./support/browser";
import { installGa4 } from "./support/ga4";
import { allByKey, expectOk, firstSentence, leaks, pathOf, pd, shareIdOf, squash, textOf } from "./support/helpers";
import { placeResultDoubles, press, renderResult, until } from "./support/ui";
import { makeWorld, seed, sid, type OmikujiTestWorld } from "./support/world";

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

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  seedPrivateTexts();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

const T006 = "TC-omikuji-draw-i3-006";
const T007 = "TC-omikuji-draw-i3-007";

const COPY_BUTTON = "링크 복사";

/** 머리: 저장·복사·상자 이름·이미지 하단 문구가 구현의 같은 칸과 글자째 같다. */
function expectHead006(): void {
  expect(OMIKUJI_RESULT_COPY_KO.saveButton, "머리: saveButton").toBe("이미지로 저장");
  expect(OMIKUJI_RESULT_COPY_KO.saveDone, "머리: saveDone").toBe("이미지를 저장했어요");
  expect(OMIKUJI_RESULT_COPY_KO.copyDone, "머리: copyDone").toBe("링크를 복사했어요");
  expect(OMIKUJI_RESULT_COPY_KO.shareBoxLabel, "머리: shareBoxLabel").toBe("친구에게 이 결과 보내기");
  expect(OMIKUJI_RESULT_COPY_KO.imageFooter, "머리: imageFooter").toBe("교차운세 crossfate.app");
}

/** 머리: 직접 복사 안내와 칸 이름이 구현의 같은 칸과 글자째 같다. */
function expectHead007(): void {
  expect(OMIKUJI_RESULT_COPY_KO.copyManualNote, "머리: copyManualNote").toBe("링크를 자동으로 복사하지 못했어요. 아래 주소를 선택해서 직접 복사해 주세요.");
  expect(OMIKUJI_RESULT_COPY_KO.copyManualFieldLabel, "머리: copyManualFieldLabel").toBe("공유 주소");
}

/** 결과 화면 시험이 함께 놓는 대역이다: GA4·화면 진입 관찰자·이동 기록. */
function placeCommonDoubles(): void {
  installGa4();
  installIntersectionObserver();
  installNavigation();
}

/** `elementKey` 요소 하나를 낸다. 없으면 단언 실패로 멈춘다. */
function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** 링크가 운영 주소 기준 공유 페이지 주소에 utm 을 단 꼴인지 본다. */
function expectShareLink(link: string, label: string): void {
  const url = new URL(link);
  expect(url.origin, `${label} origin`).toBe(PROD_ORIGIN);
  expect(url.pathname, `${label} pathname`).toMatch(SHARE_PATH_RE);
  expect(url.searchParams.get("utm_source"), `${label} utm_source`).toBe("omikuji_share");
}

/** 두 번째 회차 중운 기록 하나를 둔 세계다. 앞 회차는 시험 세계가 채운다. */
async function worldWithJungun() {
  const world = makeWorld("memory");
  const rec = await seed(world, { grade: "jungun", token: TOKEN_A, kstDay: DAY0, drawIndex: 2 });
  return { world, rec };
}

function renderJungun(world: OmikujiTestWorld) {
  return renderResult(world, TOKEN_A, { day: DAY0, n: 2 });
}

describe("TC-omikuji-draw-i3-006 저장 이미지와 링크 공유", () => {
  it(`${T006} (1) 이미지 명세에는 식별자가 없고 그린 이미지는 단계 이름·시조 세 줄·풀이 첫 문장·수묵화로만 이루어진다`, async () => {
    expectHead006();
    const { world, rec } = await worldWithJungun();
    const verse = verseFor("jungun", rec.verseNo);
    expect(verse, "기록의 단계·문구 번호로 찾은 글").not.toBeNull();
    const v = verse as OmikujiVerse;
    const view = await expectOk(() => loadResultView(TOKEN_A, DAY0, 2, pd(world, TOKEN_A)), "(1) loadResultView");
    expect(view, "(1) 결과 보기").not.toBeNull();
    const shown = view as NonNullable<typeof view>;
    const spec = await expectOk(() => buildShareImageSpec(shown), "(1) buildShareImageSpec");
    for (const needle of [...leaks(rec), DAY0]) expect(JSON.stringify(spec).includes(needle), `(1) 이미지 명세에 ${needle} 이 새지 않는다`).toBe(false);

    const canvas = installCanvasDouble();
    await expectOk(() => renderShareImage(spec), "(1) renderShareImage");

    const compact = squash(canvas.fillTexts().join(""));
    for (const text of ["중운", v.chojang, v.jungjang, v.jongjang, firstSentence(v.reading)]) {
      expect(compact.includes(squash(text)), `(1) 그린 글에 ${text}`).toBe(true);
    }
    for (const needle of leaks(rec)) expect(compact.includes(squash(needle)), `(1) 그린 글에 ${needle} 이 새지 않는다`).toBe(false);
    const sources = canvas.drawnSources().map((src) => pathOf(src));
    expect(sources.length, "(1) 그린 그림 수").toBeGreaterThanOrEqual(1);
    for (const path of sources) expect(path, "(1) 그린 그림 경로").toBe(pathOf(shown.inkSrc));
    const drawn = canvas.canvases[0];
    expect(drawn, "(1) 그린 캔버스").toBeDefined();
    expect([drawn?.canvas.width, drawn?.canvas.height], "(1) 캔버스 크기").toEqual([SHARE_IMAGE_SIZE.width, SHARE_IMAGE_SIZE.height]);
  });

  it(`${T006} (2) 이미지로 저장을 누르면 PNG 내려받기가 1번 일어나고 저장했다는 안내가 보인다`, async () => {
    expectHead006();
    placeCommonDoubles();
    const doubles = placeResultDoubles();
    const { world } = await worldWithJungun();
    const view = await renderJungun(world);

    await press(one(view.container, key("02.save_image"), "(2) 02.save_image"));
    await until(() => doubles.download.clicks.length >= 1);

    expect(doubles.canvas.blobTypes, "(2) toBlob 호출 수").toHaveLength(1);
    expect(doubles.download.objectUrlBlobs, "(2) createObjectURL 호출 수").toHaveLength(1);
    expect(doubles.download.objectUrlBlobs[0]?.type, "(2) Blob type").toBe("image/png");
    expect(doubles.download.clicks, "(2) a 요소 click 수").toHaveLength(1);
    expect(doubles.download.clicks[0]?.href, "(2) 내려받기 주소").toBe("blob:omikuji-test/1");
    expect(doubles.download.clicks[0]?.download, "(2) 내려받기 파일 이름").toBe("crossfate-omikuji.png");
    expect(textOf(allByKey(view.container, key("02.save_status"))[0]), "(2) 02.save_status 글").toBe(OMIKUJI_RESULT_COPY_KO.saveDone);
  });

  it(`${T006} (3) 링크 복사를 두 번 눌러도 같은 공유 ID 의 utm 단 공유 주소가 복사되고 복사 완료 글은 2초 뒤 돌아온다`, async () => {
    expectHead006();
    placeCommonDoubles();
    const doubles = placeResultDoubles();
    const { world, rec } = await worldWithJungun();
    const view = await renderJungun(world);
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

    await press(one(view.container, key("02.copy_link"), "(3) 첫 누름 02.copy_link"));
    expect(textOf(one(view.container, key("02.copy_link"), "(3) 첫 누름 뒤 02.copy_link")), "(3) 첫 누름 직후 02.copy_link 글").toBe(OMIKUJI_RESULT_COPY_KO.copyDone);
    advance(2100);
    expect(textOf(one(view.container, key("02.copy_link"), "(3) 2100ms 뒤 02.copy_link")), "(3) 2100ms 뒤 02.copy_link 글").toBe(COPY_BUTTON);
    await press(one(view.container, key("02.copy_link"), "(3) 둘째 누름 02.copy_link"));

    expect(doubles.clipboard.writes, "(3) writeText 호출 수").toHaveLength(2);
    const [u1, u2] = doubles.clipboard.writes as [string, string];
    expectShareLink(u1, "(3) 첫 복사 주소");
    expectShareLink(u2, "(3) 둘째 복사 주소");
    const id = shareIdOf(u1);
    expect(shareIdOf(u2), "(3) 두 주소의 공유 ID").toBe(id);
    expect(id, "(3) 공유 ID 가 뽑기 ID·토큰과 다르다").not.toBe(rec.drawId);
    expect(id, "(3) 공유 ID 가 토큰과 다르다").not.toBe(TOKEN_A);
    expect([rec.drawId, TOKEN_A].filter((needle) => id?.includes(needle)), "(3) 공유 ID 가 뽑기 ID·토큰을 담지 않는다").toEqual([]);
    for (const needle of leaks(rec)) expect(u1.includes(needle), `(3) 복사 주소에 ${needle} 이 새지 않는다`).toBe(false);
    const box = one(view.container, key("02.share_box"), "(3) 02.share_box");
    expect(textOf(box), "(3) 링크 상자 안의 이름 글").toContain(OMIKUJI_RESULT_COPY_KO.shareBoxLabel);
    expect(textOf(allByKey(view.container, key("02.share_url"))[0]), "(3) 02.share_url 글").toBe(u1.replace(/^https:\/\//, ""));
  });

  it(`${T006} (4) 결과 화면을 새로고침해 링크 복사를 눌러도 같은 공유 ID 의 주소가 복사된다`, async () => {
    expectHead006();
    placeCommonDoubles();
    const doubles = placeResultDoubles();
    const { world, rec } = await worldWithJungun();
    const first = await renderJungun(world);
    await press(one(first.container, key("02.copy_link"), "(4) 첫 렌더 02.copy_link"));
    const before = doubles.clipboard.writes.length;

    cleanup();
    const view = await renderJungun(world);
    await press(one(view.container, key("02.copy_link"), "(4) 새로고침 뒤 02.copy_link"));

    expect(doubles.clipboard.writes, "(4) 새로고침 뒤 writeText 호출 수").toHaveLength(before + 1);
    const copied = doubles.clipboard.writes.at(-1) ?? "";
    expectShareLink(copied, "(4) 새로고침 뒤 복사한 주소");
    expect(shareIdOf(copied), "(4) 새로고침 뒤 복사한 주소의 공유 ID").toBe(await sid(world, rec));
  });

  it(`${T006} (5) 시스템 공유가 없는 문맥에서 공유를 누르면 링크 복사와 같은 주소가 복사된다`, async () => {
    expectHead006();
    placeCommonDoubles();
    const doubles = placeResultDoubles({ share: "none" });
    const { world, rec } = await worldWithJungun();
    const view = await renderJungun(world);

    const native = one(view.container, key("02.share_button"), "(5) 02.share_button");
    await press(native);
    await until(() => doubles.clipboard.writes.length >= 1);

    expect(doubles.clipboard.writes, "(5) writeText 호출 수").toHaveLength(1);
    const copied = doubles.clipboard.writes[0] ?? "";
    expectShareLink(copied, "(5) 복사한 주소");
    expect(shareIdOf(copied), "(5) 복사한 주소의 공유 ID").toBe(await sid(world, rec));
  });

  it(`${T006} (6) 시스템 공유가 있는 문맥에서 공유를 누르면 시스템 공유가 1번 불리고 인자는 이미지 파일이나 같은 공유 주소다`, async () => {
    expectHead006();
    placeCommonDoubles();
    const doubles = placeResultDoubles({ share: "resolve" });
    const { world, rec } = await worldWithJungun();
    const view = await renderJungun(world);

    const native = one(view.container, key("02.share_button"), "(6) 02.share_button");
    await press(native);
    await until(() => doubles.share.calls.length >= 1);

    expect(doubles.share.calls, "(6) navigator.share 호출 수").toHaveLength(1);
    const data = doubles.share.calls[0] ?? {};
    expect(data.url !== undefined || data.files !== undefined, "(6) url 이나 files 가 하나 이상 있다").toBe(true);
    if (data.files !== undefined) {
      expect(data.files, "(6) 공유한 파일 수").toHaveLength(1);
      expect(data.files[0]?.type, "(6) 공유한 파일 type").toBe("image/png");
    }
    if (data.url !== undefined) {
      expectShareLink(data.url, "(6) 공유한 주소");
      expect(shareIdOf(data.url), "(6) 공유한 주소의 공유 ID").toBe(await sid(world, rec));
    }
  });
});

describe("TC-omikuji-draw-i3-007 직접 복사 칸", () => {
  /** 직접 복사 안내와 칸이 링크 상자 안에 같은 주소 전체를 선택한 채 열렸는지 본다. */
  async function expectManualCopy(view: { container: HTMLElement }, url: string, label: string): Promise<void> {
    await until(() => allByKey(view.container, key("02.copy_manual_field")).length >= 1);
    const box = one(view.container, key("02.share_box"), `${label} 02.share_box`);
    const note = one(box, key("02.copy_manual_note"), `${label} 02.share_box 안 02.copy_manual_note`);
    expect(note.getAttribute("role"), `${label} 안내의 role`).toBe("status");
    expect(textOf(note), `${label} 안내 글`).toBe(OMIKUJI_RESULT_COPY_KO.copyManualNote);
    const field = one(box, key("02.copy_manual_field"), `${label} 02.share_box 안 02.copy_manual_field`) as HTMLTextAreaElement;
    expect(field.tagName, `${label} 직접 복사 칸 요소`).toBe("TEXTAREA");
    expect(field.readOnly, `${label} 직접 복사 칸 readOnly`).toBe(true);
    expect(field.getAttribute("aria-label"), `${label} 직접 복사 칸 접근 가능한 이름`).toBe(OMIKUJI_RESULT_COPY_KO.copyManualFieldLabel);
    expect(field.value, `${label} 직접 복사 칸 값`).toBe(url);
    expect(document.activeElement, `${label} 포커스를 받은 요소`).toBe(field);
    expect([field.selectionStart, field.selectionEnd], `${label} 선택 범위`).toEqual([0, field.value.length]);
    const copy = one(view.container, key("02.copy_link"), `${label} 02.copy_link`);
    const follows = (earlier: Element, later: Element): boolean => (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    expect(follows(copy, note), `${label} 02.copy_link 다음에 02.copy_manual_note`).toBe(true);
    expect(follows(note, field), `${label} 02.copy_manual_note 다음에 02.copy_manual_field`).toBe(true);
    expect(textOf(copy), `${label} 02.copy_link 글`).toBe(COPY_BUTTON);
  }

  async function daehyungWorld() {
    const world = makeWorld("memory");
    const rec = await seed(world, { grade: "daehyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    // ADR-0076 2.7: 화면이 보이고 복사하는 주소에 omikuji 표지가 하나 붙는다.
    const url = withShareMarker(omikujiShareUrl(PROD_ORIGIN, await sid(world, rec)), "omikuji");
    expect(new URL(url).searchParams.getAll("share"), "기대 주소의 share 표지").toEqual(["omikuji"]);
    return { world, rec, url };
  }

  const renderDaehyung = (world: OmikujiTestWorld) => renderResult(world, TOKEN_A, { day: DAY0, n: 1 });

  it(`${T007} (가) 클립보드 쓰기가 거부되면 링크 상자 안에 안내와 주소 전체를 선택한 직접 복사 칸이 열리고 2초 뒤에도 남는다`, async () => {
    expectHead007();
    placeCommonDoubles();
    const doubles = placeResultDoubles({ clipboard: "deny" });
    const { world, url } = await daehyungWorld();
    const view = await renderDaehyung(world);
    expect(allByKey(view.container, key("02.copy_manual_note")), "(가) 누르기 전 02.copy_manual_note 개수").toHaveLength(0);
    expect(allByKey(view.container, key("02.copy_manual_field")), "(가) 누르기 전 02.copy_manual_field 개수").toHaveLength(0);
    const alertsBefore = document.querySelectorAll('[role="alert"]').length;
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

    await press(one(view.container, key("02.copy_link"), "(가) 누를 02.copy_link"));

    expect(doubles.clipboard.writes, "(가) writeText 호출 수").toHaveLength(1);
    await expectManualCopy(view, url, "(가)");
    expect(document.querySelectorAll('[role="alert"]').length, "(가) 새로 생긴 role=alert 요소 수").toBe(alertsBefore);
    advance(2100);
    await expectManualCopy(view, url, "(가) 2100ms 뒤");
  });

  it(`${T007} (나) 클립보드가 없는 문맥에서도 링크 복사를 누르면 같은 직접 복사 칸이 열린다`, async () => {
    expectHead007();
    placeCommonDoubles();
    placeResultDoubles({ clipboard: "none" });
    const { world, url } = await daehyungWorld();
    const view = await renderDaehyung(world);
    const alertsBefore = document.querySelectorAll('[role="alert"]').length;

    await press(one(view.container, key("02.copy_link"), "(나) 누를 02.copy_link"));

    await expectManualCopy(view, url, "(나)");
    expect(document.querySelectorAll('[role="alert"]').length, "(나) 새로 생긴 role=alert 요소 수").toBe(alertsBefore);
  });

  it(`${T007} (다) 시스템 공유가 없고 클립보드가 거부되는 문맥에서 공유를 누르면 같은 직접 복사 칸이 열린다`, async () => {
    expectHead007();
    placeCommonDoubles();
    placeResultDoubles({ clipboard: "deny", share: "none" });
    const { world, url } = await daehyungWorld();
    const view = await renderDaehyung(world);
    const alertsBefore = document.querySelectorAll('[role="alert"]').length;

    await press(one(view.container, key("02.share_button"), "(다) 누를 02.share_button"));

    await expectManualCopy(view, url, "(다)");
    expect(document.querySelectorAll('[role="alert"]').length, "(다) 새로 생긴 role=alert 요소 수").toBe(alertsBefore);
  });
});
