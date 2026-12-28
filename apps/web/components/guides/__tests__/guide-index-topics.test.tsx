// @vitest-environment jsdom
// 해설 글 목록 화면에 글 열 줄과 주제 묶음이 언어마다 함께 나오는지 본다. 묶음에 드는 쪽은 guide-topics.test.ts 가 본다.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import GuideIndexPage from "@/app/[locale]/guides/page";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { guideTopics } from "@/server/guides/guide-topics";
import { GUIDE_LANGS } from "@/server/guides/guide-types";

import { GUIDES_DEPTH_UX_KEYS as KEYS } from "../ux-key";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/guides",
}));

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.example");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const keyed = (root: ParentNode, key: string) => [...root.querySelectorAll<HTMLElement>(`[data-ux-key="${key}"]`)];

it.each(GUIDE_LANGS)("%s 목록은 글 열 줄 아래에 주제 묶음을 그리고 두 목록의 Key 가 섞이지 않는다", async (lang) => {
  const page = await GuideIndexPage({ params: Promise.resolve({ locale: lang }) });
  const html = renderToStaticMarkup(
    <I18nProvider locale={lang} messages={pickClientMessages(getMessages(lang).ui)}>
      {page}
    </I18nProvider>,
  );
  const doc = new DOMParser().parseFromString(html, "text/html");
  const articles = keyed(doc, "ux.seo_geo_aeo.02.article_link");
  expect(articles).toHaveLength(10);
  const topics = guideTopics(lang);
  const groups = keyed(doc, KEYS.topicGroup);
  expect(groups.map((group) => group.querySelector("h2")?.textContent)).toEqual(topics.map(({ title }) => title));
  expect(groups.map((group) => keyed(group, KEYS.topicLink).map((link) => link.getAttribute("href")))).toEqual(
    topics.map(({ links }) => links.map(({ href }) => href)),
  );
  expect(articles.at(-1)!.compareDocumentPosition(groups[0]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
});
