// @vitest-environment jsdom
import { TYPE_KEYS } from "@crossfate/axes";
import { domainCopy, typeNames, type Locale } from "@crossfate/narrate";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import TypePage from "@/app/[locale]/type/[slug]/page";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { toSlug } from "@/lib/typeSlug";

// 한국어 새 문장 기록을 시험이 칸을 넣고 비울 수 있는 객체로 바꾼다.
const fixesKo = vi.hoisted(() => ({}) as Record<string, Record<string, Record<number, string>>>);

vi.mock("server-only", () => ({}));
vi.mock("../../../../../packages/narrate/src/subtypes/type-page-fixes-ko", () => ({ TYPE_PAGE_FIXES_KO: fixesKo }));
// 영어 기록은 다른 task 가 채운다. 채워진 뒤에도 「기록이 없으면 그대로」 경우를 보도록 빈 기록으로 둔다.
vi.mock("../../../../../packages/narrate/src/subtypes/type-page-fixes-en", () => ({ TYPE_PAGE_FIXES_EN: {} }));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const FIRST_TYPE = TYPE_KEYS[0]!;

// 앞 증분 화면 명세의 성격·재물운 묶음 Key 와 그 영역이다. 구현 상수를 읽지 않는다.
const GROUPS = [
  { key: "ux.epic_20261116_i2.02.personality_section", domain: "A", positive: "발산", part: 0 },
  { key: "ux.epic_20261116_i2.02.wealth_section", domain: "B", positive: "순환", part: 1 },
] as const;

afterEach(() => {
  for (const typeKey of Object.keys(fixesKo)) delete fixesKo[typeKey];
  vi.unstubAllEnvs();
});

async function typePageRoot(locale: Locale): Promise<HTMLElement> {
  if (locale === "en") {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
  }
  const slug = toSlug(typeNames(locale)[FIRST_TYPE]!.name);
  const page = await TypePage({ params: Promise.resolve({ locale, slug }) });
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      {page}
    </I18nProvider>,
  );
  return root;
}

/** 묶음 안 문단 둘과 짚을 점 목록의 글을 문서 순서대로 낸다. */
function groupTexts(root: ParentNode, key: string): string[] {
  const group = root.querySelector(`[data-ux-key="${key}"]`);
  expect(group).not.toBeNull();
  return [...group!.querySelectorAll("p, li")].map((el) => el.textContent ?? "");
}

/** 그 유형이 받는 영역 문구를 첫 문단·설명 문단·짚을 점 순서로 낸다. */
function domainTexts(group: (typeof GROUPS)[number], locale: Locale): string[] {
  const side = FIRST_TYPE.split("-")[group.part] === group.positive ? 1 : -1;
  const copy = domainCopy(group.domain, side, locale);
  return [copy.headline, copy.copy, ...copy.points];
}

describe("type page reads typePageSentences", () => {
  it("한국어 성격 절 한 자리에 새로 쓴 문장이 있으면 유형 페이지 성격 묶음의 그 자리 글만 새 문장으로 바뀐다", async () => {
    fixesKo[FIRST_TYPE] = { personality: { 3: "새로 쓴 성격 문장" } };

    const root = await typePageRoot("ko");

    const expected = domainTexts(GROUPS[0], "ko");
    expected[3] = "새로 쓴 성격 문장";
    expect(groupTexts(root, GROUPS[0].key)).toEqual(expected);
  });

  it.each(["ko", "en"] as const)("새로 쓴 문장 기록이 없으면 %s 유형 페이지 성격·재물운 묶음 글이 영역 문구와 같다", async (locale) => {
    const root = await typePageRoot(locale);

    for (const group of GROUPS) {
      expect(groupTexts(root, group.key)).toEqual(domainTexts(group, locale));
    }
  });
});
