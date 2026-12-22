// @vitest-environment jsdom
/** 공통 부품의 겉모양 약속을 지킨다(ADR-0078 6절). 색은 `--kr-*` 변수로만 쓴다. */
import { cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HomeDashboard } from "@/components/home/HomeDashboard";
import { getHomeMessages } from "@/components/home/messages";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { LanguageLinks } from "@/components/ui/LanguageLinks";
import { Patch, patchClass, PatchGrid, type PatchTone } from "@/components/ui/Patch";
import { resolveLocaleRoute } from "@/i18n/locale-route";
import { languageAlternateHref } from "@/lib/i18n/language-links";

vi.mock("server-only", () => ({}));

afterEach(cleanup);

function draw(element: ReactElement): HTMLElement {
  return render(element).container;
}

function only(container: HTMLElement, selector: string): HTMLElement {
  const found = container.querySelectorAll<HTMLElement>(selector);
  expect(found, selector).toHaveLength(1);
  return found[0]!;
}

const HEX = /#[0-9a-f]{3,8}\b/i;

describe("Button", () => {
  it.each(["primary", "secondary", "link"] as const)("%s 는 종류를 data-ui 로 알리고 모서리가 4px 다", (variant) => {
    const button = only(draw(<Button variant={variant}>보기</Button>), "button");
    expect(button.dataset.ui).toBe(`button-${variant}`);
    expect(button.className).toContain("rounded-[4px]");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.className).not.toMatch(/truncate|line-clamp|whitespace-nowrap/);
  });

  it("종류를 안 주면 주 버튼이고 높이는 주 56, 보조 48 이다", () => {
    expect(only(draw(<Button>보기</Button>), "[data-ui='button-primary']").className).toContain("min-h-14");
    expect(only(draw(<Button variant="secondary">보기</Button>), "[data-ui='button-secondary']").className).toContain(
      "min-h-12",
    );
  });

  it("주소를 주면 링크로 그리고 Key 와 나머지 속성을 넘긴다", () => {
    const container = draw(
      <Button href="/birth" uxKey="ux.sample.01.go" aria-label="내 운세" className="mt-4">
        보기
      </Button>,
    );
    const link = only(container, "a");
    expect(link.getAttribute("href")).toBe("/birth");
    expect(link.dataset.uxKey).toBe("ux.sample.01.go");
    expect(link.getAttribute("aria-label")).toBe("내 운세");
    expect(link.className).toContain("mt-4");
    expect(link.hasAttribute("type")).toBe(false);
    expect(container.querySelector("button")).toBeNull();
  });

  it("보내기 버튼과 막힌 버튼을 만들 수 있다", () => {
    const button = only(
      draw(
        <Button type="submit" disabled>
          보내기
        </Button>,
      ),
      "button",
    ) as HTMLButtonElement;
    expect(button.type).toBe("submit");
    expect(button.disabled).toBe(true);
  });
});

const TONES: readonly PatchTone[] = [
  "kr-saemosi",
  "kr-yeonjjok",
  "kr-yeonchija",
  "kr-yeonssuk",
  "kr-chija",
  "kr-ottchil-raised",
  "kr-jjok-night",
  "kr-ssuk-night",
];

describe("Patch", () => {
  it.each(TONES)("%s 조각은 모서리가 각지고 그림자와 색 값이 없다", (tone) => {
    const patch = only(draw(<Patch tone={tone}>글</Patch>), "[data-ui='patch']");
    expect(patch.className).toContain(`bg-(--${tone})`);
    expect(patch.className).toContain("rounded-none");
    expect(patch.className).not.toContain("shadow");
    expect(patch.outerHTML).not.toMatch(HEX);
    expect(patch.querySelector("[aria-hidden]")).toBeNull();
  });

  // 색을 안 적으면 테두리 색이 글자 색을 따라가 조각마다 달라진다. 굵기는 0 이고 솔기는 격자가 그린다.
  it.each(TONES)("%s 조각의 테두리 색은 솔기 색 하나다", (tone) => {
    const patch = only(draw(<Patch tone={tone}>글</Patch>), "[data-ui='patch']");
    for (const className of [patch.className, patchClass(tone)]) {
      expect(className.split(/\s+/).filter((name) => /(^|:)border/.test(name))).toEqual(["border-(--kr-seam-line)"]);
    }
  });

  it("첫 화면의 진입 조각 셋도 같은 테두리 색이다", () => {
    const container = draw(<HomeDashboard locale="ko" messages={getHomeMessages("ko")} />);
    const patches = [...container.querySelectorAll("[data-ui='patch']")];
    expect(patches).toHaveLength(3);
    for (const patch of patches) expect(patch.classList.contains("border-(--kr-seam-line)"), patch.className).toBe(true);
  });

  it("모시 결은 읽어 주지 않는다", () => {
    const patch = only(
      draw(
        <Patch tone="kr-saemosi" weave>
          글
        </Patch>,
      ),
      "[data-ui='patch']",
    );
    expect(only(patch, "span").getAttribute("aria-hidden")).toBe("true");
  });

  it("주소를 주면 조각 전체가 링크 하나다", () => {
    const container = draw(
      <Patch tone="kr-yeonjjok" href="/newyear" uxKey="ux.sample.01.newyear" className="col-span-2">
        신년
      </Patch>,
    );
    const link = only(container, "a");
    expect(link.dataset.ui).toBe("patch");
    expect(link.dataset.uxKey).toBe("ux.sample.01.newyear");
    expect(link.getAttribute("href")).toBe("/newyear");
    expect(link.className).toContain("col-span-2");
  });
});

