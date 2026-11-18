// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";

import { createMemoryOmikujiBurnStore } from "../memory-burn-store";
import { createMemoryDrawStore } from "../memory-draw-store";
import type { DrawRecord } from "../draw-store";
import { OMIKUJI_BURNED_PREVIEW_PATH, omikujiPreviewPath } from "../paths";
import { loadSharedView } from "../result-view";
import { readingSummary } from "../verses";

const SHARE_ID = "k7Qm2xPa9cZZ";

const DRAW: DrawRecord = {
  drawId: "draw-id-1",
  requestKey: "request-key-1",
  token: "a".repeat(32),
  kstDay: "2026-12-01",
  drawIndex: 1,
  grade: "junghyung",
  verseNo: 2,
  issuedAt: new Date("2026-12-01T01:00:00.000Z"),
};

async function storeWithShare(record: DrawRecord = DRAW) {
  const store = createMemoryDrawStore([record]);
  await store.ensureShareId(record.drawId, () => SHARE_ID);
  return store;
}

describe("공유 보기 불러오기", () => {
  it("꼴이 틀린 공유 ID 로 부르면 null 이다", async () => {
    const store = await storeWithShare();

    expect(await loadSharedView("bad", { store, burns: null })).toBeNull();
  });

  it("꼴은 맞지만 기록이 없는 공유 ID 로 부르면 null 이다", async () => {
    const store = await storeWithShare();

    expect(await loadSharedView("Zz9aPx2mQ7kC", { store, burns: null })).toBeNull();
  });

  it("뽑기의 글 번호가 문구 풀에 없으면 null 이다", async () => {
    const store = await storeWithShare({ ...DRAW, verseNo: 9999 });

    expect(await loadSharedView(SHARE_ID, { store, burns: null })).toBeNull();
  });

  it("태운 기록 저장소가 없으면 태우지 않은 것으로 읽고 문구 번호의 미리보기 경로를 낸다", async () => {
    const store = await storeWithShare();
    const verse = OMIKUJI_VERSES_KO.junghyung.find((item) => item.no === 2);

    const view = await loadSharedView(SHARE_ID, { store, burns: null });

    expect(view).toEqual({
      kstDay: "2026-12-01",
      grade: "junghyung",
      gradeName: "중흉",
      sijo: [verse?.chojang, verse?.jungjang, verse?.jongjang],
      readingSummary: readingSummary(verse?.reading ?? ""),
      inkSrc: "/omikuji/ink/junghyung.webp",
      inkAlt: expect.stringContaining("중흉 수묵화"),
      burned: false,
      previewPath: omikujiPreviewPath("junghyung", 2),
    });
  });

  it("태운 기록 저장소에 그 뽑기의 태운 시각이 없으면 태우지 않은 것으로 읽는다", async () => {
    const store = await storeWithShare();
    const burns = createMemoryOmikujiBurnStore({ burns: [{ drawId: "draw-id-other", burnedAt: new Date() }] });

    const view = await loadSharedView(SHARE_ID, { store, burns });

    expect(view?.burned).toBe(false);
    expect(view?.previewPath).toBe(omikujiPreviewPath("junghyung", 2));
  });

  it("그 뽑기의 태운 시각이 있으면 태운 것으로 읽고 재 미리보기 경로를 내며 단계와 시조는 그대로 채운다", async () => {
    const store = await storeWithShare();
    const burns = createMemoryOmikujiBurnStore({ burns: [{ drawId: "draw-id-1", burnedAt: new Date("2026-12-01T02:00:00.000Z") }] });
    const verse = OMIKUJI_VERSES_KO.junghyung.find((item) => item.no === 2);

    const view = await loadSharedView(SHARE_ID, { store, burns });

    expect(view?.burned).toBe(true);
    expect(view?.previewPath).toBe(OMIKUJI_BURNED_PREVIEW_PATH);
    expect(view?.gradeName).toBe("중흉");
    expect(view?.sijo).toEqual([verse?.chojang, verse?.jungjang, verse?.jongjang]);
  });

  it("공유 보기에는 뽑기 ID·토큰·소원·남은 횟수 칸이 없다", async () => {
    const store = await storeWithShare();

    const view = await loadSharedView(SHARE_ID, { store, burns: null });

    expect(Object.keys(view ?? {}).sort()).toEqual(
      ["burned", "grade", "gradeName", "inkAlt", "inkSrc", "kstDay", "previewPath", "readingSummary", "sijo"],
    );
  });

  it("공유 보기를 읽어도 공유 ID 를 새로 붙이거나 뽑기를 발급하지 않고 공유 행 수가 그대로다", async () => {
    const store = await storeWithShare();
    const ensure = vi.spyOn(store, "ensureShareId");
    const issue = vi.spyOn(store, "issueDraw");

    await loadSharedView(SHARE_ID, { store, burns: null });
    await loadSharedView("Zz9aPx2mQ7kC", { store, burns: null });

    expect(ensure).not.toHaveBeenCalled();
    expect(issue).not.toHaveBeenCalled();
    expect(await store.listShareRows()).toHaveLength(1);
  });
});
