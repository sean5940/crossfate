// @vitest-environment jsdom

/**
 * 먹선 그림이 어두운 판에서도 보이는지, 열 등급 공유 화면이 등급 그림을 쓰는지, 저장 상태 문단이 비었을 때 자리를 차지하지 않는지 본다.
 * 서버가 준 그림은 짙은 먹색으로 고정돼 있어 어두운 조각 위에 그대로 놓으면 선이 묻힌다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { OmikujiSharedView, OmikujiSlipSharedView } from "@/server/omikuji/result-view";

import { OMIKUJI_RESULT_COPY_KO, OMIKUJI_SHARED_COPY_KO } from "../copy";
import { OmikujiSaveButton } from "../OmikujiSaveButton";
import { OmikujiShared } from "../OmikujiShared";
import { OmikujiSlipShared } from "../OmikujiSlipShared";

vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));
vi.mock("@/components/analytics/TrackOnMount", () => ({ TrackOnMount: () => null }));

afterEach(cleanup);

const LIGHT_GROUND = "dark:bg-(--kr-mosi)";

const SLIP_VIEW = {
  kstDay: "2026-12-01",
  grade: "daikichi",
  gradeName: "대길",
  gradeHanja: "",
  poem: ["초장 글", "중장 글", "종장 글"],
  items: [{ label: "연애", line: "한 줄 글" }],
  art: { src: "/omikuji/art/daikichi-1.svg", alt: "구름 그림" },
} as unknown as OmikujiSlipSharedView;

const OLD_VIEW = {
  kstDay: "2026-12-01",
  grade: "daehyung",
  gradeName: "대흉",
  sijo: ["초장 글", "중장 글", "종장 글"],
  readingSummary: "풀이 요약 글.",
  inkSrc: "/omikuji/ink/daehyung.webp",
  inkAlt: "수묵화 대체 글",
} as unknown as OmikujiSharedView;

describe("먹선 그림의 바탕", () => {
  it("열 등급 공유 화면은 먹선 그림 대신 등급 그림을 쓴다", () => {
    const { container } = render(<OmikujiSlipShared view={SLIP_VIEW} copy={OMIKUJI_SHARED_COPY_KO} drawHref="/santong" />);
    const sources = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(sources).toEqual(["/omikuji/grade/daikichi.svg"]);
  });

  it("옛 일곱 단계 공유 화면도 밝은 바탕을 깔고 그 위의 낙관은 홍화 색을 지킨다", () => {
    const { container } = render(<OmikujiShared view={OLD_VIEW} copy={OMIKUJI_SHARED_COPY_KO} drawHref="/santong" />);
    expect(container.querySelector("img")?.classList.contains(LIGHT_GROUND)).toBe(true);
    const seal = container.querySelector("figure [aria-hidden='true']");
    expect(seal?.className).toContain("text-(--kr-hongwha)");
    expect(seal?.className).not.toContain("dark:");
  });
});

describe("저장 상태 문단", () => {
  it("비었을 때는 줄 높이 클래스가 없고 안내가 들어오면 글자 모양이 붙는다", async () => {
    const { container, getByRole } = render(
      <OmikujiSaveButton grade="daikichi" copy={OMIKUJI_RESULT_COPY_KO} save={async () => "saved"} />,
    );
    const status = container.querySelector("[aria-live='polite']");
    expect(status?.className).toBe("");
    fireEvent.click(getByRole("button"));
    await waitFor(() => expect(status?.textContent).not.toBe(""));
    expect(status?.className).toContain("mt-2");
    expect(status?.className).toContain("leading-");
  });
});
