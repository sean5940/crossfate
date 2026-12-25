// @vitest-environment jsdom

/** 쪽지 판 결과와 옛 일곱 단계 결과가 저장·공유 안내에 각자의 문구를 쓰는지 본다. */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_RESULT_COPY_KO, OMIKUJI_SLIP_FRAME_COPY_KO, type OmikujiResultCopy } from "../copy";
import { omikujiActionTexts } from "../client-texts-by-locale";
import { OmikujiResultActions } from "../OmikujiResultActions";
import type { ShareImageSpec } from "../share-image";

/** 저장 버튼과 링크 상자는 받은 문구만 글로 내는 대역으로 바꾼다. 그림을 만드는 길은 이 시험의 관심이 아니다. */
vi.mock("../OmikujiSaveButton", () => ({
  OmikujiSaveButton: ({ copy }: { copy: OmikujiResultCopy }) => <p>{copy.saveNote}</p>,
}));
vi.mock("../OmikujiShareBox", () => ({
  OmikujiShareBox: ({ copy }: { copy: OmikujiResultCopy }) => <p>{copy.shareBoxLabel}</p>,
}));
vi.mock("../share-image-context", () => ({
  OmikujiShareImageProvider: ({ children, fileName }: { children: React.ReactNode; fileName?: string }) => (
    <div data-file-name={fileName}>{children}</div>
  ),
}));

afterEach(cleanup);

const SPEC = {} as ShareImageSpec;
const textsOf = (isSlip: boolean) => {
  const { container } = render(<OmikujiResultActions spec={SPEC} url="https://crossfate.example/santong/s/a" grade="kyo" texts={omikujiActionTexts("ko", "흉", isSlip)} />);
  return [...container.querySelectorAll("p")].map((node) => node.textContent);
};

describe("결과 화면의 저장·공유 안내 문구", () => {
  it("쪽지 판은 쪽지 판 문구를 쓴다", () => {
    expect(textsOf(true)).toEqual([OMIKUJI_SLIP_FRAME_COPY_KO.saveNote, OMIKUJI_SLIP_FRAME_COPY_KO.shareBoxLabel]);
  });

  it("옛 결과는 옛 문구를 그대로 쓴다", () => {
    expect(textsOf(false)).toEqual([OMIKUJI_RESULT_COPY_KO.saveNote, OMIKUJI_RESULT_COPY_KO.shareBoxLabel]);
  });

  it("한국어 밖 화면이 저장하고 보내는 그림 파일은 산통 이름이다", () => {
    const fileNameOf = (locale: "ko" | "en" | "ja") =>
      render(<OmikujiResultActions spec={SPEC} url="https://crossfate.example/santong/s/a" grade="kyo" texts={omikujiActionTexts(locale, "x", true)} />)
        .container.querySelector("[data-file-name]")
        ?.getAttribute("data-file-name");
    expect(fileNameOf("en")).toBe("crossfate-santong.png");
    expect(fileNameOf("ja")).toBe("crossfate-santong.png");
    expect(fileNameOf("ko")).toBeUndefined();
  });
});
