// @vitest-environment jsdom
import { TYPE_KEYS } from "@crossfate/axes";
import { domainCopy, typeNames, typePageSentences } from "@crossfate/narrate";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import TypePage from "@/app/[locale]/type/[slug]/page";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { toSlug } from "@/lib/typeSlug";

import { typeDomainBody } from "../type-page-content";

// 한국어 새 문장 기록을 시험이 칸을 넣고 비울 수 있는 객체로 바꾼다.
const fixesKo = vi.hoisted(() => ({}) as Record<string, Record<string, Record<number, string>>>);

vi.mock("server-only", () => ({}));
vi.mock("../../../../../packages/narrate/src/subtypes/type-page-fixes-ko", () => ({ TYPE_PAGE_FIXES_KO: fixesKo }));
// 영어 기록은 다른 task 가 채운다. 채워진 뒤에도 「기록이 없으면 그대로」 경우를 보도록 빈 기록으로 둔다.
vi.mock("../../../../../packages/narrate/src/subtypes/type-page-fixes-en", () => ({ TYPE_PAGE_FIXES_EN: {} }));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const FIRST_TYPE = TYPE_KEYS[0]!;

// 영역마다 유형 키(`A-B-C-D-E` 순)에서 읽는 칸과 양수 쪽 값이다. 구현 상수를 읽지 않고 화면 명세대로 다시 적었다.
const DOMAINS = [
  { id: "A", slot: 0, positive: "발산" },
  { id: "C", slot: 2, positive: "속전" },
  { id: "D", slot: 3, positive: "확장" },
  { id: "B", slot: 1, positive: "순환" },
  { id: "E", slot: 4, positive: "만기" },
] as const;

// 새로 쓴 문장을 넣어 볼 세 절이다. 성격·재물은 앞 증분 시험이 본다.
const NEW_SECTIONS = [
  { section: "love", ...DOMAINS[1], title: "애정운" },
  { section: "career", ...DOMAINS[2], title: "직업운" },
  { section: "flow", ...DOMAINS[4], title: "운의 흐름" },
] as const;

afterEach(() => {
  for (const typeKey of Object.keys(fixesKo)) delete fixesKo[typeKey];
  vi.unstubAllEnvs();
});

const sideOf = (typeKey: string, domain: { slot: number; positive: string }): 1 | -1 =>
  typeKey.split("-")[domain.slot] === domain.positive ? 1 : -1;

/** 영역 문구를 첫 문단·설명 문단·짚을 점 순서로 낸다. */
function flatten(body: { headline: string; copy: string; points: readonly string[] }): string[] {
  return [body.headline, body.copy, ...body.points];
}

describe("type page five sections", () => {
  it("typeDomainBody: 기록이 비면 다섯 영역 모두 domainCopy 와 같다(ko·en × 32)", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const typeKey of TYPE_KEYS) {
        for (const domain of DOMAINS) {
          const side = sideOf(typeKey, domain);
          const copy = domainCopy(domain.id, side, locale);

          expect(typeDomainBody(domain.id, side, typeKey, locale), `${locale} ${typeKey} ${domain.id}`).toEqual({
            headline: copy.headline,
            copy: copy.copy,
            points: copy.points,
          });
        }
      }
    }
  });

  it.each(NEW_SECTIONS)("typeDomainBody: $section 절 한 자리에 기록이 있으면 그 자리만 새 글이다", (row) => {
    fixesKo[FIRST_TYPE] = { [row.section]: { 3: "새로 쓴 문장" } };
    const side = sideOf(FIRST_TYPE, row);

    const body = flatten(typeDomainBody(row.id, side, FIRST_TYPE, "ko"));

    const expected = flatten(domainCopy(row.id, side, "ko"));
    expected[3] = "새로 쓴 문장";
    expect(body).toEqual(expected);
  });

  it("유형 페이지: 애정·직업·흐름 절 본문이 typePageSentences 와 같고 절 제목은 그대로다", async () => {
    fixesKo[FIRST_TYPE] = { love: { 3: "새로 쓴 애정 문장" }, career: { 2: "새로 쓴 직업 문장" }, flow: { 4: "새로 쓴 흐름 문장" } };
    const slug = toSlug(typeNames("ko")[FIRST_TYPE]!.name);
    const page = await TypePage({ params: Promise.resolve({ locale: "ko", slug }) });
    const root = document.createElement("div");
    root.innerHTML = renderToStaticMarkup(
      <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
        {page}
      </I18nProvider>,
    );

    for (const { section, title } of NEW_SECTIONS) {
      const found = [...root.querySelectorAll("section")].filter((el) => el.querySelector("h2")?.textContent === title);
      expect(found, title).toHaveLength(1);

      const texts = [...found[0]!.querySelectorAll("p, li")].map((el) => el.textContent ?? "");
      expect(texts, title).toEqual(typePageSentences(FIRST_TYPE, section, "ko"));
    }
    const lovePage = typePageSentences(FIRST_TYPE, "love", "ko");
    expect(lovePage[3]).toBe("새로 쓴 애정 문장");
  });
});
