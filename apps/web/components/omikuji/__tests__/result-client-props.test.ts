// @vitest-environment node
/**
 * 결과 본문이 클라이언트 컴포넌트에 넘기는 props 에 함수가 없는지 본다.
 * 서버 컴포넌트가 함수를 넘기면 Next 가 직렬화하지 못해 결과 페이지가 500 이 된다.
 * 인수 시험은 결과 본문을 jsdom 에 바로 그려서 이 실패를 못 본다.
 */
import { readFileSync } from "node:fs";

import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";

import { OmikujiDrawTracker } from "../OmikujiDrawTracker";
import { OmikujiResult } from "../OmikujiResult";
import { OmikujiResultActions } from "../OmikujiResultActions";
import { OmikujiSajuCta } from "../OmikujiSajuCta";

vi.mock("next/font/google", () => ({
  Nanum_Brush_Script: () => ({ className: "brush", style: { fontFamily: "Brush" } }),
}));

const CLIENT_COMPONENTS: readonly unknown[] = [OmikujiResultActions, OmikujiSajuCta, OmikujiDrawTracker];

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

/** 값 안 어디든 함수가 있으면 그 경로를 돌려준다. */
function functionPaths(value: unknown, path: string, out: string[] = []): string[] {
  if (typeof value === "function") out.push(path);
  else if (value !== null && typeof value === "object") {
    for (const [key, inner] of Object.entries(value)) functionPaths(inner, `${path}.${key}`, out);
  }
  return out;
}

describe("결과 본문의 클라이언트 경계", () => {
  it("결과 본문이 클라이언트 컴포넌트 셋에 넘기는 props 에 함수가 하나도 없다", () => {
    const tree = OmikujiResult({
      view: {
        kstDay: "2026-12-01",
        drawIndex: 2,
        grade: "jungun",
        gradeName: "중운",
        verse: OMIKUJI_VERSES_KO.jungun[0]!,
        inkSrc: "/omikuji/ink/jungun.webp",
        inkAlt: "중운 수묵화",
        remainingToday: 1,
      },
      shareUrl: "https://crossfate.example/omikuji?utm_source=omikuji_share",
      sajuHref: "/birth",
    });
    const clients = clientElements(tree);

    expect(clients.map((element) => element.type)).toEqual(expect.arrayContaining([...CLIENT_COMPONENTS]));
    expect(clients.flatMap((element) => functionPaths(element.props, "props"))).toEqual([]);
  });

  it("저장 버튼과 링크 상자를 묶은 섬 파일이 클라이언트 컴포넌트로 시작한다", () => {
    const source = readFileSync(new URL("../OmikujiResultActions.tsx", import.meta.url), "utf8");

    expect(source.split("\n")[0]).toBe('"use client";');
  });
});
