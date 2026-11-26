// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 유형 그림 부품이 그리는 요소를 본다. 대체하는 협력자는 없다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import * as React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { emblemFor } from "@crossfate/narrate";

import { TypeArt } from "@/components/TypeArt";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { ART_VERSION } from "@/lib/artVersion";

afterEach(cleanup);

function renderArt(uxKey?: string): HTMLElement {
  const { container } = render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      <TypeArt
        art="stone-bee.webp"
        spec={emblemFor("발산-순환-속전-확장-만기")}
        name="돌벌"
        size={180}
        available
        uxKey={uxKey}
      />
    </I18nProvider>,
  );
  return container;
}

describe("유형 그림", () => {
  it("그림 파일이 있으면 그 유형 웹피 주소의 img 하나만 받은 크기 속성과 띠 틀 클래스와 Key 를 달고 그려진다", () => {
    const container = renderArt("ux.example.type_art");
    expect(Array.from(container.children).map((el) => el.tagName)).toEqual(["IMG"]);
    const img = container.querySelector("img");
    expect([img?.getAttribute("src"), img?.getAttribute("width"), img?.getAttribute("height")]).toEqual([
      `/types/stone-bee.webp?v=${ART_VERSION}`,
      "180",
      "180",
    ]);
    expect(img?.getAttribute("class")).toBe(TYPE_ART_FRAME_CLASS);
    expect(img?.getAttribute("data-ux-key")).toBe("ux.example.type_art");
  });

  it("Key 를 넘기지 않으면 그림 img 에 Key 속성이 없다", () => {
    const img = renderArt().querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.hasAttribute("data-ux-key")).toBe(false);
  });

  it("그림을 받다 실패하면 img 가 사라지고 도형 문양 svg 로 바뀐다", () => {
    const container = renderArt("ux.example.type_art");
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector('svg[role="img"]')).not.toBeNull();
  });

  it("스크립트가 붙기 전에 그림 받기가 이미 실패했으면 붙은 직후 도형 문양 svg 로 바뀐다", () => {
    const proto = HTMLImageElement.prototype;
    Object.defineProperty(proto, "complete", { configurable: true, get: () => true });
    Object.defineProperty(proto, "naturalWidth", { configurable: true, get: () => 0 });
    try {
      const container = renderArt();
      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector('svg[role="img"]')).not.toBeNull();
    } finally {
      delete (proto as { complete?: boolean }).complete;
      delete (proto as { naturalWidth?: number }).naturalWidth;
    }
  });

  it("스크립트가 붙기 전에 그림 받기가 끝났으면 img 를 그대로 둔다", () => {
    const proto = HTMLImageElement.prototype;
    Object.defineProperty(proto, "complete", { configurable: true, get: () => true });
    Object.defineProperty(proto, "naturalWidth", { configurable: true, get: () => 512 });
    try {
      const container = renderArt();
      expect(container.querySelector("img")).not.toBeNull();
    } finally {
      delete (proto as { complete?: boolean }).complete;
      delete (proto as { naturalWidth?: number }).naturalWidth;
    }
  });
});
