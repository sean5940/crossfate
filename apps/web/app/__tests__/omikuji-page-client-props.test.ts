// @vitest-environment node
/**
 * 뽑기 페이지가 클라이언트 컴포넌트에 넘기는 props 에 함수가 없는지 본다.
 * 서버 컴포넌트가 함수를 넘기면 Next 가 직렬화하지 못해 `/santong` 가 500 이 된다.
 * 인수 시험은 페이지가 돌려준 요소를 jsdom 에 바로 그려서 이 실패를 못 본다.
 */
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OmikujiDrawPanel, OmikujiDrawPanelByLocale } from "@/components/omikuji/OmikujiDrawPanel";

import OmikujiPage from "../[locale]/santong/page";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined }),
}));

const CLIENT_COMPONENTS: readonly unknown[] = [OmikujiDrawPanel, OmikujiDrawPanelByLocale];

function clientElements(node: ReactNode, out: ReactElement[] = []): ReactElement[] {
  if (Array.isArray(node)) {
    for (const child of node) clientElements(child as ReactNode, out);
    return out;
  }
  if (!isValidElement(node)) return out;
  if (CLIENT_COMPONENTS.includes(node.type)) out.push(node);
  clientElements((node.props as { children?: ReactNode }).children, out);
  return out;
}

/** 값이 함수이거나 한 단계 안 객체의 칸이 함수면 그 경로를 돌려준다. */
function functionPaths(props: Record<string, unknown>): string[] {
  const paths: string[] = [];
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "function") paths.push(key);
    else if (value !== null && typeof value === "object") {
      for (const [inner, innerValue] of Object.entries(value)) {
        if (typeof innerValue === "function") paths.push(`${key}.${inner}`);
      }
    }
  }
  return paths;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("뽑기 페이지의 클라이언트 경계", () => {
  it.each(["ko", "en", "ja", "zh-hant", "th", "vi"])("%s 뽑기 판에 넘기는 props 에 함수가 하나도 없다", async (locale) => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
    const page = await OmikujiPage({ params: Promise.resolve({ locale }) });
    const panels = clientElements(page);

    expect(panels).toHaveLength(1);
    expect(functionPaths(panels[0]!.props as Record<string, unknown>)).toEqual([]);
  });

  it("뽑기 판에 한국 날짜를 넘기고 날이 바뀌면 판을 새로 시작한다", async () => {
    // 세계시로는 30일이고 한국은 31일이다.
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-31T00:30:00+09:00") });
    const [panel] = clientElements(await OmikujiPage({ params: Promise.resolve({ locale: "ko" }) }));

    expect(panel?.key).toBe("2026-12-31");
    expect(panel?.props).toMatchObject({ kstDay: "2026-12-31" });
  });
});
