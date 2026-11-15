// 홈의 유형 목록 링크가 한국어에만 있고 해설 글 링크(없으면 대시보드) 바로 뒤, 첫 절 앞에 오는지 본다(TASK-2).
// 화면을 그리지 않고 Home 이 돌려준 요소 트리의 main 자식 순서를 훑는다.
import type { ReactElement, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/[locale]/page";
import { GuideIndexLink } from "@/components/guides/GuideIndexLink";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { guideIndexLinkLang } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";

vi.mock("server-only", () => ({}));
// 요청 시각으로 그리라는 표시와 결과 수 조회는 이 시험이 보는 자리와 상관없어 바로 끝나게 둔다.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.mock("@/server/home/reading-count", () => ({ getHomeReadingCount: async () => null }));
vi.setConfig({ testTimeout: 60_000 });

const HUB_KEY = "ux.type_intro_pages_32.03.hub_link";

type AnyElement = ReactElement<{ children?: ReactNode; uxKey?: string; className?: string }>;

/** main 의 자식을 React 가 그리는 순서대로 편다. 조건이 거짓인 자리(false·null)는 형제가 아니라 뺀다. */
function mainChildren(tree: AnyElement): AnyElement[] {
  const out: AnyElement[] = [];
  const walk = (node: ReactNode) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node !== null && node !== undefined && typeof node === "object" && "type" in node) out.push(node as AnyElement);
  };
  walk(tree.props.children);
  return out;
}

async function homeChildren(locale: string): Promise<AnyElement[]> {
  const tree = (await Home({ params: Promise.resolve({ locale }) })) as AnyElement;
  expect(tree.type).toBe("main");
  return mainChildren(tree);
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("홈 유형 목록 링크", () => {
  it.each(["on", "off"])("표지가 %s 인 한국어 홈은 링크 하나를 해설 글 링크 자리 바로 뒤, 첫 절 앞에 둔다", async (indexing) => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", indexing);
    const children = await homeChildren("ko");
    const hubs = children.filter((c) => c.props.uxKey === HUB_KEY);
    expect(hubs).toHaveLength(1);
    expect(hubs[0]!.props.className).toEqual(expect.stringContaining("mt-3"));
    expect(hubs[0]!.props.className).toEqual(expect.stringContaining("min-h-[52px]"));
    expect(hubs[0]!.props.className).toEqual(expect.stringContaining("rounded-2xl"));

    const at = children.indexOf(hubs[0]!);
    // 해설 글 링크는 표지가 켜지고 한국어 글이 있을 때만 나온다. 없으면 대시보드가 바로 앞이다.
    const guideShown = indexing === "on" && guideIndexLinkLang("ko", getGuideArticles()) !== null;
    expect(children[at - 1]?.type).toBe(guideShown ? GuideIndexLink : HomeDashboard);
    expect(children[at + 1]?.type).toBe("section");
  });

  it("영어 홈에는 유형 목록 링크가 없다", async () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
    const children = await homeChildren("en");
    // 영어 홈이 실제로 그려졌는지 대시보드로 먼저 확인한다.
    expect(children.some((c) => c.type === HomeDashboard)).toBe(true);
    expect(children.filter((c) => c.props.uxKey === HUB_KEY)).toHaveLength(0);
  });
});
