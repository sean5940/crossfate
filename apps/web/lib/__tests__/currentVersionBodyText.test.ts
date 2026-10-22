// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

import {
  currentVersionBodyText,
  PREVIOUS_VERSIONS_UX_KEY,
} from "@/components/open-step/refund-policy-page";

// refund-policy-page 는 약관 페이지를 불러오고, 페이지는 요청 헤더에서 접속 나라를 읽는다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

function makeRoot(html: string): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = html;
  return root;
}

describe("currentVersionBodyText", () => {
  it("이전 판 접힘이 있으면 접힘 안의 글은 빠지고 접힘 앞의 본문만 남는다", () => {
    const root = makeRoot(
      `<p>지금 판 본문</p><details data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"><summary>이전 판</summary><p>옛 문장</p></details>`,
    );

    const text = currentVersionBodyText(root);

    expect(text).toContain("지금 판 본문");
    expect(text).not.toContain("옛 문장");
    expect(text).not.toContain("이전 판");
  });

  it("이전 판 접힘이 없으면 root 의 글 전체를 그대로 낸다", () => {
    const root = makeRoot("<p>첫 문단</p><p>둘째 문단</p>");

    expect(currentVersionBodyText(root)).toBe("첫 문단둘째 문단");
  });

  it("접힘 앞뒤에 본문이 있으면 두 쪽 모두 남기고 접힘만 뗀다", () => {
    const root = makeRoot(
      `<p>앞 문단</p><details data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"><p>옛 문장</p></details><p>뒤 문단</p>`,
    );

    expect(currentVersionBodyText(root)).toBe("앞 문단뒤 문단");
  });

  it("글을 뽑은 뒤에도 root 의 접힘 요소와 글은 그대로 남는다", () => {
    const html = `<p>본문</p><details data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"><p>옛 문장</p></details>`;
    const root = makeRoot(html);

    currentVersionBodyText(root);

    expect(root.innerHTML).toBe(html);
    expect(root.textContent).toContain("옛 문장");
  });

  it("접힘 Key 요소가 둘이면 둘 다 떼고 다른 Key 요소는 남긴다", () => {
    const root = makeRoot(
      `<p data-ux-key="ux.open_to_unlock.03.open_terms">새 절</p>` +
        `<details data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"><p>옛 하나</p></details>` +
        `<details data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"><p>옛 둘</p></details>`,
    );

    expect(currentVersionBodyText(root)).toBe("새 절");
  });
});
