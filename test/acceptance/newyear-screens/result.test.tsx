// @vitest-environment jsdom
/**
 * 신년 입력·결과·내 결과·공유로 연 결과 화면의 인수 시험이다.
 *
 * 2026-12-26: 카카오 SDK 를 쪽을 열 때가 아니라 보내기를 누를 때 받게 바꿨다(ADR-0132). TC-005 는 전에는 받지 못한 것을
 * 안 뒤의 버튼을 눌렀고 이제는 누른 뒤에 받지 못해도 주소가 복사되고 버튼이 주소 복사로 바뀌는지 본다. 지키는 약속은 그대로다.
 */
import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NewyearForm } from "@/components/newyear/NewyearForm";
import { pickShareMethod } from "@/components/newyear/NewyearShareActions";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";
import { birthPagePath, newyearInputPath, newyearMyResultPath } from "@/server/newyear/paths";
import { newyearSharePath, newyearShareUrl } from "@/server/newyear/share";
import { newyearTexts, ONE_LINE_SUMMARY_MAX, oneLineSummary } from "@/server/newyear/texts";
import { buildSharedNewyearView, type NewyearView } from "@/server/newyear/view";
import { KAKAO_TEST_JS_KEY, withKakaoKeyForTest } from "@/test-support/kakao";
import {
  fetchNewyearOgImageForTest,
  fetchNewyearPageForTest,
  newyearOgElementForTest,
  renderNewyearLoadingForTest,
  renderNewyearMyResultForTest,
  renderNewyearResultForTest,
  renderNewyearSharedPageForTest,
  submitNewyearForTest,
} from "@/test-support/newyear-screens";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { ALL_GUA_KEYS } from "../../../packages/engines/src/index";
import {
  BOOK_KIT,
  COPY,
  DDI,
  ddiRow,
  EN_SAMJAE_INTRO,
  EN_SEOLLAL_DATES,
  EN_TOJEONG_INTRO,
  ERROR_COPY,
  INVALID_INPUTS,
  KO_YEAR_ONLY_DDI_NOTE,
  LOCALES,
  S_BEFORE_IPCHUN,
  S_LUNAR,
  S_RABBIT,
  SAMPLES,
  stageOf,
  Y_1984,
  Y_1991,
  type FormInput,
  type Locale,
  type Sample,
} from "./fixtures/samples";
import {
  addKakaoInit,
  answerKakaoScript,
  choose,
  click,
  eventsOf,
  expectNoGlbInDocument,
  expectNoLeak,
  fieldOf,
  gtag,
  installClipboard,
  installViewport,
  named,
  onRestore,
  type Probe,
  recordFetch,
  restoreBrowser,
  setGlobal,
  settle,
  show,
  until,
  watchErrors,
  withNodeBytes,
} from "./support/browser";
import { push } from "./support/modules";
import {
  chipText,
  expectAnnounced,
  expectDdiSlot,
  expectHeadSlot,
  expectKitSlots,
  expectNoHangul,
  expectSeal,
  expectShows,
  hasNumber,
  isNoindex,
  isYearOnly,
  ogText,
  only,
  onlyUx,
  outcomeOf,
  parseDocument,
  SHARE_TOKEN,
  stateOf,
  stubNewyearEnv,
  textOf,
  uxKey,
  viewOf,
  visibleText,
} from "./support/reading";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).fontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).headersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/modules")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/modules")).serverModule,
}));
vi.mock("@/lib/db", async () => (await import("./support/modules")).dbModule);
// 공유 쪽을 받는 진입점은 이 모듈에서 쿠키를 놓는 함수만 쓴다. 원래 모듈은 이관 파일을 `file:` 주소로 읽어 jsdom 에서 던진다.
// 이 파일의 `next/headers` 대역은 늘 빈 쿠키를 주므로 놓을 값이 없다.
vi.mock("@/test-support/epic-20261104/fixtures", () => ({ setFixtureCookieHeader: () => undefined }));

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  stubNewyearEnv();
  push.mockClear();
  window.sessionStorage.clear();
});
afterEach(() => {
  restoreBrowser();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

// ---------------------------------------------------------------- 이 파일의 조작

const showForm = (locale: Locale) =>
  show(locale, React.createElement(NewyearForm, { locale, submit: submitNewyearForTest })).container;

const showResult = (locale: Locale, view: NewyearView, more: { kakaoKey?: string | null; shared?: boolean } = {}) =>
  show(locale, renderNewyearResultForTest({ locale, view, ...more }).element).container;

type MyResultInput = Parameters<typeof renderNewyearMyResultForTest>[0];

/** 내 결과 화면을 그리고 `state` 가 될 때까지 기다린다. */
async function showMyResult(input: MyResultInput, state: string): Promise<Element> {
  const { container } = show(input.locale as Locale, renderNewyearMyResultForTest(input).element);
  await untilState(container, state);
  return container;
}

const untilState = (root: Element, state: string) =>
  until(() => root.querySelector("[data-newyear-state]")?.getAttribute("data-newyear-state") === state);

const FIELDS = { year: "01.year_field", month: "01.month_field", day: "01.day_field" } as const;

const valuesOf = (input: FormInput): [keyof typeof FIELDS, string][] =>
  input.mode === "year"
    ? [["year", input.year]]
    : [["year", input.year], ["month", input.month], ["day", input.day]];

/** 입력 화면에서 모드와 달력을 고르고 비지 않은 칸에 글자를 넣는다. */
async function fill(root: Element, input: FormInput, where: string): Promise<void> {
  await choose(onlyUx(root, input.mode === "year" ? "01.mode_year" : "01.mode_date", where));
  if (input.mode === "date") await choose(onlyUx(root, `01.calendar_${input.calendar}`, where));
  for (const [name, value] of valuesOf(input)) {
    if (value !== "") fireEvent.change(fieldOf(onlyUx(root, FIELDS[name], where)), { target: { value } });
  }
}

async function openMonths(root: Element, where: string): Promise<void> {
  await click(onlyUx(root, "02.months_more", where));
  await settle();
}

/** 글이 정확히 `text` 인 요소들이다. 문서 순서다. */
const exactly = (root: Element, text: string) => [...root.querySelectorAll("*")].filter((element) => visibleText(element) === text);

/** 이벤트 값에 있으면 안 되는 글이다. 출생 해·괘 키·주소 이름·띠 이름·운세 글을 모은다. */
function secretsOf(sample: Sample, view: NewyearView): string[] {
  const row = ddiRow(sample.ipchun);
  return [
    sample.input.year,
    row.slug,
    row.ko,
    row.en,
    view.ddiText,
    ...(view.tojeong === null ? [] : [view.tojeong.guaKey, view.tojeong.overview, ...view.tojeong.months]),
  ];
}

const SHARED_TOKENS = [
  { token: "811-goat", gua: "811", branch: 7 },
  { token: "goat", gua: null, branch: 7 },
  { token: "143-rat", gua: "143", branch: 0 },
] as const;

/** 토큰의 결과가 머리에 보일 글이다. */
function headlineOf(locale: Locale, { gua, branch }: { gua: string | null; branch: number }): string {
  const texts = newyearTexts(locale);
  if (gua !== null) {
    const found = texts.tojeongReading(gua);
    expect(found.ok, `${locale} ${gua}: 괘 글`).toBe(true);
    return found.ok ? found.reading.overview : "";
  }
  const found = texts.ddiYearReading(branch, 2027, stageOf(branch), false);
  expect(found.ok, `${locale} ${branch}: 띠 글`).toBe(true);
  return found.ok ? found.yearText : "";
}

// ---------------------------------------------------------------- 입력 화면

describe("신년 입력 화면", () => {
  it("TC-newyear-screens-002 받을 수 없는 입력이 두 언어 입력 화면에서 예외 없이 머물고 넣은 값을 둔 채 칸 옆에 까닭을 보인다", async () => {
    for (const locale of LOCALES) {
      for (const { name, input, field, error } of INVALID_INPUTS) {
        const where = `${locale} ${name}`;
        restoreBrowser();
        const errors = watchErrors();
        const root = showForm(locale);
        await fill(root, input, where);
        await click(onlyUx(root, "01.submit", where));
        await until(() => root.querySelector(uxKey("01.field_error")) !== null);

        const shown = onlyUx(root, "01.field_error", where);
        expect(shown.getAttribute("data-field"), `${where}: 고칠 칸`).toBe(field);
        expect(visibleText(shown), `${where}: 까닭`).toContain(ERROR_COPY[locale][error]);
        for (const [key, value] of valuesOf(input)) {
          expect(fieldOf(onlyUx(root, FIELDS[key], where)).value, `${where}: ${key} 칸 값`).toBe(value);
        }
        onlyUx(root, "01.submit", where);
        expect(push, `${where}: 이동`).not.toHaveBeenCalled();
        errors.expectNone(where);

        const direct = await outcomeOf(() => submitNewyearForTest(locale, input));
        expect(direct, `${where}: 직접 부른 값`).toMatchObject({ ok: false, errors: { [field]: error } });
      }
    }
  });

  it("TC-newyear-screens-009 태어난 해만 넣고 결과 보기를 누르면 다른 칸 요구 없이 내 결과가 그려진다", async () => {
    const paths = { ko: "/newyear/me", en: "/en/newyear/me" };
    for (const locale of LOCALES) {
      restoreBrowser();
      push.mockClear();
      window.sessionStorage.clear();
      const form = showForm(locale);
      await fill(form, Y_1984.input, locale);
      for (const key of ["01.month_field", "01.day_field", "01.calendar_solar", "01.leap_month"]) {
        expect(form.querySelectorAll(uxKey(key)).length, `${locale}: ${key}`).toBe(0);
      }
      await click(onlyUx(form, "01.submit", locale));
      await until(() => push.mock.calls.length > 0);
      await settle();

      expect(form.querySelectorAll(uxKey("01.field_error")).length, `${locale}: 오류 글`).toBe(0);
      expect(push.mock.calls.map(([href]) => href), `${locale}: 이동`).toEqual([paths[locale]]);
      expect(newyearMyResultPath(locale)).toBe(paths[locale]);
      const stored = JSON.parse(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY) ?? "null") as MyResultInput["stored"];
      expect(stored, `${locale}: 저장 값`).toEqual({ mode: "year", year: "1984" });

      const result = await showMyResult({ locale, stored }, "default");
      expect(stateOf(result, locale)).toBe("default");
      expect(textOf(result, "02.summary", locale), `${locale}: 머리 글`).toBe(visibleTextOf(headlineOf(locale, { gua: null, branch: 0 })));
    }
  });
});

/** 화면 글과 견줄 수 있게 공백을 하나로 줄인다. */
const visibleTextOf = (text: string) => text.replace(/\s+/g, " ").trim();

// ---------------------------------------------------------------- 결과 화면

describe("신년 결과 화면", () => {
  it("TC-newyear-screens-005 카카오 SDK 를 못 불러오고 웹 공유도 없는 브라우저에서 공유 버튼이 주소 복사로 바뀌고 복사하면 그 언어로 알린다", async () => {
    for (const locale of LOCALES) {
      for (const sample of [S_LUNAR, Y_1984]) {
        const view = await viewOf(locale, sample);
        const url = newyearShareUrl(locale, view.shareToken);
        expect(view.shareToken, `${locale} ${sample.name}: 토큰`).toMatch(SHARE_TOKEN);
        expect(hasNumber(url, sample.input.year), `${locale} ${sample.name}: 주소의 출생 해`).toBe(false);
        for (const kakaoKey of [KAKAO_TEST_JS_KEY, null]) {
          const where = `${locale} ${sample.name} 키 ${kakaoKey === null ? "없음" : "있음"}`;
          restoreBrowser();
          const errors = watchErrors();
          setGlobal(window, "Kakao", undefined);
          setGlobal(window.navigator, "share", undefined);
          const clipboard = installClipboard();
          answerKakaoScript("error");
          const root = showResult(locale, view, { kakaoKey });
          await settle();

          const main = onlyUx(root, "02.share_kakao", where);
          // SDK 는 누를 때 받는다. 누르기 전에는 받지 못할 것을 모른다(ADR-0132).
          expect(main.getAttribute("data-share-method"), `${where}: 누르기 전 방법`).toBe(kakaoKey === null ? "copy" : "kakao");
          expect(document.querySelector('script[src*="kakao"]'), `${where}: 누르기 전 카카오 접속`).toBeNull();
          await click(main);
          await until(() => clipboard.texts.length > 0);
          await settle();

          expect(clipboard.texts, `${where}: 복사한 글`).toEqual([url]);
          expect(main.getAttribute("data-share-method"), `${where}: 방법`).toBe("copy");
          expect(visibleText(main), `${where}: 글`).toBe(COPY[locale].shareCopy);
          // 보내는 길이 복사뿐이면 같은 일을 하는 버튼을 둘 두지 않는다.
          expect(root.querySelector(uxKey("02.share_copy")), `${where}: 보조 복사 버튼`).toBeNull();
          expectAnnounced(root, COPY[locale].copied, where, '[role="status"]');
          errors.expectNone(where);
        }
      }
    }
    expect(pickShareMethod("not_ready", false)).toBe("copy");
    expect(pickShareMethod("not_ready", true)).toBe("web_share");
    expect(pickShareMethod("ready", false)).toBe("kakao");
    expect(pickShareMethod("ready", true)).toBe("kakao");
  });

  it("TC-newyear-screens-008 세 결과(생년월일·태어난 해·공유로 연 결과)의 개인 운세 입구가 두 언어마다 같은 언어의 /birth 로 간다", async () => {
    const paths = { ko: "/birth", en: "/en/birth" };
    for (const locale of LOCALES) {
      const cases: { name: string; view: NewyearView | null; shared: boolean }[] = [
        { name: "생년월일", view: await viewOf(locale, S_LUNAR), shared: false },
        { name: "태어난 해", view: await viewOf(locale, Y_1984), shared: false },
        { name: "공유 괘", view: buildSharedNewyearView(locale, "811-goat"), shared: true },
        { name: "공유 띠", view: buildSharedNewyearView(locale, "goat"), shared: true },
      ];
      for (const { name, view, shared } of cases) {
        const where = `${locale} ${name}`;
        expect(view, `${where}: 화면 값`).not.toBeNull();
        restoreBrowser();
        const errors = watchErrors();
        const root = showResult(locale, view!, { shared });
        const entry = onlyUx(root, "02.cross_birth", where);
        const order = onlyUx(root, "02.summary", where).compareDocumentPosition(entry);
        expect(order & Node.DOCUMENT_POSITION_FOLLOWING, `${where}: 결과 글보다 뒤`).not.toBe(0);
        expect(entry.getAttribute("href"), `${where}: 주소`).toBe(paths[locale]);
        expect(birthPagePath(locale)).toBe(paths[locale]);

        push.mockClear();
        const { prevented } = await click(entry);
        await settle();
        // 기본 이동을 막았다면 화면 코드가 스스로 옮겨야 한다. 라우터로 옮기면 주소까지 본다.
        const pushed = push.mock.calls.map(([href]) => href);
        expect(pushed.filter((href) => href !== paths[locale]), `${where}: 라우터가 옮긴 다른 주소`).toEqual([]);
        expect(!prevented || errors.navigations() > 0 || pushed.length > 0, `${where}: 이동`).toBe(true);
        errors.expectNone(where);
      }
    }
  });

  it("TC-newyear-screens-010 결과 화면이 화면 값의 글을 그대로 그리고 태어난 해만이면 총평·열두 달 대신 토정비결 안내를 보인다", async () => {
    for (const locale of LOCALES) {
      const copy = COPY[locale];
      for (const sample of [S_LUNAR, S_BEFORE_IPCHUN, S_RABBIT, Y_1984, Y_1991]) {
        const where = `${locale} ${sample.name}`;
        const view = await viewOf(locale, sample);
        const root = showResult(locale, view);
        const summary = textOf(root, "02.summary", where);
        const seals = [...root.querySelectorAll(uxKey("02.ddi_seal"))];
        const sameLine =
          locale === "ko"
            ? `입춘 기준과 설 기준 모두 ${ddiRow(sample.ipchun).ko}띠예요.`
            : `You are a ${newyearTexts("en").ddiName(sample.ipchun)} by both Ipchun and Seollal.`;

        if (isYearOnly(sample)) {
          expect(summary, `${where}: 머리 글`).toBe(visibleTextOf(view.ddiText));
          expect(seals.length, `${where}: 패 수`).toBe(1);
          expectSeal(seals[0], sample.ipchun, locale, where);
          expect(root.querySelectorAll(uxKey("02.months_more")).length, `${where}: 달 펴기`).toBe(0);
          const shown = visibleText(root);
          for (const key of ALL_GUA_KEYS) {
            const found = newyearTexts(locale).tojeongReading(key);
            expect(found.ok, `${where}: 괘 ${key}`).toBe(true);
            if (!found.ok) continue;
            const leaked = [found.reading.overview, ...found.reading.months].filter((text) => shown.includes(visibleTextOf(text)));
            expect(leaked, `${where}: 괘 ${key} 글`).toEqual([]);
          }
          expectShows(root, copy.addDate, `${where}: 생년월일 안내`);
          if (locale === "ko") expectShows(root, KO_YEAR_ONLY_DDI_NOTE, `${where}: 앞 해 띠 안내`);
        } else {
          expect(summary, `${where}: 총평`).toBe(visibleTextOf(view.tojeong?.overview ?? ""));
          await openMonths(root, where);
          const shown = visibleText(root);
          expect(view.tojeong?.months.length, `${where}: 달 글 수`).toBe(12);
          let from = 0;
          view.tojeong?.months.forEach((text, at) => {
            const found = shown.indexOf(visibleTextOf(text), from);
            expect(found, `${where}: ${at + 1}월 글의 자리`).toBeGreaterThanOrEqual(from);
            from = found + visibleTextOf(text).length;
          });
          if (sample.ipchun === sample.seol) {
            expect(seals.length, `${where}: 패 수`).toBe(1);
            expectSeal(seals[0], sample.ipchun, locale, where);
            expect(exactly(root, copy.bySame).length, `${where}: 패 아래 글`).toBeGreaterThan(0);
            expectShows(root, sameLine, `${where}: 띠 같음 줄`);
          } else {
            expect(seals.length, `${where}: 패 수`).toBe(2);
            expectSeal(seals[0], sample.ipchun, locale, `${where} 입춘`);
            expectSeal(seals[1], sample.seol, locale, `${where} 설`);
            const [byIpchun] = exactly(root, copy.byIpchun);
            const [bySeol] = exactly(root, copy.bySeol);
            expect(byIpchun, `${where}: 입춘 패 글`).toBeDefined();
            expect(bySeol, `${where}: 설 패 글`).toBeDefined();
            expect(byIpchun!.compareDocumentPosition(bySeol!) & Node.DOCUMENT_POSITION_FOLLOWING, `${where}: 패 글 순서`).not.toBe(0);
            expectShows(root, view.splitText, `${where}: 갈림 글`);
            expect(visibleText(root), `${where}: 띠 같음 줄`).not.toMatch(/입춘 기준과 설 기준 모두|by both Ipchun and Seollal/);
          }
        }

        const chips = [...root.querySelectorAll(uxKey("02.samjae_chip"))].map((chip) => visibleText(chip));
        expect(chips.length, `${where}: 삼재 칩`).toBeGreaterThan(0);
        // 갈림 표본의 두 띠는 모두 삼재가 아니라 칩 글이 같다.
        for (const chip of chips) expect(chip, `${where}: 삼재 칩 글`).toBe(chipText(locale, sample.ipchun));
        expectShows(root, view.samjaeText, `${where}: 삼재 글`);
        expectShows(root, view.ddiText, `${where}: 띠 글`);
        expectShows(root, view.basisText, `${where}: 기준 글`);
        expectShows(root, view.disclaimer, `${where}: 참고용 글`);
      }
    }
  });

  it("TC-newyear-screens-019 영어 내 결과(생년월일·태어난 해)에 세 설명이 있고 한글 문장이 없다", async () => {
    for (const sample of [S_LUNAR, S_BEFORE_IPCHUN, Y_1984]) {
      const where = sample.name;
      const root = showResult("en", await viewOf("en", sample));
      if (!isYearOnly(sample)) await openMonths(root, where);
      expectShows(root, EN_TOJEONG_INTRO, `${where}: 토정비결 설명`);
      expectShows(root, EN_SAMJAE_INTRO, `${where}: 삼재 설명`);
      expectShows(root, EN_SEOLLAL_DATES, `${where}: 설 날짜`);
      expectNoHangul(root, where);
      for (const branch of new Set([sample.ipchun, sample.seol])) {
        expect(visibleText(root), `${where}: 띠 이름 꼴`).toMatch(new RegExp(`${ddiRow(branch).en} \\([A-Z][a-z-]+\\)`));
      }
    }
  });

  it("TC-newyear-screens-022 기준 표본마다 결과 화면 머리는 양, 띠 패는 그 표본 띠 동물, 생년월일 결과만 옛 책 그림이다", async () => {
    const known = new Set([...DDI.map((row) => row.kit), BOOK_KIT]);
    expect(known.size).toBe(13);
    for (const locale of LOCALES) {
      for (const sample of SAMPLES) {
        const where = `${locale} ${sample.name}`;
        const root = showResult(locale, await viewOf(locale, sample));
        const slots = expectKitSlots(root.innerHTML, locale, where);
        expectHeadSlot(slots[0], locale, where);

        const seals = [...root.querySelectorAll(uxKey("02.ddi_seal"))];
        const branches = sample.ipchun === sample.seol ? [sample.ipchun] : [sample.ipchun, sample.seol];
        expect(seals.length, `${where}: 패 수`).toBe(branches.length);
        branches.forEach((branch, at) => {
          const inside = expectKitSlots(seals[at]!.outerHTML, locale, `${where} 패 ${at}`);
          expect(inside.length, `${where}: 패 안의 자리`).toBe(1);
          expectDdiSlot(inside[0], branch, locale, where);
        });

        const books = slots.filter((slot) => slot.asset === BOOK_KIT);
        expect(books.map((slot) => slot.alt), `${where}: 옛 책`).toEqual(isYearOnly(sample) ? [] : [COPY[locale].bookAlt]);
        expect(slots.map((slot) => slot.asset).filter((asset) => !known.has(asset)), `${where}: 모르는 그림`).toEqual([]);
      }
    }
  });
});

// ---------------------------------------------------------------- 이벤트

/** 이벤트마다 실을 수 있는 매개변수다. */
const EVENT_KEYS: Readonly<Record<string, readonly string[]>> = {
  newyear_content_view: ["lang", "surface"],
  newyear_form_view: ["lang"],
  newyear_result_view: ["input", "lang"],
  newyear_share_view: ["kind", "lang"],
  newyear_share: ["kind", "lang", "method"],
  newyear_shared_open: ["lang"],
  newyear_cross_view: ["kind", "lang"],
  newyear_cross_click: ["kind", "lang"],
  tojeong_form_view: [],
  tojeong_result_view: ["calendar_input", "year"],
  tojeong_month_view: [],
  // 2026-12-25 처리방침에 맞춰 삼재 단계와 입춘 갈림을 뺐다. 태어난 해를 좁히는 값이다.
  ddi_result_view: [],
};

const OWN_EVENT = /^(newyear|tojeong|ddi)_/;

function expectEventKeys(probe: Probe, where: string): void {
  for (const { name, params } of eventsOf(probe).filter((event) => OWN_EVENT.test(event.name))) {
    expect(Object.keys(params).sort(), `${where}: ${name} 매개변수`).toEqual(EVENT_KEYS[name] ?? "표에 없는 이벤트");
  }
}

describe("신년 화면 이벤트", () => {
  it("TC-newyear-screens-013 동의한 방문자의 입력·내 결과 화면이 입력·결과 이벤트를 한 번씩 정한 매개변수로 보내고 동의 전에는 보내지 않는다", async () => {
    for (const locale of LOCALES) {
      for (const consent of ["granted", "denied"] as const) {
        const times = <T,>(params: T): T[] => (consent === "granted" ? [params] : []);

        restoreBrowser();
        const formProbe = gtag(consent);
        installViewport();
        const form = showForm(locale);
        await fill(form, { ...S_LUNAR.input, month: "", day: "" } as FormInput, locale);
        await settle();
        const formAt = `${locale} ${consent} 입력`;
        expect(named(formProbe, "newyear_form_view"), formAt).toEqual(times({ lang: locale }));
        expect(named(formProbe, "tojeong_form_view"), formAt).toEqual(times({}));
        expectEventKeys(formProbe, formAt);
        expectNoLeak(formProbe, [S_LUNAR.input.year], formAt);
        if (consent === "denied") expect(eventsOf(formProbe), formAt).toEqual([]);

        for (const sample of [S_LUNAR, Y_1984]) {
          const where = `${locale} ${consent} ${sample.name}`;
          const view = await viewOf(locale, sample);
          restoreBrowser();
          const probe = gtag(consent);
          const viewport = installViewport();
          const root = await showMyResult({ locale, stored: sample.input }, "default");
          expect(stateOf(root, where), where).toBe("default");
          await settle();
          expect(named(probe, "tojeong_month_view"), `${where}: 달을 보기 전`).toEqual([]);
          viewport.enter(root);
          viewport.enter(root);
          await settle();

          const input = isYearOnly(sample) ? "birth_year" : "birth_date";
          expect(named(probe, "newyear_result_view"), where).toEqual(times({ lang: locale, input }));
          expect(named(probe, "newyear_content_view"), where).toEqual(times({ surface: "result", lang: locale }));
          expect(named(probe, "ddi_result_view"), where).toEqual(times({}));
          // 이벤트 타입이 `year` 를 글자로 정해 숫자 2027 이 아니라 "2027" 로 견준다.
          const tojeong = isYearOnly(sample) ? [] : times({ year: "2027", calendar_input: "lunar" });
          expect(named(probe, "tojeong_result_view"), where).toEqual(tojeong);
          expect(named(probe, "tojeong_month_view"), where).toEqual(isYearOnly(sample) ? [] : times({}));
          expectEventKeys(probe, where);
          expectNoLeak(probe, secretsOf(sample, view), where);
          if (consent === "denied") expect(eventsOf(probe), where).toEqual([]);
        }

        const waiting: [state: string, input: MyResultInput][] = [
          ["error", { locale, stored: null }],
          ["offline", { locale, stored: Y_1984.input, online: false }],
          ["loading", { locale, stored: Y_1984.input, submit: () => new Promise<never>(() => undefined) }],
        ];
        for (const [state, input] of waiting) {
          const where = `${locale} ${consent} ${state}`;
          restoreBrowser();
          const probe = gtag(consent);
          const viewport = installViewport();
          const root = await showMyResult(input, state);
          viewport.enter(root);
          await settle();
          expect(stateOf(root, where), where).toBe(state);
          expect(eventsOf(probe).filter((event) => OWN_EVENT.test(event.name)), `${where}: 이벤트`).toEqual([]);
        }
      }
    }
  });

  it("TC-newyear-screens-014 공유 버튼과 개인 운세 입구가 보일 때와 누를 때 이벤트를 kind·method·lang 으로 한 번씩 보낸다", async () => {
    type Setup = { name: string; main: "kakao" | "web_share" | "copy" | null; kakao: boolean; share: (() => Promise<void>) | undefined };
    const setups: Setup[] = [
      { name: "카카오", main: "kakao", kakao: true, share: async () => undefined },
      { name: "웹 공유", main: "web_share", kakao: false, share: async () => undefined },
      { name: "웹 공유 취소", main: null, kakao: false, share: () => Promise.reject(new DOMException("닫음", "AbortError")) },
      { name: "공유 없음", main: "copy", kakao: false, share: undefined },
    ];

    async function check(locale: Locale, sample: Sample, setup: Setup, view: NewyearView): Promise<void> {
      const where = `${locale} ${sample.name} ${setup.name}`;
      const kind = isYearOnly(sample) ? "ddi" : "tojeong";
      const url = newyearShareUrl(locale, view.shareToken);
      restoreBrowser();
      const probe = gtag("granted");
      watchErrors();
      const viewport = installViewport();
      if (!setup.kakao) setGlobal(window, "Kakao", undefined);
      const outgoing = captureOutgoingShares(window, { kakao: setup.kakao });
      onRestore(outgoing.restore);
      if (setup.kakao) {
        addKakaoInit();
        answerKakaoScript("load");
      } else {
        setGlobal(window.navigator, "share", setup.share);
      }
      const root = showResult(locale, view, { kakaoKey: setup.kakao ? KAKAO_TEST_JS_KEY : null });
      const expected = setup.main ?? "web_share";
      const main = () => onlyUx(root, "02.share_kakao", where);
      await until(() => main().getAttribute("data-share-method") === expected);
      expect(main().getAttribute("data-share-method"), `${where}: 주 버튼`).toBe(expected);

      for (let round = 0; round < 2; round += 1) {
        viewport.enter(main());
        viewport.enter(onlyUx(root, "02.cross_birth", where));
        await settle();
      }
      expect(named(probe, "newyear_share_view"), where).toEqual([{ kind, lang: locale }]);
      expect(named(probe, "newyear_cross_view"), where).toEqual([{ kind, lang: locale }]);

      await click(main());
      await settle();
      const first = setup.main === null ? [] : [{ kind, method: setup.main, lang: locale }];
      expect(named(probe, "newyear_share"), `${where}: 주 버튼`).toEqual(first);
      const copied = () => outgoing.sent().filter((one) => one.method === "copy").flatMap((one) => one.urls);
      expect(copied(), `${where}: 주 버튼이 복사한 글`).toEqual(setup.main === "copy" ? [url] : []);
      if (setup.kakao) {
        const sent = outgoing.sent().filter((one) => one.method === "kakao");
        expect(sent.length, `${where}: 카카오로 보낸 수`).toBe(1);
        expect([...new Set(sent[0]!.urls)], `${where}: 카카오로 보낸 주소`).toEqual([url]);
      }

      if (setup.main === "copy") {
        expect(root.querySelector(uxKey("02.share_copy")), `${where}: 보조 버튼`).toBeNull();
      } else {
        await click(onlyUx(root, "02.share_copy", where));
        await settle();
        expect(named(probe, "newyear_share"), `${where}: 보조 버튼`).toEqual([...first, { kind, method: "copy", lang: locale }]);
        expect(copied().at(-1), `${where}: 보조 버튼이 복사한 글`).toBe(url);
      }

      let atArrival: unknown[] = [];
      await click(onlyUx(root, "02.cross_birth", where), () => {
        atArrival = named(probe, "newyear_cross_click");
      });
      await settle();
      expect(atArrival, `${where}: 이동 전 이벤트`).toEqual([{ kind, lang: locale }]);
      expect(named(probe, "newyear_cross_click"), where).toEqual([{ kind, lang: locale }]);
      expectEventKeys(probe, where);
      expectNoLeak(probe, secretsOf(sample, view), where);
    }

    for (const locale of LOCALES) {
      for (const sample of [S_LUNAR, Y_1984]) {
        const view = await viewOf(locale, sample);
        for (const setup of setups) {
          if (setup.kakao) await withKakaoKeyForTest(() => check(locale, sample, setup, view));
          else await check(locale, sample, setup, view);
        }
      }
    }
  });

  it("TC-newyear-screens-016 공유 주소로 연 결과가 공유 열기·콘텐츠 보기 이벤트를 보내고 깨진 토큰과 형제 에픽 이벤트는 보내지 않는다", async () => {
    for (const locale of LOCALES) {
      for (const token of ["811-goat", "goat", "999-goat"]) {
        const where = `${locale} ${token}`;
        restoreBrowser();
        const probe = gtag("granted");
        const viewport = installViewport();
        const { container } = show(locale, (await renderNewyearSharedPageForTest(locale, token)).element);
        await settle();
        viewport.enter(container);
        await settle();

        if (token === "999-goat") {
          expect(stateOf(container, where), where).toBe("error");
          expect(eventsOf(probe).filter((event) => OWN_EVENT.test(event.name)), `${where}: 이벤트`).toEqual([]);
          continue;
        }
        expect(named(probe, "newyear_shared_open"), where).toEqual([{ lang: locale }]);
        expect(named(probe, "newyear_content_view"), where).toEqual([{ surface: "result", lang: locale }]);
        for (const name of ["newyear_result_view", "tojeong_result_view", "tojeong_month_view", "ddi_result_view"]) {
          expect(named(probe, name), `${where}: ${name}`).toEqual([]);
        }
        expectNoLeak(probe, [token, "811", "goat"], where);
      }
    }
  });
});

// ---------------------------------------------------------------- 내 결과 화면의 상태

describe("신년 내 결과 화면", () => {
  it("TC-newyear-screens-020 내 결과 화면이 저장된 입력과 연결에 따라 loading·default·error·offline 을 내고 다시 입력·다시 시도로 이어진다", async () => {
    for (const locale of LOCALES) {
      const stored = Y_1984.input;
      const copy = COPY[locale];
      const open = async (name: string, input: Omit<MyResultInput, "locale">, state: string) => {
        restoreBrowser();
        const errors = watchErrors();
        const root = await showMyResult({ locale, ...input }, state);
        await settle();
        const where = `${locale} ${name}`;
        expect(stateOf(root, where), where).toBe(state);
        return { root, errors, where };
      };

      const loading = await open("기다림", { stored, submit: () => new Promise<never>(() => undefined) }, "loading");
      expectAnnounced(loading.root, copy.waiting, loading.where);
      loading.errors.expectNone(loading.where);

      const ready = await open("결과", { stored }, "default");
      ready.errors.expectNone(ready.where);

      const missing = await open("입력 없음", { stored: null }, "error");
      expect(newyearInputPath(locale)).toBe(locale === "ko" ? "/newyear" : "/en/newyear");
      expect(onlyUx(missing.root, "02.retry_input", missing.where).getAttribute("href"), missing.where).toBe(newyearInputPath(locale));
      missing.errors.expectNone(missing.where);

      let calls = 0;
      const failsOnce: NonNullable<MyResultInput["submit"]> = (at, input) => {
        calls += 1;
        return calls === 1 ? Promise.reject(new TypeError("Failed to fetch")) : submitNewyearForTest(at, input);
      };
      const cut: [name: string, input: Omit<MyResultInput, "locale">][] = [
        ["연결 없음", { stored, online: false }],
        ["요청 실패", { stored, submit: failsOnce }],
      ];
      for (const [name, input] of cut) {
        const { root, errors, where } = await open(name, input, "offline");
        expectShows(root, copy.offline, where);
        // 되돌리기는 화면이 떨어질 때 진입점이 한다.
        if (input.online === false) Object.defineProperty(window.navigator, "onLine", { configurable: true, get: () => true });
        await click(onlyUx(root, "02.retry_load", where));
        await untilState(root, "default");
        expect(stateOf(root, `${where} 다시 시도`), where).toBe("default");
        onlyUx(root, "02.summary", where);
        errors.expectNone(where);
      }
    }
  });

  it("TC-newyear-screens-025 내 결과 기다림의 로띠 자리가 동작 줄이기·실패·멈춤에서 정지 그림으로 남고 결과는 로띠를 기다리지 않는다", async () => {
    interface Moment {
      at: number;
      imports?: number;
      lottie?: string;
    }
    interface Case {
      name: string;
      player: "ok" | "fail" | "hang";
      reducedMotion: boolean;
      resolveAfterMs: number;
      moments: Moment[];
      /** 재생기도 움직임 파일도 받지 않는 꼴이다. */
      quiet?: boolean;
    }
    const reduced = { imports: 0, lottie: "reduced" };
    const cases: Case[] = [
      {
        name: "동작 줄이기", player: "ok", reducedMotion: true, resolveAfterMs: 3000, quiet: true,
        moments: [{ at: 0, ...reduced }, { at: 400, ...reduced }, { at: 1500, ...reduced }, { at: 2900, ...reduced }],
      },
      {
        name: "빠른 결과", player: "ok", reducedMotion: false, resolveAfterMs: 500, quiet: true,
        moments: [{ at: 0, imports: 0 }, { at: 400, imports: 0 }],
      },
      {
        name: "재생", player: "ok", reducedMotion: false, resolveAfterMs: 3000,
        moments: [{ at: 0, imports: 0 }, { at: 400, imports: 0 }, { at: 1500, imports: 1 }, { at: 2900, imports: 1, lottie: "playing" }],
      },
      {
        name: "재생기 실패", player: "fail", reducedMotion: false, resolveAfterMs: 3000,
        moments: [{ at: 0 }, { at: 400 }, { at: 1500 }, { at: 2900, imports: 1, lottie: "failed" }],
      },
      {
        name: "재생기 멈춤", player: "hang", reducedMotion: false, resolveAfterMs: 8000,
        moments: [{ at: 0 }, { at: 400 }, { at: 1500 }, { at: 2900 }, { at: 6500, lottie: "failed" }],
      },
      {
        name: "멈춘 채 결과", player: "hang", reducedMotion: false, resolveAfterMs: 3000,
        moments: [{ at: 0 }, { at: 400 }, { at: 1500 }, { at: 2900 }],
      },
    ];

    for (const locale of LOCALES) {
      for (const one of cases) {
        restoreBrowser();
        vi.useRealTimers();
        // React 가 `act` 를 비울 때 쓰는 setImmediate 와 MessageChannel 은 그대로 둔다.
        vi.useFakeTimers({
          toFake: [
            "setTimeout", "clearTimeout", "setInterval", "clearInterval",
            "requestAnimationFrame", "cancelAnimationFrame", "Date", "performance",
          ],
        });
        const { element, playerImports } = renderNewyearLoadingForTest({
          locale,
          reducedMotion: one.reducedMotion,
          player: one.player,
          resolveAfterMs: one.resolveAfterMs,
        });
        const requested = recordFetch(true);
        const motionRequests = () => requested.filter((url) => url.includes("/newyear/motion/"));
        const { container: root } = show(locale, element);
        const lottieState = () => root.querySelector("[data-lottie-slot]")?.getAttribute("data-lottie-state") ?? null;
        let now = 0;
        const advanceTo = async (at: number) => {
          await act(async () => {
            await vi.advanceTimersByTimeAsync(at - now);
          });
          now = at;
        };

        for (const { at, imports, lottie } of one.moments) {
          const where = `${locale} ${one.name} ${at}ms`;
          await advanceTo(at);
          // 모듈 받기는 진짜 시간이 걸린다. 받지 않아야 하는 꼴에도 받을 틈을 준다.
          await until(() => false, 20);
          await until(() => (imports === undefined || playerImports() === imports) && (lottie === undefined || lottieState() === lottie));

          expect(stateOf(root, where), where).toBe("loading");
          expectAnnounced(root, COPY[locale].waiting, where);
          const found = root.querySelectorAll("[data-lottie-slot]");
          expect(found.length, `${where}: 로띠 자리 수`).toBeLessThanOrEqual(1);
          const slot = found[0] as HTMLElement | undefined;
          if (lottie !== undefined) expect(lottieState(), `${where}: 로띠 상태`).toBe(lottie);
          if (slot !== undefined) {
            expect(slot.getAttribute("data-lottie-slot"), where).toBe("GFX-06");
            expect([slot.style.width, slot.style.height], `${where}: 자리 크기`).toEqual(["240px", "160px"]);
            expect(slot.getAttribute("aria-hidden"), where).toBe("true");
            expect(visibleText(slot), `${where}: 자리 안의 문구`).not.toContain(COPY[locale].waiting);
            const svg = slot.querySelector("svg");
            expect(svg, `${where}: 정지 그림`).not.toBeNull();
            if (lottie === "reduced" || lottie === "failed") {
              for (let part: Element | null = svg; part !== null; part = part === slot ? null : part.parentElement) {
                const { display, visibility } = (part as HTMLElement).style;
                const off = part.hasAttribute("hidden") || part.classList.contains("hidden") || display === "none" || visibility === "hidden";
                expect(off, `${where}: 정지 그림이 가려짐`).toBe(false);
              }
            }
          }
          if (imports === undefined) expect(playerImports(), `${where}: 재생기 받기`).toBeLessThanOrEqual(1);
          else expect(playerImports(), `${where}: 재생기 받기`).toBe(imports);
          if (one.quiet) expect(motionRequests(), `${where}: 움직임 요청`).toEqual([]);
          expectNoGlbInDocument(requested, where);
        }

        const where = `${locale} ${one.name} 결과`;
        await advanceTo(one.resolveAfterMs + 50);
        await untilState(root, "default");
        expect(stateOf(root, where), where).toBe("default");
        for (const key of ["02.summary", "02.share_kakao", "02.cross_birth"]) onlyUx(root, key, where);
        expect(root.querySelectorAll("[data-lottie-slot]").length, `${where}: 로띠 자리 수`).toBe(0);
        await until(() => false, 20);
        expect(playerImports(), `${where}: 재생기 받기`).toBeLessThanOrEqual(one.quiet ? 0 : 1);
        if (one.quiet) expect(motionRequests(), `${where}: 움직임 요청`).toEqual([]);
        expectNoGlbInDocument(requested, where);
      }
    }
  });
});

// ---------------------------------------------------------------- 서버가 그린 공유 쪽

// 이 묶음은 파일 끝에 둔다. 서버 렌더가 React 문맥에 남긴 표식은 지울 수 없다. 뒤에 브라우저 렌더 시험이 오면
// 그 화면이 「multiple renderers」 를 console.error 로 남겨 오류 로그를 보는 시험이 깨진다.
describe("신년 결과 화면", () => {
  it("TC-newyear-screens-011 미리보기 그림이 1200×630 PNG 로 나오고 깨진 토큰은 페이지가 오류 상태, 그림이 404 다", async () => {
    for (const locale of LOCALES) {
      for (const shared of SHARED_TOKENS) {
        const where = `${locale} ${shared.token}`;
        const image = await outcomeOf(() => withNodeBytes(() => fetchNewyearOgImageForTest(locale, shared.token)));
        expect(image, `${where}: 그림`).toEqual({
          status: 200,
          contentType: expect.stringMatching(/^image\/png\b/),
          width: 1200,
          height: 630,
        });
        const text = await outcomeOf(() => ogText(locale, shared.token));
        expect(text, `${where}: 그림 글의 한자`).toContain(ddiRow(shared.branch).hanja);
        expect(newyearTexts(locale).ddiName(shared.branch).length, `${where}: 띠 이름`).toBeGreaterThan(0);
        expect(text, `${where}: 그림 글의 띠 이름`).toContain(newyearTexts(locale).ddiName(shared.branch));
        const line = oneLineSummary(headlineOf(locale, shared), ONE_LINE_SUMMARY_MAX[locale]);
        const allowed = new Set(["2027", ...(line.match(/\d+/g) ?? [])]);
        expect((text?.match(/\d+/g) ?? []).filter((digits) => !allowed.has(digits)), `${where}: 다른 숫자`).toEqual([]);
      }

      for (const token of ["999-goat", "811-cat", "811", ""]) {
        const where = `${locale} 깨진 토큰 「${token}」`;
        const image = await outcomeOf(() => withNodeBytes(() => fetchNewyearOgImageForTest(locale, token)));
        expect(image, `${where}: 그림`).toMatchObject({ status: 404 });
        expect(await outcomeOf(() => newyearOgElementForTest(locale, token)), `${where}: 그림 요소`).toBeNull();
        // 빈 토큰은 공유 쪽 주소와 맞지 않아 받을 쪽이 없다.
        if (token === "") continue;
        const page = await outcomeOf(() => fetchNewyearPageForTest(newyearSharePath(locale, token)));
        expect(page, `${where}: 쪽`).toMatchObject({ status: 200 });
        if (typeof page === "string") continue;
        const { body } = parseDocument(page.html);
        expect(stateOf(body, where), where).toBe("error");
        expectShows(body, COPY[locale].errorTitle, where);
        expect(newyearInputPath(locale)).toBe(locale === "ko" ? "/newyear" : "/en/newyear");
        expect(onlyUx(body, "02.retry_input", where).getAttribute("href"), `${where}: 다시 입력`).toBe(newyearInputPath(locale));
        expect(isNoindex(page), `${where}: noindex`).toBe(true);
      }
    }

    expect(ONE_LINE_SUMMARY_MAX).toEqual({ ko: 34, en: 60, ja: 34, "zh-hant": 34, th: 60, vi: 60 });
    const noStop = "가".repeat(70);
    const forty = `${"나".repeat(39)}.`;
    for (const max of [34, 60]) {
      expect(oneLineSummary("가. 나.", max)).toBe("가.");
      expect(oneLineSummary(noStop, max)).toBe(`${noStop.slice(0, max)}…`);
    }
    expect(oneLineSummary(`${forty} 다.`, 34)).toBe(`${forty.slice(0, 34)}…`);
    expect(oneLineSummary(`${forty} 다.`, 60)).toBe(forty);
  });
});
