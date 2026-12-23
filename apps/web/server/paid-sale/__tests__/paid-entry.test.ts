// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PAID_ENTRY_SITES, countPaidEntryPoints, isCheckoutHref } from "../paid-entry";

const REPO_ROOT = resolve(__dirname, "../../../../..");

function doc(html: string): HTMLElement {
  const box = document.createElement("div");
  box.innerHTML = html;
  return box;
}

describe("결제 화면 주소 판정", () => {
  it.each([
    "/ko/result/x#paywall",
    "/result/x?pay=failed",
    "/api/payment/return/ko/luck-deep/x",
    "https://crossfate.example/ko/result/x#paywall",
    "https://crossfate.example/result/x?pay=failed",
    "https://crossfate.example/api/payment/return/ko/luck-deep/x",
  ])("%s 는 결제 화면 주소다", (href) => {
    expect(isCheckoutHref(href)).toBe(true);
  });

  it.each(["/type/x", "/en/result/x", "/en/guides/x", "/"])("%s 는 결제 화면 주소가 아니다", (href) => {
    expect(isCheckoutHref(href)).toBe(false);
  });
});

describe("결제 진입점 세기", () => {
  it("빈 문서는 0이다", () => {
    expect(countPaidEntryPoints(doc(""))).toBe(0);
  });

  it("구매 안내 카드 안의 결제 링크는 겹쳐 세지 않고 밖의 결제 링크는 따로 센다", () => {
    const root = doc(
      '<section data-ux-key="ux.epic_20261104.03.guide_card"><a href="/ko/result/x#paywall">열기</a></section>' +
        '<a href="/api/payment/return/ko/luck-deep/x">복귀</a>',
    );
    expect(countPaidEntryPoints(root)).toBe(2);
  });

  it("productId 와 targetId 숨은 칸이 모두 있는 폼은 1로 센다", () => {
    const root = doc('<form><input type="hidden" name="productId"><input type="hidden" name="targetId"></form>');
    expect(countPaidEntryPoints(root)).toBe(1);
  });

  it("productId 만 있는 폼은 세지 않는다", () => {
    const root = doc('<form><input type="hidden" name="productId"></form>');
    expect(countPaidEntryPoints(root)).toBe(0);
  });
});

describe("결제 진입 자리 등록표", () => {
  it("결과와 궁합 페이지 행이 있다", () => {
    const pages = PAID_ENTRY_SITES.map((s) => s.page);
    expect(pages).toContain("result");
    expect(pages).toContain("match");
  });

  it("모든 선택자가 문서에서 예외 없이 실행된다", () => {
    const root = doc("");
    for (const site of PAID_ENTRY_SITES) {
      expect(() => root.querySelectorAll(site.selector)).not.toThrow();
    }
  });

  it("등록된 module 경로가 모두 실제 파일이다", () => {
    for (const site of PAID_ENTRY_SITES) {
      expect(existsSync(resolve(REPO_ROOT, site.module)), site.module).toBe(true);
    }
  });

  it("module 파일에 결제 화면 자리를 숨기는 코드가 없다", () => {
    for (const mod of new Set(PAID_ENTRY_SITES.map((s) => s.module))) {
      const src = readFileSync(resolve(REPO_ROOT, mod), "utf8");
      expect(src, mod).not.toMatch(/display:\s*none|hidden/);
    }
  });

  it("결제 폼에 locale 칸이 있다", () => {
    const src = readFileSync(resolve(REPO_ROOT, "apps/web/components/premium/CheckoutForm.tsx"), "utf8");
    expect(src).toContain('name="locale"');
  });
});