describe("PatchGrid", () => {
  it.each([1, 2, 3] as const)("%d 열을 2px 솔기로 잇는다", (columns) => {
    const grid = draw(
      <PatchGrid columns={columns}>
        <p>글</p>
      </PatchGrid>,
    ).firstElementChild!;
    expect(grid.className).toContain("gap-[2px]");
    expect(grid.className).toContain("bg-(--kr-seam-line)");
    expect(grid.className).toContain(columns === 1 ? "grid-cols-1" : `repeat(${columns},`);
  });
});

describe("Field", () => {
  it("이름표를 입력칸과 잇고 높이가 56 이다", () => {
    const container = draw(<Field label="태어난 해" uxKey="ux.sample.01.year" inputMode="numeric" />);
    const input = only(container, "input") as HTMLInputElement;
    expect(input.labels?.[0]?.textContent).toBe("태어난 해");
    expect(input.dataset.uxKey).toBe("ux.sample.01.year");
    expect(input.inputMode).toBe("numeric");
    expect(input.className).toContain("min-h-14");
    expect(input.className).toContain("rounded-[4px]");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(input.hasAttribute("aria-describedby")).toBe(false);
  });

  it("오류 줄을 입력칸과 잇고 원래 설명도 남긴다", () => {
    const container = draw(<Field id="year" label="태어난 해" error="네 자리로 적어 주세요" aria-describedby="hint" />);
    const input = only(container, "input");
    expect(input.id).toBe("year");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const ids = input.getAttribute("aria-describedby")!.split(" ");
    expect(ids[0]).toBe("hint");
    expect(container.querySelector(`[id="${ids[1]}"]`)?.textContent).toBe("네 자리로 적어 주세요");
  });
});

describe("LanguageLinks", () => {
  const prefix = "ux.sample.01";

  it("지금 언어는 글이고 열린 다른 언어마다 링크 하나다", () => {
    const container = draw(<LanguageLinks locale="ko" pathname="/birth" open={["ko", "en"]} uxKeyPrefix={prefix} />);
    const root = only(container, "[data-language-links]");
    const current = only(root, "[aria-current='true']");
    expect(current.tagName).not.toBe("A");
    expect(current.textContent).toBe("한국어");
    expect(current.dataset.uxKey).toBe(`${prefix}.lang_current`);
    expect(current.className).toContain("font-bold");
    const link = only(root, "a");
    expect(link.getAttribute("hreflang")).toBe("en");
    expect(link.getAttribute("href")).toBe(languageAlternateHref("/birth", "ko", "en"));
    expect(link.textContent).toBe("English");
    expect(link.dataset.uxKey).toBe(`${prefix}.lang_en`);
    expect(link.className).toContain("min-h-12");
  });

  it("영어 화면에서는 한국어로 가는 링크를 낸다", () => {
    const root = only(
      draw(<LanguageLinks locale="en" pathname="/en" open={["ko", "en"]} uxKeyPrefix={prefix} />),
      "[data-language-links]",
    );
    const link = only(root, "a[hreflang='ko']");
    expect(link.getAttribute("href")).toBe("/ko");
    expect(link.dataset.uxKey).toBe(`${prefix}.lang_en`);
    expect(only(root, "[aria-current='true']").textContent).toBe("English");
  });

  // 접두어 없는 주소는 쿠키가 영어면 Worker 가 영어 화면으로 되돌린다. `/ko` 주소라야 통과하고 쿠키도 한국어로 바뀐다.
  it.each([
    ["/en", "/ko"],
    ["/en/birth", "/ko/birth"],
  ])("영어를 고른 사람이 %s 에서 한국어를 누르면 되돌아오지 않고 %s 로 간다", (pathname, expected) => {
    const link = only(
      draw(<LanguageLinks locale="en" pathname={pathname} open={["ko", "en"]} uxKeyPrefix={prefix} />),
      "a[hreflang='ko']",
    );
    const href = link.getAttribute("href")!;
    const decision = resolveLocaleRoute({
      url: new URL(href, "https://example.test"),
      acceptLanguage: null,
      cookieHeader: "cf_locale=en",
      requestKind: "document",
      globalLaunch: true,
      open: ["ko", "en"],
      secure: true,
    });
    expect(decision.kind).toBe("pass");
    expect(decision).toMatchObject({ setCookie: expect.stringContaining("cf_locale=ko") });
    expect(href).toBe(expected);
  });

  it("닫힌 언어는 내지 않고 언어가 늘면 그만큼 는다", () => {
    const alone = draw(<LanguageLinks locale="ko" pathname="/" open={["ko"]} uxKeyPrefix={prefix} />);
    expect(alone.querySelectorAll("a")).toHaveLength(0);
    cleanup();
    const many = draw(<LanguageLinks locale="ko" pathname="/" open={["ko", "en", "ja", "th"]} uxKeyPrefix={prefix} />);
    expect([...many.querySelectorAll("a")].map((a) => a.dataset.uxKey)).toEqual([
      `${prefix}.lang_en`,
      `${prefix}.lang_ja`,
      `${prefix}.lang_th`,
    ]);
  });
});
