// @vitest-environment node
/**
 * 공유 페이지 라우트(`/santong/s/<공유 ID>`)가 2판 쪽지를 그리고 문구를 찾지 못한 쪽지는 기록 없음과 같은 404 로 끝내는지 본다.
 * 붓글씨 글꼴은 Next 빌드 때만 풀리므로 이름만 돌려주는 대역으로 바꾼다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SlipOutcomeV2 } from "@/server/omikuji/draw";
import { createOmikujiTestWorld, omikujiPageDeps } from "@/test-support/omikuji";

import { renderOmikujiSharedPage } from "../[locale]/santong/s/[shareId]/page";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));

const NOT_FOUND_DIGEST = "NEXT_HTTP_ERROR_FALLBACK;404";
const SHARE_ID = "SlipShare001";
const OUTCOME: SlipOutcomeV2 = {
  grade: "hankichi",
  stickNo: 17,
  poemNo: 2,
  artNo: 1,
  itemLines: [1, 2, 3, 1, 2, 3, 1, 2],
  copyEdition: 2,
  extraItemLines: [3, 1],
};

afterEach(() => {
  vi.restoreAllMocks();
});

/** 쪽지 하나를 공유 ID 와 함께 넣은 세계다. */
async function sharedWorld(outcome: SlipOutcomeV2) {
  const world = createOmikujiTestWorld({ db: "memory" });
  const slip = await world.store.issueSlip({
    drawToken: "a".repeat(32),
    requestKey: "slip-1",
    kstDay: "2026-12-01",
    issuedAt: "2026-12-01T01:00:00.000Z",
    outcome,
  });
  if (!("drawId" in slip)) throw new Error("발급되지 않았다");
  await world.store.ensureShareId(slip.drawId, () => SHARE_ID);
  return { world, deps: omikujiPageDeps(world, { token: null, siteOrigin: "https://crossfate.example" }) };
}

describe("공유 페이지의 쪽지 2판", () => {
  it("공유 받은 2판 쪽지에는 첫 항목 소망의 풀이를 그린다", async () => {
    const { deps } = await sharedWorld(OUTCOME);

    const html = renderToStaticMarkup(await renderOmikujiSharedPage({ locale: "ko", shareId: SHARE_ID }, deps));

    expect(html).toMatch(/\.reading_summary"[^>]*><span[^>]*>소망<\/span> [^<]+<\/p>/);
  });

  it("문구 번호가 풀 밖인 쪽지는 없는 공유 ID 와 같이 404 로 끝난다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { deps } = await sharedWorld({ ...OUTCOME, extraItemLines: [99, 1] });

    await expect(renderOmikujiSharedPage({ locale: "ko", shareId: "NoSuchShare1" }, deps)).rejects.toMatchObject({ digest: NOT_FOUND_DIGEST });
    await expect(renderOmikujiSharedPage({ locale: "ko", shareId: SHARE_ID }, deps)).rejects.toMatchObject({ digest: NOT_FOUND_DIGEST });
  });

  it("저장소 오류는 404 로 감추지 않고 그대로 던진다", async () => {
    const { world, deps } = await sharedWorld(OUTCOME);
    const failure = new Error("D1 실패");
    vi.spyOn(world.store, "findByShareId").mockRejectedValue(failure);

    await expect(renderOmikujiSharedPage({ locale: "ko", shareId: SHARE_ID }, deps)).rejects.toBe(failure);
  });
});
