import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { kitImageSrc } from "@/server/newyear/kit-names";

import { KitFigure } from "../KitFigure";

type Props = ComponentProps<typeof KitFigure>;

const render = (props: Partial<Props> = {}) =>
  renderToStaticMarkup(<KitFigure asset="zodiac-rat" size={384} box={88} alt="받침 위의 점토 쥐" {...props} />);

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("신년 그림 자리", () => {
  it("바깥 칸이 크기와 바탕을 잡고 그림이 같은 크기를 단다", () => {
    const html = render();
    const [, slot, img] = html.match(/^(<span[^>]*>)(<img[^>]*>)<\/span>$/)!;
    expect(slot).toContain('style="width:88px;height:88px;background:var(--kr-surface-ddi)"');
    expect(slot).toContain('data-kit-slot=""');
    expect(img).toContain(`src="${kitImageSrc("zodiac-rat", 384)}"`);
    expect(img).toContain('width="88" height="88"');
    expect(img).toContain('alt="받침 위의 점토 쥐"');
    expect(img).toContain('decoding="async"');
    expect(img).toContain('data-kit-asset="zodiac-rat"');
  });

  it("역할을 주지 않으면 옛 책은 book, 동물은 ddi 다", () => {
    expect(render()).toContain('data-kit-surface="ddi"');
    expect(render({ asset: "zodiac-sheep" })).toContain('data-kit-surface="ddi"');
    const book = render({ asset: "book-tojeong" });
    expect(book).toContain('data-kit-surface="book"');
    expect(book).toContain("background:var(--kr-surface-book)");
    const head = render({ asset: "zodiac-sheep", surface: "head" });
    expect(head).toContain('data-kit-surface="head"');
    expect(head).toContain("background:var(--kr-surface-head)");
  });

  it("먼저 보일 그림만 바로 불러온다", () => {
    expect(render()).toContain('loading="lazy"');
    expect(render({ eager: true })).toContain('loading="eager"');
  });

  it("받은 클래스를 바깥 칸에 더한다", () => {
    expect(render({ className: "mt-4" })).toMatch(/^<span class="[^"]*\bmt-4"/);
  });

  it.each(["", "  \n"])("대체 글이 비면(%j) 개발 모드에서 던진다", (alt) => {
    vi.stubEnv("NODE_ENV", "development");
    expect(() => render({ alt })).toThrow("zodiac-rat");
  });

  it("운영에서는 대체 글이 비어도 화면을 깨지 않는다", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(render({ alt: "" })).toContain('alt=""');
  });
});
