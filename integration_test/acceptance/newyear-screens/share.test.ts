// @vitest-environment node
/** 공유 주소·미리보기 그림과 서버에 남는 값의 인수 시험이다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { newyearOgImageUrl, newyearShareUrl } from "@/server/newyear/share";
import { newyearTexts, ONE_LINE_SUMMARY_MAX, oneLineSummary } from "@/server/newyear/texts";
import {
  fetchNewyearOgImageForTest,
  fetchNewyearPageForTest,
  newyearServerWritesForTest,
  submitNewyearForTest,
} from "@/test-support/newyear-screens";

import {
  COPY,
  ddiRow,
  INVALID_INPUTS,
  LOCALES,
  SAMPLES,
  Y_1991,
  Y_2027,
  type FormInput,
  type Locale,
} from "../../../test/acceptance/newyear-screens/fixtures/samples";
import {
  chipText,
  expectSeal,
  hasNumber,
  isNoindex,
  isYearOnly,
  ogText,
  onlyUx,
  outcomeOf,
  parseDocument,
  SHARE_TOKEN,
  SITE_ORIGIN,
  stubNewyearEnv,
  textOf,
  viewOf,
} from "../../../test/acceptance/newyear-screens/support/reading";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../../../test/acceptance/newyear-screens/support/modules")).fontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../test/acceptance/newyear-screens/support/modules")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../test/acceptance/newyear-screens/support/modules")).serverModule,
}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);

vi.setConfig({ testTimeout: 120_000 });

beforeEach(stubNewyearEnv);
afterEach(() => vi.unstubAllEnvs());

const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const sharePathOf = (locale: Locale, token: string) => `${locale === "ko" ? "" : "/en"}/newyear/r/${token}`;

describe("신년 결과 공유", () => {
  it("TC-newyear-screens-004 공유 주소와 미리보기 주소에 생년월일이 없고 쿠키 없는 새 요청이 같은 총평·띠·삼재와 띠·한 줄 총평 미리보기를 받는다", async () => {
    for (const locale of LOCALES) {
      const twin = await viewOf(locale, Y_1991);
      const twinText = await outcomeOf(() => ogText(locale, twin.shareToken));
      for (const sample of SAMPLES) {
        const where = `${locale} ${sample.name}`;
        const view = await viewOf(locale, sample);
        const token = view.shareToken;
        const row = ddiRow(sample.ipchun);
        expect(token, `${where}: 토큰`).toMatch(SHARE_TOKEN);
        expect(token, `${where}: 토큰`).toBe(isYearOnly(sample) ? row.slug : `${view.tojeong?.guaKey}-${row.slug}`);

        const path = sharePathOf(locale, token);
        const url = newyearShareUrl(locale, token);
        const image = newyearOgImageUrl(locale, token);
        expect(url, `${where}: 공유 주소`).toBe(`${SITE_ORIGIN}${path}`);
        expect(url, `${where}: 공유 주소`).not.toMatch(/[?#]/);
        expect(new URL(image).pathname, `${where}: 그림 주소`).toBe(`${path}/opengraph-image`);

        const page = await fetchNewyearPageForTest(path, { cookie: null });
        expect(page.status, `${where}: 응답`).toBe(200);
        expect(isNoindex(page), `${where}: noindex`).toBe(true);
        const document = parseDocument(page.html);
        const metas = [...document.querySelectorAll('meta[property="og:image"]')].map((meta) => meta.getAttribute("content") ?? "");
        expect(metas.length, `${where}: og:image 수`).toBeGreaterThan(0);
        for (const meta of metas) expect(new URL(meta).pathname, `${where}: og:image`).toBe(`${path}/opengraph-image`);
        const urls = [url, image, ...metas];
        expect(urls.filter((one) => one.includes(sample.input.year)), `${where}: 주소의 출생 해`).toEqual([]);

        const headline = view.tojeong === null ? view.ddiText : view.tojeong.overview;
        expect(flat(headline).length, `${where}: 보낸 사람이 본 글`).toBeGreaterThan(0);
        expect(textOf(document, "02.summary", where), `${where}: 총평`).toBe(flat(headline));
        expectSeal(onlyUx(document, "02.ddi_seal", where), sample.ipchun, locale, where);
        expect(textOf(document, "02.samjae_chip", where), `${where}: 삼재 칩`).toBe(chipText(locale, sample.ipchun));

        const drawn = await outcomeOf(() => ogText(locale, token));
        expect(drawn, `${where}: 그림 글`).not.toBeNull();
        const text = drawn ?? "";
        if (sample === Y_2027) {
          // 신년 해와 출생 해가 같은 글자라 같은 띠의 다른 해 그림과 견준다.
          expect(token, `${where}: 토큰`).toBe("goat");
          expect(token, `${where}: 1991년생 토큰`).toBe(twin.shareToken);
          expect(text, `${where}: 1991년생 그림 글`).toBe(twinText);
        } else {
          expect(hasNumber(text, sample.input.year), `${where}: 그림 글의 출생 해`).toBe(false);
        }
        const name = newyearTexts(locale).ddiName(sample.ipchun);
        const parts = [flat(oneLineSummary(headline, ONE_LINE_SUMMARY_MAX[locale])), COPY[locale].ogTitle, COPY[locale].brand, row.hanja, name];
        let rest = text;
        for (const part of parts) {
          expect(part.length, `${where}: 그림에 있을 글`).toBeGreaterThan(0);
          expect(text, `${where}: 그림 글`).toContain(part);
          // 한국어 이름은 그림에서 「띠」 를 붙여 쓸 수 있다.
          rest = part === name && rest.includes(`${name}띠`) ? rest.replaceAll(`${name}띠`, " ") : rest.replaceAll(part, " ");
        }
        expect(flat(rest), `${where}: 그림의 다른 글`).toBe("");
      }
    }
  });

  it("TC-newyear-screens-012 결과를 셈하는 동안 서버가 입력을 어디에도 쓰지 않고 로그에 생년월일이 없다", async () => {
    /** 입력마다 액션을 부르고 나온 토큰마다 공유 쪽과 그림을 받는다. 토큰과 응답 상태를 적는다. */
    async function serve(locale: Locale, inputs: readonly FormInput[]) {
      const tokens: string[] = [];
      const statuses: number[] = [];
      const observed = await newyearServerWritesForTest(async () => {
        for (const input of inputs) {
          const result = await submitNewyearForTest(locale, input);
          if (!result.ok) continue;
          const token = result.view.shareToken;
          tokens.push(token);
          statuses.push((await fetchNewyearPageForTest(sharePathOf(locale, token), { cookie: null })).status);
          statuses.push((await fetchNewyearOgImageForTest(locale, token)).status);
        }
      });
      return { ...observed, tokens, statuses };
    }

    const forbidden = SAMPLES.filter((sample) => sample !== Y_2027).flatMap(({ input }) => {
      if (input.mode === "year") return [input.year];
      const month = input.month.padStart(2, "0");
      const day = input.day.padStart(2, "0");
      return [input.year, ...["-", "/", ""].map((mark) => [input.year, month, day].join(mark))];
    });

    for (const locale of LOCALES) {
      const all = await serve(locale, [...SAMPLES, ...INVALID_INPUTS].map((one) => one.input));
      // 결과와 쪽이 실제로 나왔을 때만 아래의 「없다」 가 뜻을 갖는다.
      expect(all.tokens.length, `${locale}: 결과 수`).toBe(SAMPLES.length);
      expect(all.statuses.filter((status) => status !== 200), `${locale}: 200 이 아닌 응답`).toEqual([]);
      expect(all.storeWrites, `${locale}: 저장 횟수`).toBe(0);
      const leaked = all.logLines.filter((line) => forbidden.some((word) => line.includes(word)));
      expect(leaked, `${locale}: 생년월일이 든 로그`).toEqual([]);

      const goat = await serve(locale, [Y_2027.input]);
      const twin = await serve(locale, [Y_1991.input]);
      expect([goat.tokens, twin.tokens], `${locale}: 두 해의 토큰`).toEqual([["goat"], ["goat"]]);
      expect([goat.storeWrites, twin.storeWrites], `${locale}: 저장 횟수`).toEqual([0, 0]);
      const mentions = (lines: readonly string[]) => lines.join("\n").split("2027").length - 1;
      expect(mentions(goat.logLines), `${locale}: 로그의 2027 횟수`).toBe(mentions(twin.logLines));
    }
  });
});
