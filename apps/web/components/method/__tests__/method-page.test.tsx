// @vitest-environment jsdom
/** 계산 방법 쪽의 화면이다. 표로 바로 가는 길과 표의 이름, 화면이 내는 값을 본다. */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { methodCopy } from "@/content/method";
import { isMethodLocale, METHOD_LOCALES } from "@/i18n/method-locales";
import { hasLocaleRoute } from "@/lib/i18n/language-links";
import { METHOD_HOURS_ID, METHOD_PATH } from "@/lib/method/paths";
import { hourTable, HOUR_CITIES } from "@/server/method/example";
import { shortTime } from "@/server/method/clock-text";

import { MethodPage } from "../MethodPage";

vi.mock("server-only", () => ({}));

vi.setConfig({ testTimeout: 60_000 });

afterEach(cleanup);

describe.each(METHOD_LOCALES)("계산 방법 쪽 %s", (locale) => {
  const copy = methodCopy(locale);

  it("첫 화면에서 열두 시 표로 바로 가고 표에 이름이 있다", () => {
    const { container } = render(<MethodPage locale={locale} />);
    expect(container.querySelector('[data-ux-key="ux.method.01.jump_hours"]')?.getAttribute("href")).toBe(`#${METHOD_HOURS_ID}`);
    const table = container.querySelector(`#${METHOD_HOURS_ID} table`);
    expect(table?.getAttribute("aria-label")).toBe(copy.hours.label);
    const rows = [...(table?.querySelectorAll("tbody tr") ?? [])];
    expect(rows).toHaveLength(12);
    hourTable(HOUR_CITIES[locale]).forEach(({ walls }, index) => {
      for (const wall of walls) expect(rows[index]?.textContent).toContain(shortTime(locale, wall));
    });
  });

  it("쪽 안의 바로 가기는 있는 자리로 가고 다른 쪽 링크는 그 언어에 있는 화면이다", () => {
    const { container } = render(<MethodPage locale={locale} />);
    const hrefs = [...container.querySelectorAll("a")].map((link) => link.getAttribute("href") ?? "");
    expect(hrefs.length).toBeGreaterThan(3);
    for (const href of hrefs) {
      if (href.startsWith("#")) {
        expect(container.querySelector(href), href).not.toBeNull();
        continue;
      }
      if (href.startsWith("https://")) continue;
      const first = href.split("/")[1] ?? "";
      const to = isMethodLocale(first) ? first : "ko";
      const route = (to === first ? href.slice(first.length + 1) : href).replace(/#.*$/, "");
      // 다른 언어로 가는 길은 이 쪽의 다른 언어 판과 번역이 없는 처리방침의 영어 판뿐이다.
      if (to !== locale) expect([METHOD_PATH, ...(locale === "ko" ? [] : ["/legal/privacy"])], href).toContain(route);
      expect(hasLocaleRoute(to, route), href).toBe(true);
    }
  });

  it("제목 하나와 채운 단추 하나를 두고 생일을 묻는 칸이 없다", () => {
    const { container } = render(<MethodPage locale={locale} />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll('[data-ui="button-primary"]').length).toBeLessThanOrEqual(1);
    expect(container.querySelectorAll("form, input:not([type=radio]), select")).toHaveLength(0);
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(2);
  });
});

it("글이 없는 언어에는 쪽 주소가 없다", () => {
  for (const locale of METHOD_LOCALES) expect(hasLocaleRoute(locale, METHOD_PATH)).toBe(true);
  expect(hasLocaleRoute("vi", METHOD_PATH)).toBe(false);
});
